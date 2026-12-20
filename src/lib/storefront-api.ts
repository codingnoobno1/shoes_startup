import {
  categories as seedCategories,
  categoryDefinitions,
  getProduct,
  getRelatedProducts,
  products as seedProducts,
  seedReviewsBySlug,
  type CategoryDefinition,
  type Product,
  type ProductReview,
} from "@/data/catalog";

/**
 * Public browser-facing API base URL.
 * Empty string ("") is valid in production behind Caddy reverse proxy (same-origin /api/v1/*).
 */
export const API_BASE_URL = (process.env.NEXT_PUBLIC_API_BASE_URL ?? "").replace(/\/+$/, "");

/**
 * Server-side internal API base URL inside Docker Compose (e.g. http://backend:8080).
 * Never exposed to the browser bundle.
 */
const INTERNAL_API_BASE_URL = (process.env.INTERNAL_API_BASE_URL ?? API_BASE_URL).replace(/\/+$/, "");

/**
 * When true (production runtime or NEXT_PUBLIC_STRICT_BACKEND=true), the storefront will NEVER
 * fabricate orders, reviews, enquiries, or fake coupon results when the Spring Boot backend is unreachable.
 */
export const IS_STRICT_BACKEND =
  process.env.NEXT_PUBLIC_STRICT_BACKEND === "true" ||
  (process.env.NODE_ENV === "production" && process.env.NEXT_PUBLIC_ALLOW_PREVIEW_FALLBACK !== "true");

export const SPRING_ADMIN_URL =
  process.env.NEXT_PUBLIC_ADMIN_URL ??
  (API_BASE_URL ? `${API_BASE_URL}/admin` : IS_STRICT_BACKEND ? "/admin" : "http://localhost:8080/admin");

export const WHATSAPP_NUMBER = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "919999999999").replace(/\D/g, "");

export type StoreConfig = {
  brandName: string;
  address: string;
  email: string;
  whatsappNumber: string;
  supportPhone: string;
  supportHours: string;
  activeThemeId: string;
  freeDeliveryThreshold: number;
  flatDeliveryFee: number;
  defaultOfferTitle: string;
  razorpayConfigured: boolean;
  instagramUrl: string;
  facebookUrl: string;
  linkedinUrl: string;
  ownerName: string;
  ownerTitle: string;
  ownerDescription: string;
  ownerPhotoUrl: string;
};

export const DEFAULT_STORE_CONFIG: StoreConfig = {
  brandName: "Luca Brasi International",
  address: "218, Luxmi Garden, Yamuna Nagar, Haryana – 135002, India",
  email: "lucabrasiinternational@gmail.com",
  whatsappNumber: "918168109080",
  supportPhone: "+91 81681 09080",
  supportHours: "Mon – Sat · 10:00 AM to 7:00 PM IST",
  activeThemeId: "royal-blue-prestige",
  freeDeliveryThreshold: 2999,
  flatDeliveryFee: 149,
  defaultOfferTitle: "Launch Offer",
  razorpayConfigured: false,
  instagramUrl: "https://www.instagram.com/lucabrasiinternational/",
  facebookUrl: "https://www.facebook.com/lucabrasiinternational/",
  linkedinUrl: "https://www.linkedin.com/company/luca-brasi-international/",
  ownerName: "Tarun Sharma",
  ownerTitle: "Founder",
  ownerDescription:
    "Tarun Sharma brings more than 15 years of experience in corporate affairs and public relations, including work with Reliance Industries as a Consultant – Corporate Affairs. He is focused on building a professionally positioned footwear and apparel brand grounded in credibility, thoughtful growth and long-term business relationships.",
  ownerPhotoUrl: "",
};

