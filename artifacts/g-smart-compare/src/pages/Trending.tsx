import { Link } from "wouter";
import { TrendingUp, Eye, Star, ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetTrending } from "@workspace/api-client-react";

function TrendingCard({ product, rank }: {
  product: {
    id: string; name: string; brand: string; category: string;
    imageUrl: string; prices: Array<{ price: number; inStock: boolean }>;
    rating: number; reviewCount: number; viewCount: number; trending: boolean;
  };
  rank: number;
}) {
  const inStock = product.prices.filter((p) => p.inStock);
  const lowest = inStock.length > 0
    ? Math.min(...inStock.map((p) => p.price))
    : Math.min(...product.prices.map((p) => p.price));
  const highest = Math.max(...product.prices.map((p) => p.price));
  const savings = highest - lowest;

  const rankColors: Record<number, string> = {
    1: "bg-amber-400 text-amber-900",
    2: "bg-slate-300 text-slate-700",
    3: "bg-orange-300 text-orange-900",
  };

  return (
    <Link href={`/products/${product.id}`}>
      <div className="group bg-card border border-card-border rounded-xl overflow-hidden hover:shadow-lg hover:border-primary/30 transition-all duration-200 cursor-pointer">
        <div className="relative">
          <div className="aspect-[16/9] overflow-hidden bg-muted">
            <img
              src={product.imageUrl}
              alt={product.name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
          </div>
          <div className={`absolute top-3 left-3 w-8 h-8 rounded-full flex items-center justify-center text-sm font-extrabold ${rankColors[rank] ?? "bg-muted text-muted-foreground"}`}>
            {rank}
          </div>
          <div className="absolute top-3 right-3 bg-black/60 text-white text-xs px-2 py-1 rounded-full flex items-center gap-1">
            <Eye className="w-3 h-3" />
            {(product.viewCount / 1000).toFixed(1)}k views
          </div>
        </div>
        <div className="p-4">
          <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide">{product.brand}</p>
          <h3 className="font-semibold text-foreground mt-0.5 leading-tight">{product.name}</h3>
          <div className="flex items-center gap-1 mt-1 mb-3">
            <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
            <span className="text-xs font-medium">{product.rating}</span>
            <span className="text-xs text-muted-foreground">({product.reviewCount.toLocaleString()})</span>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-baseline gap-2">
              <span className="text-xl font-bold text-primary">${lowest.toLocaleString()}</span>
              {savings > 0 && (
                <span className="text-xs bg-emerald-50 text-emerald-700 px-1.5 py-0.5 rounded border border-emerald-200 font-medium">
                  Save ${savings}
                </span>
              )}
            </div>
            <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-0.5 transition-all" />
          </div>
        </div>
      </div>
    </Link>
  );
}

export function Trending() {
  const { data, isLoading } = useGetTrending();
  const products = data?.data ?? [];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex items-center gap-3 mb-2">
        <div className="w-8 h-8 rounded-lg bg-amber-50 border border-amber-200 flex items-center justify-center">
          <TrendingUp className="w-4 h-4 text-amber-600" />
        </div>
        <h1 className="text-2xl font-bold text-foreground">Trending Products</h1>
      </div>
      <p className="text-sm text-muted-foreground mb-8 ml-11">
        The most-viewed electronics across our platform right now.
      </p>

      {isLoading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="bg-card border border-card-border rounded-xl overflow-hidden">
              <Skeleton className="aspect-[16/9] w-full" />
              <div className="p-4 space-y-2">
                <Skeleton className="h-3 w-16" />
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-6 w-24 mt-2" />
              </div>
            </div>
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          <TrendingUp className="w-8 h-8 mx-auto mb-3 opacity-30" />
          <p className="font-medium">No trending products yet</p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {products.map((p, i) => (
            <TrendingCard key={p.id} product={p} rank={i + 1} />
          ))}
        </div>
      )}

      {products.length > 0 && (
        <div className="mt-10 bg-card border border-card-border rounded-xl p-5">
          <h2 className="text-sm font-semibold text-foreground mb-3">Trending Leaderboard</h2>
          <div className="space-y-2">
            {products.map((p, i) => (
              <Link key={p.id} href={`/products/${p.id}`}>
                <div className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted transition-colors cursor-pointer">
                  <span className="w-5 text-sm font-bold text-muted-foreground text-right shrink-0">{i + 1}</span>
                  <img src={p.imageUrl} alt={p.name} className="w-8 h-8 rounded object-cover shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">{p.name}</p>
                    <p className="text-xs text-muted-foreground">{p.brand}</p>
                  </div>
                  <div className="flex items-center gap-1 text-xs text-muted-foreground shrink-0">
                    <Eye className="w-3 h-3" />
                    {(p.viewCount / 1000).toFixed(1)}k
                  </div>
                  <Badge variant="secondary" className="text-xs bg-primary/10 text-primary shrink-0">
                    ${Math.min(...p.prices.map((pr) => pr.price)).toLocaleString()}
                  </Badge>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
