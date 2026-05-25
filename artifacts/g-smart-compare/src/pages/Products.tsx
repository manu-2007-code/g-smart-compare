import { useState } from "react";
import { Link } from "wouter";
import { SlidersHorizontal, Star, TrendingUp, Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useListProducts } from "@workspace/api-client-react";

function PriceBadge({ prices }: { prices: Array<{ price: number; inStock: boolean }> }) {
  const inStock = prices.filter((p) => p.inStock);
  const lowest = inStock.length > 0
    ? Math.min(...inStock.map((p) => p.price))
    : Math.min(...prices.map((p) => p.price));
  const highest = Math.max(...prices.map((p) => p.price));
  const savings = highest - lowest;
  return (
    <div className="flex items-center gap-2 flex-wrap">
      <span className="text-lg font-bold text-primary">${lowest.toLocaleString()}</span>
      {savings > 0 && (
        <span className="text-xs bg-emerald-50 text-emerald-700 px-1.5 py-0.5 rounded font-medium border border-emerald-200">
          Save ${savings}
        </span>
      )}
    </div>
  );
}

function ProductRow({ product }: { product: {
  id: string; name: string; brand: string; category: string;
  imageUrl: string; prices: Array<{ store: string; price: number; inStock: boolean }>;
  rating: number; reviewCount: number; trending: boolean; description: string;
} }) {
  const inStockCount = product.prices.filter((p) => p.inStock).length;
  return (
    <Link href={`/products/${product.id}`}>
      <div className="group bg-card border border-card-border rounded-xl p-4 flex gap-4 hover:shadow-md hover:border-primary/30 transition-all duration-200 cursor-pointer">
        <div className="w-24 h-20 rounded-lg overflow-hidden bg-muted shrink-0">
          <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide">{product.brand} · {product.category}</p>
              <h3 className="font-semibold text-foreground leading-tight mt-0.5 truncate">{product.name}</h3>
              <p className="text-xs text-muted-foreground mt-1 line-clamp-1 hidden sm:block">{product.description}</p>
            </div>
            {product.trending && (
              <Badge variant="secondary" className="text-xs shrink-0 bg-amber-50 text-amber-700 border-amber-200">
                <TrendingUp className="w-2.5 h-2.5 mr-1" /> Trending
              </Badge>
            )}
          </div>
          <div className="flex items-center justify-between mt-2 flex-wrap gap-2">
            <PriceBadge prices={product.prices} />
            <div className="flex items-center gap-3 text-xs text-muted-foreground">
              <span className="flex items-center gap-1">
                <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                {product.rating} ({product.reviewCount.toLocaleString()})
              </span>
              <span className={inStockCount > 0 ? "text-emerald-600 font-medium" : "text-red-500"}>
                {inStockCount > 0 ? `${inStockCount} stores in stock` : "Out of stock"}
              </span>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}

function RowSkeleton() {
  return (
    <div className="bg-card border border-card-border rounded-xl p-4 flex gap-4">
      <Skeleton className="w-24 h-20 rounded-lg shrink-0" />
      <div className="flex-1 space-y-2">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="h-4 w-3/5" />
        <Skeleton className="h-6 w-28 mt-2" />
      </div>
    </div>
  );
}

const CATEGORIES = ["All", "Smartphones", "Laptops"];
const BRANDS = ["All", "Apple", "Samsung", "Google"];

export function Products() {
  const [category, setCategory] = useState("All");
  const [brand, setBrand] = useState("All");
  const [inStock, setInStock] = useState(false);
  const [localSearch, setLocalSearch] = useState("");

  const { data, isLoading } = useListProducts({
    category: category !== "All" ? category : undefined,
    brand: brand !== "All" ? brand : undefined,
    inStock: inStock ? "true" : undefined,
  });

  const products = (data?.data ?? []).filter((p) =>
    localSearch
      ? p.name.toLowerCase().includes(localSearch.toLowerCase()) ||
        p.brand.toLowerCase().includes(localSearch.toLowerCase())
      : true,
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground">All Products</h1>
        <p className="text-sm text-muted-foreground mt-1">{data?.total ?? 0} products tracked across top retailers</p>
      </div>

      {/* Filters */}
      <div className="bg-card border border-card-border rounded-xl p-4 mb-6">
        <div className="flex items-center gap-2 mb-3">
          <SlidersHorizontal className="w-4 h-4 text-muted-foreground" />
          <span className="text-sm font-medium text-foreground">Filters</span>
        </div>
        <div className="flex flex-wrap gap-3 items-center">
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground pointer-events-none" />
            <Input
              placeholder="Filter by name..."
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              className="pl-8 h-9 w-44 text-sm"
            />
          </div>
          <Select value={category} onValueChange={setCategory}>
            <SelectTrigger className="h-9 w-40 text-sm">
              <SelectValue placeholder="Category" />
            </SelectTrigger>
            <SelectContent>
              {CATEGORIES.map((c) => (
                <SelectItem key={c} value={c}>{c === "All" ? "All Categories" : c}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={brand} onValueChange={setBrand}>
            <SelectTrigger className="h-9 w-36 text-sm">
              <SelectValue placeholder="Brand" />
            </SelectTrigger>
            <SelectContent>
              {BRANDS.map((b) => (
                <SelectItem key={b} value={b}>{b === "All" ? "All Brands" : b}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button
            variant={inStock ? "default" : "outline"}
            size="sm"
            onClick={() => setInStock((v) => !v)}
            className="h-9 text-sm"
          >
            In Stock Only
          </Button>
          {(category !== "All" || brand !== "All" || inStock || localSearch) && (
            <Button
              variant="ghost"
              size="sm"
              className="h-9 text-sm text-muted-foreground"
              onClick={() => { setCategory("All"); setBrand("All"); setInStock(false); setLocalSearch(""); }}
            >
              Clear all
            </Button>
          )}
        </div>
      </div>

      {/* Product list */}
      <div className="space-y-3">
        {isLoading
          ? Array.from({ length: 4 }).map((_, i) => <RowSkeleton key={i} />)
          : products.length === 0
          ? (
            <div className="text-center py-16 text-muted-foreground">
              <Search className="w-8 h-8 mx-auto mb-3 opacity-40" />
              <p className="font-medium">No products found</p>
              <p className="text-sm mt-1">Try adjusting your filters</p>
            </div>
          )
          : products.map((p) => <ProductRow key={p.id} product={p} />)}
      </div>
    </div>
  );
}