export async function fetchStoreConfig(): Promise<StoreConfig> {
  if (!shouldUseBackend()) {
    return DEFAULT_STORE_CONFIG;
  }
  try {
    const res = await fetch(`${getApiOrigin()}/api/v1/store/config`, { cache: "no-store" });
    if (!res.ok) return DEFAULT_STORE_CONFIG;
    const raw = (await res.json()) as Partial<StoreConfig>;
    return {
      ...DEFAULT_STORE_CONFIG,
      ...raw,
      whatsappNumber: (raw.whatsappNumber ?? DEFAULT_STORE_CONFIG.whatsappNumber).replace(/\D/g, "") || WHATSAPP_NUMBER,
      instagramUrl: raw.instagramUrl ?? "",
      facebookUrl: raw.facebookUrl ?? "",
      linkedinUrl: raw.linkedinUrl ?? "",
      ownerName: raw.ownerName ?? DEFAULT_STORE_CONFIG.ownerName,
      ownerTitle: raw.ownerTitle ?? DEFAULT_STORE_CONFIG.ownerTitle,
      ownerDescription: raw.ownerDescription ?? DEFAULT_STORE_CONFIG.ownerDescription,
      ownerPhotoUrl: raw.ownerPhotoUrl ?? "",
    };
  } catch {
    return DEFAULT_STORE_CONFIG;
  }
}

export function getApiOrigin(): string {
  if (typeof window === "undefined") {
    return INTERNAL_API_BASE_URL;
  }
  return API_BASE_URL;
}

export function shouldUseBackend(): boolean {
  if (typeof window === "undefined") {
    return Boolean(INTERNAL_API_BASE_URL);
  }
  return Boolean(API_BASE_URL) || IS_STRICT_BACKEND;
}

export function resolveMediaUrl(url: string | null | undefined): string {
  if (!url) return "/products/oxford-shoes.jpg";
  if (url.startsWith("http://") || url.startsWith("https://")) return url;
  if (url.startsWith("/media/") && API_BASE_URL) {
    return `${API_BASE_URL}${url}`;
  }
  return url;
}

type BackendProduct = {
  variants?: Product["variants"];
  inventoryStatus?: string;
  demo?: boolean;
  id: number | string;
  skuCode?: string;
  slug: string;
  name: string;
  category: string;
  categorySlug?: string;
  description: string;
  mrp: number;
  price: number;
  offer: string;
  badge?: string;
  image: string;
  gallery?: string[];
  videoUrl?: string | null;
  sizes?: string[];
  colours?: { name: string; hex: string }[];
  specifications?: { label: string; value: string }[];
  material?: string;
  care?: string;
  stockQuantity?: number;
  rating?: number;
  reviewCount?: number;
};

export function mapProduct(raw: BackendProduct): Product {
  const primary = resolveMediaUrl(raw.image);
  const gallery = (raw.gallery && raw.gallery.length ? raw.gallery : Array(5).fill(raw.image)).map(resolveMediaUrl);
  return {
    id: raw.skuCode ?? String(raw.id),
    slug: raw.slug,
    variants: raw.variants ?? [],
    inventoryStatus: raw.inventoryStatus ?? "UNASSIGNED",
    demo: raw.demo ?? false,
    name: raw.name,
    category: raw.category,
    categorySlug: raw.categorySlug,
    description: raw.description,
    mrp: raw.mrp,
    price: raw.price,
    offer: raw.offer || "Launch Offer",
    image: primary,
    gallery,
    videoUrl: raw.videoUrl ? resolveMediaUrl(raw.videoUrl) : null,
    sizes: raw.sizes ?? [],
    colours: raw.colours ?? [],
    specifications: raw.specifications ?? [],
    badge: raw.badge || "Featured",
    rating: raw.rating ?? 4.7,
    reviewCount: raw.reviewCount ?? 0,
    stockQuantity: raw.stockQuantity ?? 0,
    material: raw.material ?? "",
    care: raw.care ?? "",
  };
}

export async function checkBackendHealth(): Promise<boolean> {
  if (!shouldUseBackend()) return false;
  try {
    const res = await fetch(`${getApiOrigin()}/api/v1/health`, { cache: "no-store" });
    return res.ok;
  } catch {
    return false;
  }
}

