import type { Request, Response } from "express";
import { searchProducts } from "../services/productService";

export async function search(req: Request, res: Response): Promise<void> {
  const q = req.query["q"] as string | undefined;

  if (!q || q.trim() === "") {
    res.status(400).json({ error: "Search query 'q' is required" });
    return;
  }

  if (q.length > 200) {
    res.status(400).json({ error: "Search query too long (max 200 characters)" });
    return;
  }

  const results = await searchProducts(q);

  res.json({
    query: q,
    data: results,
    total: results.length,
  });
}
