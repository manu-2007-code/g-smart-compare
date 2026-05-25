import axios from "axios";
import NodeCache from "node-cache";
import { logger } from "../lib/logger";
import { seedProducts, type Product } from "../database/seedData";

const cache = new NodeCache({ stdTTL: 3600 });

const SERP_API_URL = "https://serpapi.com/search.json";

interface SerpShoppingResult {
  title: string;
  link?: string;
  product_link?: string;
  source?: string;
  price?: string;
  extracted_price?: number;
  thumbnail?: string;
  rating?: number;
  reviews?: number;
  product_id?: string;
  position?: number;
}

interface SerpApiResponse {
  shopping_results?: SerpShoppingResult[];
  error?: string;
}

const KNOWN_BRANDS = [
  "Apple", "Samsung", "Google", "Sony", "LG", "Asus", "Dell", "HP",
  "Lenovo", "Microsoft", "OnePlus", "Xiaomi", "Huawei", "Motorola",
  "Nokia", "Razer", "Acer", "MSI", "Beats", "Bose", "JBL",
];

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60);
}

function extractBrand(title: string): string {
  for (const brand of KNOWN_BRANDS) {
    if (title.toLowerCase().includes(brand.toLowerCase())) return brand;
  }
  return title.split(" ")[0] ?? "Unknown";
}

function inferCategory(query: string): string {
  const q = query.toLowerCase();
  if (
    q.includes("phone") || q.includes("iphone") ||
    q.includes("galaxy") || q.includes("pixel") ||
    q.includes("mobile") || q.includes("smartphone")
  ) return "Smartphones";
  if (
    q.includes("laptop") || q.includes("macbook") ||
    q.includes("notebook") || q.includes("chromebook")
  ) return "Laptops";
  if (q.includes("tablet") || q.includes("ipad")) return "Tablets";
  if (q.includes("watch")) return "Smartwatches";
  if (
    q.includes("headphone") || q.includes("earbud") ||
    q.includes("airpods") || q.includes("earphone")
  ) return "Audio";
  if (q.includes("tv") || q.includes("television") || q.includes("monitor")) return "Displays";
  if (q.includes("camera")) return "Cameras";
  return "Electronics";
}

function normalizeResult(item: SerpShoppingResult, query: string): Product {
  const price =
    item.extracted_price ??
    parseFloat((item.price ?? "0").replace(/[^0-9.]/g, "")) ??
    0;

  const rawId = slugify(item.title);
  const suffix = item.product_id ?? Math.random().toString(36).slice(2, 8);
  const id = `${rawId}-${suffix}`;

  return {
    id,
    name: item.title,
    brand: extractBrand(item.title),
    category: inferCategory(query),
    description: item.title,
    imageUrl: item.thumbnail ?? "",
    prices: [
      {
        store: item.source ?? "Online Store",
        price,
        url: item.product_link ?? item.link ?? "#",
        inStock: true,
      },
    ],
    rating: item.rating ?? 0,
    reviewCount: item.reviews ?? 0,
    specs: {},
    trending: false,
    viewCount: 0,
    tags: item.title
      .toLowerCase()
      .split(/\s+/)
      .filter((t) => t.length > 2)
      .slice(0, 8),
    createdAt: new Date().toISOString(),
  };
}

export async function searchWithSerpApi(query: string): Promise<Product[]> {
  const apiKey = process.env["SERP_API_KEY"];

  if (!apiKey) {
    logger.warn("SERP_API_KEY not set — skipping live search");
    return [];
  }

  const cacheKey = `serp:${query.toLowerCase().trim()}`;
  const cached = cache.get<Product[]>(cacheKey);

  if (cached) {
    logger.info({ query, count: cached.length }, "SerpAPI cache hit");
    return cached;
  }

  try {
    const response = await axios.get<SerpApiResponse>(SERP_API_URL, {
      params: {
        engine: "google_shopping",
        q: query,
        api_key: apiKey,
        num: 20,
        gl: "us",
        hl: "en",
      },
      timeout: 10000,
    });

    if (response.data?.error) {
      logger.error({ query, serpError: response.data.error }, "SerpAPI returned error");
      return fallbackSearch(query);
    }

    const results: SerpShoppingResult[] = response.data?.shopping_results ?? [];
    const products = results.map((item) => normalizeResult(item, query));

    cache.set(cacheKey, products);
    logger.info({ query, count: products.length }, "SerpAPI search success");
    return products;
  } catch (err) {
    logger.error({ err, query }, "SerpAPI request failed — using seed data fallback");
    return fallbackSearch(query);
  }
}

function fallbackSearch(query: string): Product[] {
  const q = query.toLowerCase().trim();
  const results = seedProducts.filter((p) =>
    p.name.toLowerCase().includes(q) ||
    p.brand.toLowerCase().includes(q) ||
    p.category.toLowerCase().includes(q) ||
    p.description.toLowerCase().includes(q) ||
    p.tags.some((tag) => tag.toLowerCase().includes(q))
  );
  logger.info({ query, count: results.length }, "Fallback seed search used");
  return results;
}

export function getCacheStats() {
  return cache.getStats();
}
