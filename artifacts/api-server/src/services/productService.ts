import { getFirestore } from "../database/firebase";
import { seedProducts, type Product } from "../database/seedData";
import { logger } from "../lib/logger";

const COLLECTION = "products";

function getInMemoryProducts(): Product[] {
  return seedProducts;
}

export async function getAllProducts(): Promise<Product[]> {
  const db = getFirestore();
  if (!db) return getInMemoryProducts();

  try {
    const snapshot = await db.collection(COLLECTION).get();
    if (snapshot.empty) {
      await seedFirestore(db);
      return getInMemoryProducts();
    }
    return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }) as Product);
  } catch (err) {
    logger.error({ err }, "Firestore getAllProducts failed, falling back to seed data");
    return getInMemoryProducts();
  }
}

export async function getProductById(id: string): Promise<Product | null> {
  const db = getFirestore();
  if (!db) {
    return getInMemoryProducts().find((p) => p.id === id) ?? null;
  }

  try {
    const doc = await db.collection(COLLECTION).doc(id).get();
    if (!doc.exists) return null;
    return { id: doc.id, ...doc.data() } as Product;
  } catch (err) {
    logger.error({ err }, "Firestore getProductById failed");
    return getInMemoryProducts().find((p) => p.id === id) ?? null;
  }
}

export async function getTrendingProducts(): Promise<Product[]> {
  const db = getFirestore();
  if (!db) {
    return getInMemoryProducts()
      .filter((p) => p.trending)
      .sort((a, b) => b.viewCount - a.viewCount);
  }

  try {
    const snapshot = await db
      .collection(COLLECTION)
      .where("trending", "==", true)
      .orderBy("viewCount", "desc")
      .limit(10)
      .get();
    if (snapshot.empty) {
      return getInMemoryProducts()
        .filter((p) => p.trending)
        .sort((a, b) => b.viewCount - a.viewCount);
    }
    return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }) as Product);
  } catch (err) {
    logger.error({ err }, "Firestore getTrending failed");
    return getInMemoryProducts()
      .filter((p) => p.trending)
      .sort((a, b) => b.viewCount - a.viewCount);
  }
}

export async function searchProducts(query: string): Promise<Product[]> {
  const q = query.toLowerCase().trim();
  const products = await getAllProducts();
  return products.filter((p) => {
    return (
      p.name.toLowerCase().includes(q) ||
      p.brand.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q) ||
      p.description.toLowerCase().includes(q) ||
      p.tags.some((tag) => tag.toLowerCase().includes(q))
    );
  });
}

async function seedFirestore(db: FirebaseFirestore.Firestore): Promise<void> {
  try {
    const batch = db.batch();
    for (const product of seedProducts) {
      const ref = db.collection(COLLECTION).doc(product.id);
      batch.set(ref, product);
    }
    await batch.commit();
    logger.info("Seeded Firestore with sample products");
  } catch (err) {
    logger.error({ err }, "Failed to seed Firestore");
  }
}

export async function incrementViewCount(id: string): Promise<void> {
  const db = getFirestore();
  if (!db) return;
  try {
    const ref = db.collection(COLLECTION).doc(id);
    await ref.update({
      viewCount: (await import("firebase-admin")).firestore.FieldValue.increment(1),
    });
  } catch (err) {
    logger.error({ err }, "Failed to increment viewCount");
  }
}
