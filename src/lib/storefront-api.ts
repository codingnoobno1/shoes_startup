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

export const API_BASE_URL = (process.env.NEXT_PUBLIC_API_BASE_URL ?? "").replace(/\/+$/, "");
export const SPRING_ADMIN_URL =
  process.env.NEXT_PUBLIC_ADMIN_URL ??
  (API_BASE_URL ? `${API_BASE_URL}/admin` : "http://localhost:8080/admin");
export const WHATSAPP_NUMBER = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "919999999999").replace(/\D/g, "");

export function resolveMediaUrl(url: string | null | undefined): string {
  if (!url) return "/products/oxford-shoes.jpg";
  if (url.startsWith("http://") || url.startsWith("https://")) return url;
  if (url.startsWith("/media/") && API_BASE_URL) {
    return `${API_BASE_URL}${url}`;
  }
  return url;
}

type BackendProduct = {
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

function mapProduct(raw: BackendProduct): Product {
  const primary = resolveMediaUrl(raw.image);
  const gallery = (raw.gallery && raw.gallery.length ? raw.gallery : Array(5).fill(raw.image)).map(resolveMediaUrl);
  return {
    id: raw.skuCode ?? String(raw.id),
    slug: raw.slug,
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
    sizes: raw.sizes?.length ? raw.sizes : ["M", "L", "XL"],
    colours: raw.colours?.length ? raw.colours : [{ name: "Midnight", hex: "#07162F" }],
    specifications: raw.specifications ?? [],
    badge: raw.badge || "Featured",
    rating: raw.rating ?? 4.7,
    reviewCount: raw.reviewCount ?? 0,
    stockQuantity: raw.stockQuantity ?? 25,
    material: raw.material ?? "",
    care: raw.care ?? "",
  };
}

export async function fetchStorefrontProducts(): Promise<Product[]> {
  if (!API_BASE_URL) return seedProducts;
  try {
    const res = await fetch(`${API_BASE_URL}/api/v1/products`, { cache: "no-store" });
    if (!res.ok) return seedProducts;
    const data = (await res.json()) as BackendProduct[];
    return Array.isArray(data) && data.length ? data.map(mapProduct) : seedProducts;
  } catch {
    return seedProducts;
  }
}

export async function fetchStorefrontCategories(): Promise<CategoryDefinition[]> {
  if (!API_BASE_URL) return categoryDefinitions;
  try {
    const res = await fetch(`${API_BASE_URL}/api/v1/categories?includeInactive=true`, { cache: "no-store" });
    if (!res.ok) return categoryDefinitions;
    const data = (await res.json()) as CategoryDefinition[];
    return Array.isArray(data) && data.length ? data : categoryDefinitions;
  } catch {
    return categoryDefinitions;
  }
}

export async function fetchProductDetail(slug: string): Promise<{
  product: Product | null;
  reviews: ProductReview[];
  related: Product[];
}> {
  if (API_BASE_URL) {
    try {
      const res = await fetch(`${API_BASE_URL}/api/v1/products/${encodeURIComponent(slug)}`, { cache: "no-store" });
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
        };
      }
    } catch {
      // Fallback to local seed catalog
    }
  }
  const fallback = getProduct(slug) ?? null;
  return {
    product: fallback,
    reviews: seedReviewsBySlug[slug] ?? [],
    related: getRelatedProducts(slug),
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
  if (API_BASE_URL) {
    try {
      const res = await fetch(`${API_BASE_URL}/api/v1/coupons/validate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: clean, subtotalRupees }),
      });
      if (res.ok) {
        return (await res.json()) as CouponValidationResponse;
      }
    } catch {
      // Fallback message below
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
  if (API_BASE_URL) {
    try {
      const res = await fetch(`${API_BASE_URL}/api/v1/enquiries`, {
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
      // Fall through to graceful offline acknowledgement
    }
  }
  return {
    ok: true,
    message: "Enquiry captured for preview. Connect Spring Boot backend (NEXT_PUBLIC_API_BASE_URL) to persist enquiries to PostgreSQL and view them in the Spring Admin console.",
  };
}

export async function submitProductReview(
  slug: string,
  payload: { reviewerName: string; reviewerCity?: string; rating: number; title?: string; comment: string },
): Promise<{ ok: boolean; review?: ProductReview; message: string }> {
  if (API_BASE_URL) {
    try {
      const res = await fetch(`${API_BASE_URL}/api/v1/products/${encodeURIComponent(slug)}/reviews`, {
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
      // Local preview fallback
    }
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
    message: "Review added in storefront preview. Connect the Spring Boot backend to save permanently.",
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
  if (!API_BASE_URL) {
    return {
      ok: false,
      error: "Connect the Spring Boot backend (NEXT_PUBLIC_API_BASE_URL) for live PostgreSQL order tracking, or contact lucabrasiinternational@gmail.com with your order ID.",
    };
  }
  try {
    const qs = new URLSearchParams({ orderCode: orderCode.trim(), contact: contact.trim() });
    const res = await fetch(`${API_BASE_URL}/api/v1/orders/track?${qs.toString()}`, { cache: "no-store" });
    const json = (await res.json()) as OrderTrackingResult & { error?: string };
    if (!res.ok) return { ok: false, error: json.error ?? "Order not found." };
    return { ok: true, data: json };
  } catch {
    return { ok: false, error: "Could not reach the Luca Brasi order service right now. Please try again shortly." };
  }
}

export { seedCategories };
