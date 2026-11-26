import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductDetail } from "@/components/product-detail";
import { getProduct, getRelatedProducts, products, seedReviewsBySlug } from "@/data/catalog";
import { discountPercent, inr } from "@/lib/money";

type ProductPageProps = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return products.map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) return {};
  const off = discountPercent(product.mrp, product.price);
  const shareTitle = `${product.name} — ${inr.format(product.price)} (${off}% Off)`;
  return {
    title: product.name,
    description: `${product.description} Now ${inr.format(product.price)} (MRP ${inr.format(product.mrp)} · ${product.offer}). Shop direct from Luca Brasi International.`,
    openGraph: {
      title: `${shareTitle} | Luca Brasi International`,
      description: product.description,
      type: "website",
      locale: "en_IN",
    },
    twitter: {
      card: "summary_large_image",
      title: `${shareTitle} | Luca Brasi International`,
      description: product.description,
    },
  };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) notFound();
  return (
    <ProductDetail
      product={product}
      initialReviews={seedReviewsBySlug[slug] ?? []}
      initialRelated={getRelatedProducts(slug)}
    />
  );
}
