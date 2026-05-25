import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Search, TrendingUp, ArrowRight, Zap, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useListProducts, useGetTrending } from "@workspace/api-client-react";

function PriceTag({ prices }: { prices: Array<{ store: string; price: number; inStock: boolean }> }) {
  const inStock = prices.filter((p) => p.inStock);
  const lowest = inStock.length > 0
    ? Math.min(...inStock.map((p) => p.price))
    : Math.min(...prices.map((p) => p.price));
  const highest = Math.max(...prices.map((p) => p.price));
  const savings = highest - lowest;
  return (
    <div className="flex items-baseline gap-1.5 flex-wrap">
      <span className="text-xl font-bold text-primary">${lowest.toLocaleString()}</span>
      {savings > 0 && (
        <span className="text-xs font-medium text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded">
          Save ${savings}
        </span>
      )}
    </div>
  );
}

function ProductCard({ product }: { product: {
  id: string; name: string; brand: string; category: string;
  imageUrl: string; prices: Array<{ store: string; price: number; inStock: boolean }>;
  rating: number; reviewCount: number; trending: boolean;
} }) {
  return (
    <Link href={`/products/${product.id}`}>
      <div className="group bg-card border border-card-border rounded-xl overflow-hidden hover:shadow-lg hover:border-primary/30 transition-all duration-200 cursor-pointer">
        <div className="aspect-[4/3] overflow-hidden bg-muted">
          <img
            src={product.imageUrl}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        </div>
        <div className="p-4">
          <div className="flex items-start justify-between gap-2 mb-1">
            <div>
              <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide">{product.brand}</p>
              <h3 className="font-semibold text-sm text-foreground leading-tight mt-0.5">{product.name}</h3>
            </div>
            {product.trending && (
              <Badge variant="secondary" className="text-xs shrink-0 bg-amber-50 text-amber-700 border-amber-200">
                <TrendingUp className="w-2.5 h-2.5 mr-1" /> Hot
              </Badge>
            )}
          </div>
          <div className="flex items-center gap-1 mb-2">
            <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
            <span className="text-xs font-medium text-foreground">{product.rating}</span>
            <span className="text-xs text-muted-foreground">({product.reviewCount.toLocaleString()})</span>
          </div>
          <PriceTag prices={product.prices} />
          <p className="text-xs text-muted-foreground mt-1">
            {product.prices.filter((p) => p.inStock).length} stores in stock
          </p>
        </div>
      </div>
    </Link>
  );
}

function ProductCardSkeleton() {
  return (
    <div className="bg-card border border-card-border rounded-xl overflow-hidden">
      <Skeleton className="aspect-[4/3] w-full" />
      <div className="p-4 space-y-2">
        <Skeleton className="h-3 w-16" />
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-6 w-24" />
      </div>
    </div>
  );
}

export function Home() {
  const [query, setQuery] = useState("");
  const [, navigate] = useLocation();
  const { data: productsData, isLoading: loadingProducts } = useListProducts();
  const { data: trendingData, isLoading: loadingTrending } = useGetTrending();

  const featured = productsData?.data?.slice(0, 4) ?? [];
  const trending = trendingData?.data?.slice(0, 3) ?? [];

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    if (query.trim()) navigate(`/search?q=${encodeURIComponent(query.trim())}`);
  }

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-primary/5 via-background to-background border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 sm:py-24 text-center">
          <div className="inline-flex items-center gap-1.5 bg-primary/10 text-primary text-xs font-semibold px-3 py-1 rounded-full mb-4">
            <Zap className="w-3 h-3" />
            Real-time price comparison
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-foreground tracking-tight mb-4">
            Find the best price<br />
            <span className="text-primary">before you buy</span>
          </h1>
          <p className="text-muted-foreground text-base sm:text-lg max-w-xl mx-auto mb-8">
            Compare prices across Amazon, Best Buy, Apple, and more. Never overpay for electronics again.
          </p>
          <form onSubmit={handleSearch} className="flex gap-2 max-w-lg mx-auto">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
              <Input
                type="search"
                placeholder="Search iPhone 15, MacBook Air M3..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="pl-10 h-11 text-sm"
                autoFocus
              />
            </div>
            <Button type="submit" className="h-11 px-5 font-semibold">
              Compare
            </Button>
          </form>
          <div className="flex items-center justify-center gap-4 mt-4 text-xs text-muted-foreground">
            {["iPhone 15", "Samsung S24", "MacBook Air"].map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => navigate(`/search?q=${encodeURIComponent(tag)}`)}
                className="hover:text-primary transition-colors underline underline-offset-2"
              >
                {tag}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-bold text-foreground">Featured Products</h2>
          <Link href="/products" className="flex items-center gap-1 text-sm text-primary hover:underline font-medium">
            View all <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {loadingProducts
            ? Array.from({ length: 4 }).map((_, i) => <ProductCardSkeleton key={i} />)
            : featured.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      </section>

      {/* Trending */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-12">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-amber-500" />
            <h2 className="text-lg font-bold text-foreground">Trending Now</h2>
          </div>
          <Link href="/trending" className="flex items-center gap-1 text-sm text-primary hover:underline font-medium">
            See all <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {loadingTrending
            ? Array.from({ length: 3 }).map((_, i) => <ProductCardSkeleton key={i} />)
            : trending.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      </section>

      {/* Stats bar */}
      <section className="border-t border-border bg-muted/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 grid grid-cols-3 gap-4 text-center">
          {[
            { label: "Products Tracked", value: `${(productsData?.total ?? 0)}+` },
            { label: "Stores Compared", value: "5+" },
            { label: "Avg. Savings", value: "$80" },
          ].map((stat) => (
            <div key={stat.label}>
              <p className="text-2xl font-extrabold text-primary">{stat.value}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
