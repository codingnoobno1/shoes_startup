export type Category =
  | "Men's Leather Shoes"
  | "Shirts"
  | "Blazers"
  | "Vests"
  | "Innerwear"
  | "Trousers"
  | "Belts & Wallets"
  | "Jackets & Coats"
  | "Formal Accessories"
  | "Gift Sets";

export type CategoryDefinition = {
  slug: string;
  name: Category;
  description: string;
  active: boolean;
  comingSoon: boolean;
};

export type ProductSpecification = {
  label: string;
  value: string;
};

export type ProductReview = {
  id: string | number;
  reviewerName: string;
  reviewerCity?: string;
  rating: number;
  title?: string;
  comment: string;
  verifiedPurchase: boolean;
  createdAt: string;
};

export type Product = {
  variants?: { id: number; sku: string; size: string; colour: string; available: number }[];
  inventoryStatus?: string;
  demo?: boolean;
  listingId?: number;
  storeId?: number;
  storeSlug?: string;
  storeName?: string;
  id: string;
  slug: string;
  name: string;
  category: Category | string;
  categorySlug?: string;
  description: string;
  mrp: number;
  price: number;
  offer: string;
  image: string;
  gallery: string[];
  videoUrl?: string | null;
  sizes: string[];
  colours: { name: string; hex: string }[];
  specifications?: ProductSpecification[];
  badge: string;
  rating: number;
  reviewCount: number;
  stockQuantity?: number;
  material: string;
  care: string;
};

export const categoryDefinitions: CategoryDefinition[] = [
  { slug: "leather-shoes", name: "Men's Leather Shoes", description: "Hand-finished full-grain leather Oxfords and formal footwear.", active: true, comingSoon: false },
  { slug: "shirts", name: "Shirts", description: "Long-staple cotton formal and semi-formal dress shirts.", active: true, comingSoon: false },
  { slug: "blazers", name: "Blazers", description: "Structured single-breasted and occasionwear blazers.", active: true, comingSoon: false },
  { slug: "vests", name: "Vests", description: "Tailored five-button waistcoats and layering essentials.", active: true, comingSoon: false },
  { slug: "innerwear", name: "Innerwear", description: "Breathable fine-cotton everyday essentials.", active: true, comingSoon: false },
  { slug: "trousers", name: "Trousers", description: "Tailored flat-front and pleated formal trousers.", active: false, comingSoon: true },
  { slug: "belts-wallets", name: "Belts & Wallets", description: "Coordinated full-grain leather accessories.", active: false, comingSoon: true },
  { slug: "jackets-coats", name: "Jackets & Coats", description: "Transitional outerwear and structured coats.", active: false, comingSoon: true },
  { slug: "formal-accessories", name: "Formal Accessories", description: "Silk ties, pocket squares, cufflinks and dress socks.", active: false, comingSoon: true },
  { slug: "gift-sets", name: "Gift Sets", description: "Curated presentation boxes for corporate and festive gifting.", active: false, comingSoon: true },
];

export const categories: Category[] = categoryDefinitions
  .filter((item) => item.active)
  .map((item) => item.name);

