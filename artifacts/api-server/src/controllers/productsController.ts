import type { Request, Response } from "express";
import {
  getAllProducts,
  getProductById,
  incrementViewCount,
} from "../services/productService";

export async function listProducts(req: Request, res: Response): Promise<void> {
  const products = await getAllProducts();

  const { category, brand, inStock } = req.query as {
    category?: string;
    brand?: string;
    inStock?: string;
  };

  let filtered = products;

  if (category) {
    filtered = filtered.filter(
      (p) => p.category.toLowerCase() === category.toLowerCase(),
    );
  }

  if (brand) {
    filtered = filtered.filter(
      (p) => p.brand.toLowerCase() === brand.toLowerCase(),
    );
  }

  if (inStock === "true") {
    filtered = filtered.filter((p) =>
      p.prices.some((price) => price.inStock),
    );
  }

  res.json({
    data: filtered,
    total: filtered.length,
    filters: { category, brand, inStock },
  });
}

export async function getProduct(req: Request, res: Response): Promise<void> {
  const { id } = req.params as { id: string };
  const product = await getProductById(id);

  if (!product) {
    res.status(404).json({ error: "Product not found" });
    return;
  }

  void incrementViewCount(id);

  const lowestPrice = product.prices.reduce(
    (min, p) => (p.price < min ? p.price : min),
    Infinity,
  );
  const highestPrice = product.prices.reduce(
    (max, p) => (p.price > max ? p.price : max),
    -Infinity,
  );
  const inStockCount = product.prices.filter((p) => p.inStock).length;

  res.json({
    data: product,
    summary: {
      lowestPrice,
      highestPrice,
      savings: highestPrice - lowestPrice,
      inStockStores: inStockCount,
      totalStores: product.prices.length,
    },
  });
}
