import type { Request, Response } from "express";
import { getTrendingProducts } from "../services/productService";

export async function getTrending(req: Request, res: Response): Promise<void> {
  const products = await getTrendingProducts();

  res.json({
    data: products,
    total: products.length,
  });
}