export const products: Product[] = [
  {
    id: "LB-SH-001",
    slug: "bravura-oxford-oxblood",
    name: "Bravura Oxford — Oxblood",
    category: "Men's Leather Shoes",
    categorySlug: "leather-shoes",
    description:
      "A hand-finished cap-toe Oxford shaped for long days and considered evenings. A cushioned footbed and clean welted profile bring comfort to a sharply formal silhouette.",
    mrp: 8999,
    price: 5799,
    offer: "Launch Offer",
    image: "/products/oxford-shoes.jpg",
    gallery: Array(5).fill("/products/oxford-shoes.jpg"),
    sizes: ["6", "7", "8", "9", "10", "11"],
    colours: [
      { name: "Oxblood", hex: "#6f1720" },
      { name: "Espresso", hex: "#38231e" },
      { name: "Black", hex: "#17191e" },
    ],
    specifications: [
      { label: "Upper Material", value: "100% Genuine Full-Grain Leather" },
      { label: "Lining", value: "Breathable Calf Leather" },
      { label: "Sole", value: "Welted Cushioned Rubber-Grip Heel" },
      { label: "Occasion", value: "Formal, Boardroom & Evening" },
      { label: "Dispatch Origin", value: "Yamuna Nagar, Haryana" },
    ],
    badge: "Bestseller",
    rating: 4.8,
    reviewCount: 126,
    stockQuantity: 38,
    material: "Full-grain leather upper · leather lining · rubber-grip heel",
    care: "Wipe clean, condition monthly, and store with shoe trees.",
  },
  {
    id: "LB-BL-002",
    slug: "imperial-navy-blazer",
    name: "Imperial Tailored Blazer",
    category: "Blazers",
    categorySlug: "blazers",
    description:
      "A precise single-breasted blazer cut in midnight navy, finished with a softly structured shoulder and an easy two-button stance.",
    mrp: 12999,
    price: 8499,
    offer: "Limited Period Offer",
    image: "/products/navy-blazer.jpg",
    gallery: Array(5).fill("/products/navy-blazer.jpg"),
    sizes: ["36", "38", "40", "42", "44", "46"],
    colours: [
      { name: "Midnight", hex: "#101d3a" },
      { name: "Charcoal", hex: "#373a42" },
    ],
    specifications: [
      { label: "Shell Fabric", value: "Fine Wool-Blend Tailoring" },
      { label: "Fit", value: "Modern Structured Tailored Fit" },
      { label: "Closure", value: "Two-Button Single Breasted" },
      { label: "Lining", value: "Full Satin Interior Lining" },
      { label: "Dispatch Origin", value: "Yamuna Nagar, Haryana" },
    ],
    badge: "New arrival",
    rating: 4.7,
    reviewCount: 84,
    stockQuantity: 12,
    material: "Fine wool-blend shell · satin lining · horn-effect buttons",
    care: "Dry clean only. Air after wear and store on a broad hanger.",
  },
  {
    id: "LB-ST-003",
    slug: "regent-ivory-shirt",
    name: "Regent Sateen Shirt",
    category: "Shirts",
    categorySlug: "shirts",
    description:
      "Our cleanest dress shirt: smooth cotton sateen, a balanced spread collar, and a tailored line that sits neatly under a jacket.",
    mrp: 3999,
    price: 2499,
    offer: "Startup Offer",
    image: "/products/ivory-shirt.jpg",
    gallery: Array(5).fill("/products/ivory-shirt.jpg"),
    sizes: ["S", "M", "L", "XL", "XXL"],
    colours: [
      { name: "Ivory", hex: "#eee9df" },
      { name: "Sky", hex: "#adc7df" },
      { name: "Black", hex: "#18191d" },
    ],
    specifications: [
      { label: "Fabric", value: "100% Long-Staple Cotton Sateen" },
      { label: "Collar", value: "Balanced Spread Collar" },
      { label: "Buttons", value: "Mother-of-Pearl Effect" },
      { label: "Fit", value: "Tailored Dress Silhouette" },
      { label: "Dispatch Origin", value: "Yamuna Nagar, Haryana" },
    ],
    badge: "Wardrobe essential",
    rating: 4.6,
    reviewCount: 203,
    stockQuantity: 64,
    material: "100% long-staple cotton sateen · mother-of-pearl-effect buttons",
    care: "Machine wash cold. Warm iron. Hang dry for best shape.",
  },
  {
    id: "LB-VS-004",
    slug: "signore-charcoal-vest",
    name: "Signore Five-Button Vest",
    category: "Vests",
    categorySlug: "vests",
    description:
      "A lean five-button waistcoat with a polished satin back and adjustable cinch—designed to finish a suit or elevate an open-collar shirt.",
    mrp: 4999,
    price: 3199,
    offer: "Limited Period Offer",
    image: "/products/charcoal-vest.jpg",
    gallery: Array(5).fill("/products/charcoal-vest.jpg"),
    sizes: ["36", "38", "40", "42", "44"],
    colours: [
      { name: "Charcoal", hex: "#35363a" },
      { name: "Navy", hex: "#142140" },
    ],
    specifications: [
      { label: "Front Fabric", value: "Tailored Wool-Blend" },
      { label: "Back Panel", value: "Polished Satin with Adjustable Cinch" },
      { label: "Closure", value: "Five-Button Front" },
      { label: "Dispatch Origin", value: "Yamuna Nagar, Haryana" },
    ],
    badge: "Tailored favourite",
    rating: 4.7,
    reviewCount: 61,
    stockQuantity: 8,
    material: "Wool-blend front · satin back · full lining",
    care: "Dry clean only. Keep fastened on a shaped hanger.",
  },
  {
    id: "LB-IN-005",
    slug: "nero-cotton-trunks-two-pack",
    name: "Nero Cotton Trunks — 2 Pack",
    category: "Innerwear",
    categorySlug: "innerwear",
    description:
      "Breathable everyday trunks with a smooth, minimal waistband, supportive contouring, and flat seams for all-day comfort.",
    mrp: 1999,
    price: 1299,
    offer: "Startup Offer",
    image: "/products/black-innerwear.jpg",
    gallery: Array(5).fill("/products/black-innerwear.jpg"),
    sizes: ["S", "M", "L", "XL", "XXL"],
    colours: [
      { name: "Black", hex: "#17181c" },
      { name: "Navy", hex: "#172441" },
      { name: "Graphite", hex: "#4a4d54" },
    ],
    specifications: [
      { label: "Fabric", value: "95% Fine Combed Cotton, 5% Elastane" },
      { label: "Pack Quantity", value: "2 Pieces" },
      { label: "Waistband", value: "Soft-Touch Anti-Roll Waistband" },
      { label: "Dispatch Origin", value: "Yamuna Nagar, Haryana" },
    ],
    badge: "2-pack",
    rating: 4.5,
    reviewCount: 178,
    stockQuantity: 47,
    material: "95% fine cotton · 5% elastane · soft-touch waistband",
    care: "Machine wash cold with like colours. Do not bleach.",
  },
];