export async function fetchStorefrontCatalogState(): Promise<{
  products: Product[];
  categories: CategoryDefinition[];
  live: boolean;
  serviceUnavailable: boolean;
}> {
  if (!shouldUseBackend()) {
    return { products: seedProducts, categories: categoryDefinitions, live: false, serviceUnavailable: false };
  }
  const origin = getApiOrigin();
  try {
    const [prodRes, catRes] = await Promise.all([
      fetch(`${origin}/api/v1/products`, { cache: "no-store" }),
      fetch(`${origin}/api/v1/categories?includeInactive=true`, { cache: "no-store" }),
    ]);
    if (!prodRes.ok || !catRes.ok) {
      if (IS_STRICT_BACKEND) {
        return { products: [], categories: [], live: false, serviceUnavailable: true };
      }
      return { products: seedProducts, categories: categoryDefinitions, live: false, serviceUnavailable: false };
    }
    const prods = (await prodRes.json()) as BackendProduct[];
    const cats = (await catRes.json()) as CategoryDefinition[];
    return {
      products: Array.isArray(prods) ? prods.map(mapProduct) : [],
      categories: Array.isArray(cats) ? cats : [],
      live: true,
      serviceUnavailable: false,
    };
  } catch {
    if (IS_STRICT_BACKEND) {
      return { products: [], categories: [], live: false, serviceUnavailable: true };
    }
    return { products: seedProducts, categories: categoryDefinitions, live: false, serviceUnavailable: false };
  }
}

export async function fetchStorefrontProducts(): Promise<Product[]> {
  const state = await fetchStorefrontCatalogState();
  return state.products;
}

export async function fetchStorefrontCategories(): Promise<CategoryDefinition[]> {
  if (!shouldUseBackend()) return categoryDefinitions.filter(category => category.active);
  const response = await fetch(`${getApiOrigin()}/api/v1/categories`, { cache: "no-store" });
  if (!response.ok) throw new Error("Product types could not be loaded.");
  return response.json();
}

