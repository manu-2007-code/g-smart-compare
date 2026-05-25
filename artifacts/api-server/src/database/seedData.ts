export interface PriceEntry {
  store: string;
  price: number;
  url: string;
  inStock: boolean;
}

export interface ProductSpec {
  [key: string]: string;
}

export interface Product {
  id: string;
  name: string;
  brand: string;
  category: string;
  description: string;
  imageUrl: string;
  prices: PriceEntry[];
  rating: number;
  reviewCount: number;
  specs: ProductSpec;
  trending: boolean;
  viewCount: number;
  tags: string[];
  createdAt: string;
}

export const seedProducts: Product[] = [
  {
    id: "iphone-15",
    name: "iPhone 15",
    brand: "Apple",
    category: "Smartphones",
    description:
      "The iPhone 15 features a 48MP camera system, Dynamic Island, and USB-C connectivity. Experience the power of A16 Bionic chip with a stunning 6.1-inch Super Retina XDR display.",
    imageUrl:
      "https://images.unsplash.com/photo-1694439819330-8e53f5f1f95e?w=600&auto=format&fit=crop",
    prices: [
      {
        store: "Amazon",
        price: 799,
        url: "https://amazon.com/iphone-15",
        inStock: true,
      },
      {
        store: "Best Buy",
        price: 799,
        url: "https://bestbuy.com/iphone-15",
        inStock: true,
      },
      {
        store: "Apple Store",
        price: 829,
        url: "https://apple.com/iphone-15",
        inStock: true,
      },
      {
        store: "Walmart",
        price: 779,
        url: "https://walmart.com/iphone-15",
        inStock: false,
      },
      {
        store: "Target",
        price: 799,
        url: "https://target.com/iphone-15",
        inStock: true,
      },
    ],
    rating: 4.7,
    reviewCount: 14832,
    specs: {
      display: "6.1-inch Super Retina XDR OLED",
      processor: "A16 Bionic",
      storage: "128GB / 256GB / 512GB",
      camera: "48MP main + 12MP ultra-wide",
      battery: "3279 mAh",
      os: "iOS 17",
      connectivity: "5G, Wi-Fi 6, Bluetooth 5.3, USB-C",
      weight: "171g",
      dimensions: "147.6 x 71.6 x 7.8 mm",
    },
    trending: true,
    viewCount: 52300,
    tags: ["iphone", "apple", "smartphone", "5g", "ios"],
    createdAt: "2024-09-22T00:00:00Z",
  },
  {
    id: "samsung-s24",
    name: "Samsung Galaxy S24",
    brand: "Samsung",
    category: "Smartphones",
    description:
      "The Samsung Galaxy S24 redefines mobile AI with Galaxy AI. Featuring a 50MP camera, Snapdragon 8 Gen 3, and a bright 6.2-inch Dynamic AMOLED display with 120Hz adaptive refresh.",
    imageUrl:
      "https://images.unsplash.com/photo-1706041532868-4b56b4fd5ea7?w=600&auto=format&fit=crop",
    prices: [
      {
        store: "Amazon",
        price: 749,
        url: "https://amazon.com/samsung-s24",
        inStock: true,
      },
      {
        store: "Best Buy",
        price: 799,
        url: "https://bestbuy.com/samsung-s24",
        inStock: true,
      },
      {
        store: "Samsung Store",
        price: 799,
        url: "https://samsung.com/galaxy-s24",
        inStock: true,
      },
      {
        store: "Walmart",
        price: 729,
        url: "https://walmart.com/samsung-s24",
        inStock: true,
      },
      {
        store: "T-Mobile",
        price: 699,
        url: "https://t-mobile.com/samsung-s24",
        inStock: true,
      },
    ],
    rating: 4.6,
    reviewCount: 9418,
    specs: {
      display: "6.2-inch Dynamic AMOLED 2X 120Hz",
      processor: "Snapdragon 8 Gen 3",
      storage: "128GB / 256GB",
      camera: "50MP main + 12MP ultra-wide + 10MP telephoto",
      battery: "4000 mAh",
      os: "Android 14 / One UI 6.1",
      connectivity: "5G, Wi-Fi 6E, Bluetooth 5.3, USB-C 3.2",
      weight: "167g",
      dimensions: "147 x 70.6 x 7.6 mm",
    },
    trending: true,
    viewCount: 41850,
    tags: ["samsung", "galaxy", "android", "5g", "ai"],
    createdAt: "2024-01-17T00:00:00Z",
  },
  {
    id: "macbook-air-m3",
    name: "MacBook Air M3",
    brand: "Apple",
    category: "Laptops",
    description:
      "MacBook Air with M3 chip delivers exceptional performance with up to 18 hours of battery life. Features a stunning Liquid Retina display, MagSafe charging, and a fanless design that stays cool under pressure.",
    imageUrl:
      "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=600&auto=format&fit=crop",
    prices: [
      {
        store: "Amazon",
        price: 1099,
        url: "https://amazon.com/macbook-air-m3",
        inStock: true,
      },
      {
        store: "Best Buy",
        price: 1099,
        url: "https://bestbuy.com/macbook-air-m3",
        inStock: true,
      },
      {
        store: "Apple Store",
        price: 1099,
        url: "https://apple.com/macbook-air-m3",
        inStock: true,
      },
      {
        store: "B&H Photo",
        price: 1049,
        url: "https://bhphotovideo.com/macbook-air-m3",
        inStock: true,
      },
      {
        store: "Costco",
        price: 999,
        url: "https://costco.com/macbook-air-m3",
        inStock: false,
      },
    ],
    rating: 4.9,
    reviewCount: 6721,
    specs: {
      display: "13.6-inch Liquid Retina (2560x1664)",
      processor: "Apple M3 (8-core CPU, 10-core GPU)",
      storage: "256GB / 512GB / 1TB / 2TB SSD",
      memory: "8GB / 16GB / 24GB unified memory",
      battery: "Up to 18 hours",
      os: "macOS Sonoma",
      connectivity: "Wi-Fi 6E, Bluetooth 5.3, 2x Thunderbolt/USB 4",
      weight: "1.24 kg",
      dimensions: "304.1 x 215 x 11.5 mm",
    },
    trending: false,
    viewCount: 28940,
    tags: ["macbook", "apple", "laptop", "m3", "macos"],
    createdAt: "2024-03-08T00:00:00Z",
  },
  {
    id: "pixel-8-pro",
    name: "Google Pixel 8 Pro",
    brand: "Google",
    category: "Smartphones",
    description:
      "Google Pixel 8 Pro is the ultimate AI-powered smartphone with a 50MP triple camera system, Google Tensor G3 chip, and exclusive AI features like Best Take and Photo Unblur.",
    imageUrl:
      "https://images.unsplash.com/photo-1598327106026-e9521068e7f0?w=600&auto=format&fit=crop",
    prices: [
      {
        store: "Amazon",
        price: 849,
        url: "https://amazon.com/pixel-8-pro",
        inStock: true,
      },
      {
        store: "Best Buy",
        price: 899,
        url: "https://bestbuy.com/pixel-8-pro",
        inStock: true,
      },
      {
        store: "Google Store",
        price: 999,
        url: "https://store.google.com/pixel-8-pro",
        inStock: true,
      },
      {
        store: "Verizon",
        price: 799,
        url: "https://verizon.com/pixel-8-pro",
        inStock: true,
      },
    ],
    rating: 4.5,
    reviewCount: 5230,
    specs: {
      display: "6.7-inch LTPO OLED 120Hz",
      processor: "Google Tensor G3",
      storage: "128GB / 256GB / 1TB",
      camera: "50MP main + 48MP ultra-wide + 48MP telephoto",
      battery: "5050 mAh",
      os: "Android 14",
      connectivity: "5G, Wi-Fi 7, Bluetooth 5.3, USB-C",
      weight: "213g",
      dimensions: "162.6 x 76.5 x 8.8 mm",
    },
    trending: true,
    viewCount: 32100,
    tags: ["pixel", "google", "android", "ai", "camera"],
    createdAt: "2023-10-04T00:00:00Z",
  },
];
