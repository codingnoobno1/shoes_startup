import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductDetail } from "@/components/product-detail";
import { products } from "@/data/catalog";
import { discountPercent, inr } from "@/lib/money";
import { fetchProductDetail } from "@/lib/storefront-api";
import { fetchListingDetail, ListingNotFoundError } from "@/lib/store-catalog";

type ProductPageProps = { params: Promise<{ slug: string }>; searchParams: Promise<{ listing?: string }> };

export const dynamicParams = true;
export const revalidate = 60;

export function generateStaticParams() {
  return products.map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({ params, searchParams }: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const { listing } = await searchParams;
  const { product } = listing && /^[1-9][0-9]*$/.test(listing) ? await fetchListingDetail(Number(listing)).catch(error => { if (error instanceof ListingNotFoundError) return { product: null }; throw error; }) : await fetchProductDetail(slug);
  if (!product || product.slug !== slug) return {};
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

export default async function ProductPage({ params, searchParams }: ProductPageProps) {
  const { slug } = await params;
  const { listing } = await searchParams;
  if (listing) {
    if (!/^[1-9][0-9]*$/.test(listing)) notFound();
    const selected = await fetchListingDetail(Number(listing)).catch(error => { if (error instanceof ListingNotFoundError) notFound(); throw error; });
    if (selected.product.slug !== slug) notFound();
    return <ProductDetail product={selected.product} initialReviews={selected.reviews} initialRelated={selected.related} />;
  }
  const { product, reviews, related } = await fetchProductDetail(slug);
  if (!product) notFound();
  return (
    <ProductDetail
      product={product}
      initialReviews={reviews}
      initialRelated={related}
    />
  );
}
