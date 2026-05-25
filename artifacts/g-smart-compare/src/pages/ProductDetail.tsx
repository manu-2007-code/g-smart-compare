import { useParams, Link } from "wouter";
import {
  ArrowLeft, Star, TrendingUp, CheckCircle2, XCircle,
  ExternalLink, BarChart2, Package,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetProduct, getGetProductQueryKey } from "@workspace/api-client-react";

function StoreRow({ entry, isBest }: { entry: { store: string; price: number; url: string; inStock: boolean }; isBest: boolean }) {
  return (
    <div className={`flex items-center justify-between p-3 rounded-lg border transition-all ${
      isBest ? "border-primary/40 bg-primary/5" : "border-border bg-card"
    }`}>
      <div className="flex items-center gap-3">
        <div className={`w-2 h-2 rounded-full ${entry.inStock ? "bg-emerald-500" : "bg-red-400"}`} />
        <div>
          <p className="text-sm font-medium text-foreground">{entry.store}</p>
          <p className={`text-xs ${entry.inStock ? "text-emerald-600" : "text-red-500"}`}>
            {entry.inStock ? "In Stock" : "Out of Stock"}
          </p>
        </div>
        {isBest && <Badge className="text-xs bg-primary text-primary-foreground ml-2">Best Price</Badge>}
      </div>
      <div className="flex items-center gap-3">
        <span className={`text-lg font-bold ${isBest ? "text-primary" : "text-foreground"}`}>
          ${entry.price.toLocaleString()}
        </span>
        <a href={entry.url} target="_blank" rel="noopener noreferrer">
          <Button variant="outline" size="sm" className="h-8 text-xs gap-1">
            View <ExternalLink className="w-3 h-3" />
          </Button>
        </a>
      </div>
    </div>
  );
}

function SpecRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start gap-2 py-2 border-b border-border last:border-0">
      <span className="text-xs text-muted-foreground w-32 shrink-0 pt-0.5 capitalize">{label.replace(/_/g, " ")}</span>
      <span className="text-sm text-foreground font-medium">{value}</span>
    </div>
  );
}

function DetailSkeleton() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <Skeleton className="h-4 w-24 mb-6" />
      <div className="grid lg:grid-cols-2 gap-8">
        <Skeleton className="aspect-[4/3] rounded-2xl" />
        <div className="space-y-4">
          <Skeleton className="h-3 w-20" />
          <Skeleton className="h-8 w-3/4" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-5/6" />
          <Skeleton className="h-12 w-40" />
          <div className="space-y-2 mt-4">
            {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-14 rounded-lg" />)}
          </div>
        </div>
      </div>
    </div>
  );
}

export function ProductDetail() {
  const { id } = useParams<{ id: string }>();
  const { data, isLoading, error } = useGetProduct(id, {
    query: { enabled: !!id, queryKey: getGetProductQueryKey(id) },
  });

  if (isLoading) return <DetailSkeleton />;

  if (error || !data) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 text-center">
        <Package className="w-10 h-10 mx-auto mb-3 text-muted-foreground opacity-40" />
        <p className="font-semibold text-foreground">Product not found</p>
        <p className="text-sm text-muted-foreground mt-1">This product may no longer be available.</p>
        <Link href="/products">
          <Button variant="outline" className="mt-4">Back to Products</Button>
        </Link>
      </div>
    );
  }

  const { data: product, summary } = data;
  const sortedPrices = [...product.prices].sort((a, b) => a.price - b.price);
  const bestEntry = sortedPrices.find((p) => p.inStock) ?? sortedPrices[0];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-xs text-muted-foreground mb-6">
        <Link href="/" className="hover:text-foreground transition-colors">Home</Link>
        <span>/</span>
        <Link href="/products" className="hover:text-foreground transition-colors">Products</Link>
        <span>/</span>
        <span className="text-foreground">{product.name}</span>
      </nav>

      <div className="grid lg:grid-cols-2 gap-8 xl:gap-12">
        {/* Image */}
        <div className="relative">
          <div className="aspect-[4/3] rounded-2xl overflow-hidden bg-muted">
            <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover" />
          </div>
          {product.trending && (
            <div className="absolute top-4 left-4">
              <Badge className="bg-amber-500 text-white border-0 gap-1">
                <TrendingUp className="w-3 h-3" /> Trending
              </Badge>
            </div>
          )}
        </div>

        {/* Info */}
        <div>
          <p className="text-xs text-muted-foreground font-semibold uppercase tracking-widest mb-1">
            {product.brand} · {product.category}
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-foreground tracking-tight mb-2">{product.name}</h1>
          <div className="flex items-center gap-2 mb-3">
            <div className="flex items-center gap-1">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} className={`w-3.5 h-3.5 ${i < Math.round(product.rating) ? "fill-amber-400 text-amber-400" : "text-muted"}`} />
              ))}
            </div>
            <span className="text-sm font-medium text-foreground">{product.rating}</span>
            <span className="text-sm text-muted-foreground">({product.reviewCount.toLocaleString()} reviews)</span>
          </div>
          <p className="text-sm text-muted-foreground leading-relaxed mb-6">{product.description}</p>

          {/* Summary bar */}
          <div className="grid grid-cols-3 gap-3 mb-6">
            <div className="bg-primary/5 border border-primary/20 rounded-xl p-3 text-center">
              <p className="text-xl font-extrabold text-primary">${summary.lowestPrice.toLocaleString()}</p>
              <p className="text-xs text-muted-foreground mt-0.5">Best Price</p>
            </div>
            <div className="bg-muted rounded-xl p-3 text-center">
              <p className="text-xl font-extrabold text-foreground">${summary.savings.toLocaleString()}</p>
              <p className="text-xs text-muted-foreground mt-0.5">Max Savings</p>
            </div>
            <div className="bg-muted rounded-xl p-3 text-center">
              <p className="text-xl font-extrabold text-foreground">{summary.inStockStores}/{summary.totalStores}</p>
              <p className="text-xs text-muted-foreground mt-0.5">In Stock</p>
            </div>
          </div>

          {/* Price comparison */}
          <div className="mb-6">
            <div className="flex items-center gap-2 mb-3">
              <BarChart2 className="w-4 h-4 text-muted-foreground" />
              <h2 className="text-sm font-semibold text-foreground">Price Comparison</h2>
            </div>
            <div className="space-y-2">
              {sortedPrices.map((entry) => (
                <StoreRow
                  key={entry.store}
                  entry={entry}
                  isBest={entry.store === bestEntry.store}
                />
              ))}
            </div>
          </div>

          {/* Tags */}
          <div className="flex flex-wrap gap-1.5">
            {product.tags.map((tag) => (
              <span key={tag} className="text-xs bg-muted text-muted-foreground px-2 py-0.5 rounded-full">
                {tag}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Specs */}
      <div className="mt-10">
        <h2 className="text-lg font-bold text-foreground mb-4">Technical Specifications</h2>
        <div className="bg-card border border-card-border rounded-xl p-4 max-w-2xl">
          {Object.entries(product.specs).map(([key, val]) => (
            <SpecRow key={key} label={key} value={val} />
          ))}
        </div>
      </div>
    </div>
  );
}
