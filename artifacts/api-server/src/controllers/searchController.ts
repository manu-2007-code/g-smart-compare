import type { Request, Response } from "express";
import { searchWithSerpApi } from "../services/serpApiService";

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

  const results = await searchWithSerpApi(q.trim());

  res.json({
    query: q.trim(),
    data: results,
    total: results.length,
    source: results.length > 0 && results[0]?.createdAt
      ? (process.env["SERP_API_KEY"] ? "serpapi" : "local")
      : "local",
  });
}