export async function fetchProductDetail(slug: string): Promise<{
  product: Product | null;
  reviews: ProductReview[];
  related: Product[];
  serviceUnavailable?: boolean;
}> {
  if (shouldUseBackend()) {
    try {
      const res = await fetch(`${getApiOrigin()}/api/v1/products/${encodeURIComponent(slug)}`, { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as {
          product: BackendProduct;
          reviews: ProductReview[];
          relatedProducts: BackendProduct[];
        };
        return {
          product: mapProduct(data.product),
          reviews: data.reviews ?? [],
          related: (data.relatedProducts ?? []).map(mapProduct),
          serviceUnavailable: false,
        };
      }
      if (res.status === 404) {
        return { product: null, reviews: [], related: [], serviceUnavailable: false };
      }
      if (IS_STRICT_BACKEND) {
        return { product: null, reviews: [], related: [], serviceUnavailable: true };
      }
    } catch {
      if (IS_STRICT_BACKEND) {
        return { product: null, reviews: [], related: [], serviceUnavailable: true };
      }
    }
  }
  const fallback = getProduct(slug) ?? null;
  return {
    product: fallback,
    reviews: seedReviewsBySlug[slug] ?? [],
    related: getRelatedProducts(slug),
    serviceUnavailable: false,
  };
}

export type CouponValidationResponse = {
  valid: boolean;
  code: string;
  dealerName: string;
  discountPercent: number;
  discountAmountRupees: number;
  message: string;
};

export async function validateDealerCoupon(
  code: string,
  subtotalRupees: number,
): Promise<CouponValidationResponse> {
  const clean = code.trim().toUpperCase();
  if (!clean) {
    return { valid: false, code: "", dealerName: "", discountPercent: 0, discountAmountRupees: 0, message: "Enter a dealer coupon code." };
  }
  if (shouldUseBackend()) {
    try {
      const res = await fetch(`${getApiOrigin()}/api/v1/coupons/validate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: clean, subtotalRupees }),
      });
      if (res.ok) {
        return (await res.json()) as CouponValidationResponse;
      }
      return {
        valid: false,
        code: clean,
        dealerName: "",
        discountPercent: 0,
        discountAmountRupees: 0,
        message: "Dealer coupon could not be verified right now. Please try again shortly.",
      };
    } catch {
      return {
        valid: false,
        code: clean,
        dealerName: "",
        discountPercent: 0,
        discountAmountRupees: 0,
        message: "Coupon validation service is temporarily unavailable. Please try again in a moment.",
      };
    }
  }
  return {
    valid: false,
    code: clean,
    dealerName: "",
    discountPercent: 0,
    discountAmountRupees: 0,
    message: "Connect the Spring Boot backend (NEXT_PUBLIC_API_BASE_URL) to validate live dealer coupons.",
  };
}

export type SubmitEnquiryPayload = {
  enquiryType: string;
  name: string;
  email: string;
  phone: string;
  company?: string;
  location?: string;
  interest?: string;
  investmentTier?: string;
  message: string;
};

export async function submitEnquiry(payload: SubmitEnquiryPayload): Promise<{ ok: boolean; message: string }> {
  if (shouldUseBackend()) {
    try {
      const res = await fetch(`${getApiOrigin()}/api/v1/enquiries`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { message?: string; error?: string };
      if (res.ok) {
        return { ok: true, message: data.message ?? "Your enquiry has been received by Luca Brasi International." };
      }
      return { ok: false, message: data.error ?? "Unable to submit enquiry. Please check all required fields." };
    } catch {
      if (IS_STRICT_BACKEND) {
        return {
          ok: false,
          message: "Enquiry service is temporarily unreachable. Please try again shortly or reach us on WhatsApp.",
        };
      }
    }
  }
  if (IS_STRICT_BACKEND) {
    return { ok: false, message: "Storefront backend service is currently unavailable." };
  }
  return {
    ok: true,
    message: "Enquiry captured for local preview. Connect the Spring Boot backend to persist enquiries in PostgreSQL.",
  };
}

export async function submitProductReview(
  slug: string,
  payload: { reviewerName: string; reviewerCity?: string; rating: number; title?: string; comment: string },
): Promise<{ ok: boolean; review?: ProductReview; message: string }> {
  if (shouldUseBackend()) {
    try {
      const res = await fetch(`${getApiOrigin()}/api/v1/products/${encodeURIComponent(slug)}/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as ProductReview & { error?: string };
      if (res.ok) {
        return { ok: true, review: data, message: "Thank you for reviewing this piece." };
      }
      return { ok: false, message: data.error ?? "Unable to submit review." };
    } catch {
      if (IS_STRICT_BACKEND) {
        return { ok: false, message: "Review service is temporarily unavailable. Please try again shortly." };
      }
    }
  }
  if (IS_STRICT_BACKEND) {
    return { ok: false, message: "Review service is currently unavailable." };
  }
  return {
    ok: true,
    review: {
      id: `local-${Date.now()}`,
      reviewerName: payload.reviewerName,
      reviewerCity: payload.reviewerCity,
      rating: payload.rating,
      title: payload.title,
      comment: payload.comment,
      verifiedPurchase: false,
      createdAt: new Date().toISOString().slice(0, 10),
    },
    message: "Review added in local preview. Connect the Spring Boot backend to save permanently.",
  };
}

export type OrderTrackingResult = {
  orderCode: string;
  customerName: string;
  city: string;
  pincode: string;
  paymentStatus: string;
  fulfillmentStatus: string;
  totalRupees: number;
  courierName?: string | null;
  trackingNumber?: string | null;
  trackingUrl?: string | null;
  createdAt: string;
  milestones: { number: string; title: string; detail: string; completed: boolean }[];
};

export async function trackStoreOrder(
  orderCode: string,
  contact: string,
): Promise<{ ok: boolean; data?: OrderTrackingResult; error?: string }> {
  if (!shouldUseBackend()) {
    return {
      ok: false,
      error: "Connect the Spring Boot backend (NEXT_PUBLIC_API_BASE_URL) for live PostgreSQL order tracking, or contact lucabrasiinternational@gmail.com with your order ID.",
    };
  }
  try {
    const qs = new URLSearchParams({ orderCode: orderCode.trim(), contact: contact.trim() });
    const res = await fetch(`${getApiOrigin()}/api/v1/orders/track?${qs.toString()}`, { cache: "no-store" });
    const json = (await res.json()) as OrderTrackingResult & { error?: string };
    if (!res.ok) return { ok: false, error: json.error ?? "Order not found." };
    return { ok: true, data: json };
  } catch {
    return { ok: false, error: "Could not reach the Luca Brasi order service right now. Please try again shortly." };
  }
}

export { seedCategories };
