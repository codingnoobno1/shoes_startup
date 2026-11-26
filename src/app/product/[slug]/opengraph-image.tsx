import { ImageResponse } from "next/og";
import { discountPercent, inr } from "@/lib/money";
import { fetchProductDetail } from "@/lib/storefront-api";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpenGraphImage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { product } = await fetchProductDetail(slug);
  const name = product?.name ?? "Luca Brasi International";
  const category = product?.category ?? "Signature Menswear";
  const price = product ? inr.format(product.price) : "";
  const mrp = product ? inr.format(product.mrp) : "";
  const off = product ? discountPercent(product.mrp, product.price) : 0;
  const offer = product?.offer ?? "Launch Offer";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "56px 68px",
          background: "linear-gradient(135deg, #040d1e 0%, #07162f 52%, #132c59 100%)",
          color: "#ffffff",
          border: "12px solid #c9a45d",
          fontFamily: "Georgia, serif",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "18px" }}>
            <div
              style={{
                width: "66px",
                height: "66px",
                borderRadius: "50%",
                border: "2px solid #c9a45d",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "28px",
                color: "#e0c887",
              }}
            >
              LB
            </div>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span style={{ fontSize: "24px", letterSpacing: "4px", textTransform: "uppercase" }}>
                Luca Brasi
              </span>
              <span style={{ fontSize: "14px", letterSpacing: "6px", color: "#c9a45d", textTransform: "uppercase" }}>
                International
              </span>
            </div>
          </div>
          <div
            style={{
              padding: "10px 22px",
              background: "#c9a45d",
              color: "#07162f",
              fontSize: "18px",
              fontWeight: 700,
              letterSpacing: "2px",
              textTransform: "uppercase",
              fontFamily: "sans-serif",
            }}
          >
            {offer}
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          <span style={{ fontSize: "20px", letterSpacing: "4px", color: "#e0c887", textTransform: "uppercase", fontFamily: "sans-serif" }}>
            {category}
          </span>
          <div style={{ fontSize: "62px", lineHeight: 1.08, fontWeight: 600 }}>
            {name}
          </div>
          {product && (
            <div style={{ display: "flex", alignItems: "baseline", gap: "22px", marginTop: "8px", fontFamily: "sans-serif" }}>
              <span style={{ fontSize: "48px", fontWeight: 700, color: "#e0c887" }}>{price}</span>
              <span style={{ fontSize: "28px", color: "#9eb0cb", textDecoration: "line-through" }}>{mrp}</span>
              <span
                style={{
                  padding: "6px 16px",
                  border: "1px solid #c9a45d",
                  color: "#ffffff",
                  fontSize: "22px",
                  fontWeight: 700,
                }}
              >
                {off}% OFF
              </span>
            </div>
          )}
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "1px solid rgba(201,164,93,0.35)",
            paddingTop: "20px",
            fontSize: "18px",
            color: "#c2cfe4",
            fontFamily: "sans-serif",
          }}
        >
          <span>Shop Direct · UPI QR, Google Pay &amp; Cards · Pan-India Delivery</span>
          <span style={{ color: "#e0c887" }}>Yamuna Nagar, Haryana</span>
        </div>
      </div>
    ),
    { ...size },
  );
}
