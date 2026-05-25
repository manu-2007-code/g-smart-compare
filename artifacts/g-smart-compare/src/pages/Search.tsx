import { useEffect, useState } from "react";
import { Link, useLocation, useSearch } from "wouter";
import { Search as SearchIcon, Star, TrendingUp } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useSearchProducts } from "@workspace/api-client-react";

function HighlightText({ text, query }: { text: string; query: string }) {
  if (!query) return <>{text}</>;
  const idx = text.toLowerCase().indexOf(query.toLowerCase());
  if (idx === -1) return <>{text}</>;
  return (
    <>
      {text.slice(0, idx)}
      <mark className="bg-primary/20 text-primary rounded px-0.5">{text.slice(idx, idx + query.length)}</mark>
      {text.slice(idx + query.length)}
    </>
  );
}

function ResultCard({ product, query }: {
  product: {
    id: string; name: string; brand: string; category: string;
    imageUrl: string; prices: Array<{ price: number; inStock: boolean }>;
    rating: number; reviewCount: number; trending: boolean; description: string;
  };
  query: string;
}) {
  const inStock = product.prices.filter((p) => p.inStock);
  const lowest = inStock.length > 0
    ? Math.min(...inStock.map((p) => p.price))
    : Math.min(...product.prices.map((p) => p.price));
  const highest = Math.max(...product.prices.map((p) => p.price));
  const savings = highest - lowest;

  return (
    <Link href={`/products/${product.id}`}>
      <div className="group bg-card border border-card-border rounded-xl p-4 flex gap-4 hover:shadow-md hover:border-primary/30 transition-all duration-200 cursor-pointer">
        <div className="w-20 h-16 rounded-lg overflow-hidden bg-muted shrink-0">
          <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide">{product.brand}</p>
              <h3 className="font-semibold text-foreground leading-tight mt-0.5">
                <HighlightText text={product.name} query={query} />
              </h3>
              <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1 hidden sm:block">{product.category}</p>
            </div>
            {product.trending && (
              <Badge variant="secondary" className="text-xs shrink-0 bg-amber-50 text-amber-700 border-amber-200">
                <TrendingUp className="w-2.5 h-2.5 mr-1" /> Hot
              </Badge>
            )}
          </div>
          <div className="flex items-center justify-between mt-2 flex-wrap gap-2">
            <div className="flex items-baseline gap-2">
              <span className="text-lg font-bold text-primary">${lowest.toLocaleString()}</span>
              {savings > 0 && (
                <span className="text-xs bg-emerald-50 text-emerald-700 px-1.5 py-0.5 rounded border border-emerald-200 font-medium">
                  Save ${savings}
                </span>
              )}
            </div>
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
              {product.rating} ({product.reviewCount.toLocaleString()})
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}

export function Search() {
  const [, navigate] = useLocation();
  const searchString = useSearch();
  const params = new URLSearchParams(searchString);
  const initialQ = params.get("q") ?? "";

  const [inputQuery, setInputQuery] = useState(initialQ);
  const [activeQuery, setActiveQuery] = useState(initialQ);

  const { data, isLoading } = useSearchProducts(
    { q: activeQuery },
    { query: { enabled: activeQuery.length > 0 } },
  );

  useEffect(() => {
    setInputQuery(initialQ);
    setActiveQuery(initialQ);
  }, [initialQ]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (inputQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(inputQuery.trim())}`);
      setActiveQuery(inputQuery.trim());
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground">Search Products</h1>
      </div>

      {/* Search bar */}
      <form onSubmit={handleSubmit} className="flex gap-2 mb-6 max-w-xl">
        <div className="relative flex-1">
          <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
          <Input
            type="search"
            placeholder="Search by name, brand, category..."
            value={inputQuery}
            onChange={(e) => setInputQuery(e.target.value)}
            className="pl-10 h-10"
            autoFocus
          />
        </div>
        <Button type="submit" className="h-10 px-5">Search</Button>
      </form>

      {/* Results */}
      {activeQuery && (
        <p className="text-sm text-muted-foreground mb-4">
          {isLoading
            ? "Searching..."
            : `${data?.total ?? 0} result${data?.total !== 1 ? "s" : ""} for "${activeQuery}"`}
        </p>
      )}

      <div className="space-y-3">
        {isLoading
          ? Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="bg-card border border-card-border rounded-xl p-4 flex gap-4">
                <Skeleton className="w-20 h-16 rounded-lg shrink-0" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-3 w-20" />
                  <Skeleton className="h-4 w-1/2" />
                  <Skeleton className="h-6 w-24" />
                </div>
              </div>
            ))
          : !activeQuery
          ? (
            <div className="text-center py-16 text-muted-foreground">
              <SearchIcon className="w-8 h-8 mx-auto mb-3 opacity-30" />
              <p className="font-medium">Start typing to search</p>
              <p className="text-sm mt-1">Try "iPhone", "Samsung", or "MacBook"</p>
            </div>
          )
          : data?.data.length === 0
          ? (
            <div className="text-center py-16 text-muted-foreground">
              <SearchIcon className="w-8 h-8 mx-auto mb-3 opacity-30" />
              <p className="font-medium">No results for "{activeQuery}"</p>
              <p className="text-sm mt-1">Try a different search term</p>
            </div>
          )
          : (data?.data ?? []).map((p) => (
              <ResultCard key={p.id} product={p} query={activeQuery} />
            ))}
      </div>
    </div>
  );
}