export const seedReviewsBySlug: Record<string, ProductReview[]> = {
  "bravura-oxford-oxblood": [
    {
      id: "rev-1",
      reviewerName: "Arjun Mehta",
      reviewerCity: "Gurugram",
      rating: 5,
      title: "Superb full-grain finish and all-day comfort",
      comment: "Wore the Oxblood Oxfords through a full conference day with zero discomfort. Packaging and polish feel genuinely international.",
      verifiedPurchase: true,
      createdAt: "2026-11-12",
    },
    {
      id: "rev-2",
      reviewerName: "Rohan Kapoor",
      reviewerCity: "Chandigarh",
      rating: 5,
      title: "True UK sizing & rich colour",
      comment: "Arrived from Yamuna Nagar in 3 days. Clean welted silhouette that elevates both navy suits and charcoal trousers.",
      verifiedPurchase: true,
      createdAt: "2026-11-18",
    },
  ],
  "imperial-navy-blazer": [
    {
      id: "rev-3",
      reviewerName: "Kabir Sethi",
      reviewerCity: "New Delhi",
      rating: 5,
      title: "Sharp midnight drape",
      comment: "Softly structured shoulder sits effortlessly right off the rack. Pairs cleanly with the Regent Ivory shirt.",
      verifiedPurchase: true,
      createdAt: "2026-11-15",
    },
  ],
  "regent-ivory-shirt": [
    {
      id: "rev-4",
      reviewerName: "Vihaan Arora",
      reviewerCity: "Jaipur",
      rating: 5,
      title: "Crisp cotton sateen",
      comment: "Subtle sheen without feeling loud. Collar holds its structure under a blazer all evening.",
      verifiedPurchase: true,
      createdAt: "2026-11-16",
    },
  ],
  "signore-charcoal-vest": [
    {
      id: "rev-5",
      reviewerName: "Pranav Khanna",
      reviewerCity: "Ludhiana",
      rating: 5,
      title: "Refined tailored cut",
      comment: "The adjustable satin back gives a crisp waist fit whether worn under a jacket or solo.",
      verifiedPurchase: true,
      createdAt: "2026-11-19",
    },
  ],
  "nero-cotton-trunks-two-pack": [
    {
      id: "rev-6",
      reviewerName: "Ishaan Malhotra",
      reviewerCity: "Noida",
      rating: 4,
      title: "Breathable everyday comfort",
      comment: "Soft fabric and anti-roll waistband hold up well across washes.",
      verifiedPurchase: true,
      createdAt: "2026-11-20",
    },
  ],
};

export const galleryAngles = [
  { label: "Signature view", position: "50% 50%", scale: 1 },
  { label: "Craft detail", position: "30% 45%", scale: 1.22 },
  { label: "Profile", position: "70% 52%", scale: 1.16 },
  { label: "Material detail", position: "42% 70%", scale: 1.3 },
  { label: "Finishing", position: "62% 30%", scale: 1.26 },
];

export const dealerCoupons = Array.from({ length: 20 }, (_, index) => ({
  id: index + 1,
  code: `LBI-DEALER-${String(index + 1).padStart(2, "0")}`,
  dealer: "Unassigned",
  discount: 10,
  active: false,
}));

export function getProduct(slug: string) {
  return products.find((product) => product.slug === slug);
}

export function getRelatedProducts(slug: string, list: Product[] = products) {
  return list.filter((product) => product.slug !== slug).slice(0, 4);
}
