"use client";

import { useState } from "react";
import type { Product } from "@/data/catalog";
import { inr } from "@/lib/money";

export function ShareYourStyle({
  primaryProduct,
  companionProducts,
}: {
  primaryProduct: Product;
  companionProducts: Product[];
}) {
  const [selectedSlugs, setSelectedSlugs] = useState<string[]>([
    primaryProduct.slug,
    ...(companionProducts[0] ? [companionProducts[0].slug] : []),
  ]);
  const [copied, setCopied] = useState(false);

  const allChoices = [primaryProduct, ...companionProducts.slice(0, 3)];
  const selectedItems = allChoices.filter((item) => selectedSlugs.includes(item.slug));
  const lookTotal = selectedItems.reduce((sum, item) => sum + item.price, 0);

  function toggleItem(slug: string) {
    if (slug === primaryProduct.slug) return;
    setSelectedSlugs((current) =>
      current.includes(slug) ? current.filter((item) => item !== slug) : [...current, slug],
    );
  }

  function buildShareText() {
    const lines = selectedItems.map((item) => `• ${item.name} (${inr.format(item.price)})`).join("\n");
    const url = typeof window !== "undefined" ? window.location.href : "";
    return `Share Your Style — Luca Brasi International\nMy curated look:\n${lines}\nComplete Look Total: ${inr.format(lookTotal)}\nShop now: ${url}`;
  }

  function shareLookWhatsApp() {
    window.open(`https://wa.me/?text=${encodeURIComponent(buildShareText())}`, "_blank", "noopener,noreferrer");
  }

  async function copyLook() {
    try {
      await navigator.clipboard.writeText(buildShareText());
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    } catch {
      setCopied(false);
    }
  }

  return (
    <section className="styleShareSection" aria-labelledby="share-style-heading">
      <div className="styleShareHead">
        <div>
          <span className="eyebrow">Share Your Style — Luca Brasi</span>
          <h2 id="share-style-heading">Curate &amp; Share Your Signature Look</h2>
          <p>Pair this piece with complementary Luca Brasi tailoring and share your complete ensemble with friends or your stylist.</p>
        </div>
        <div className="styleShareTotal">
          <span>Look Total ({selectedItems.length} pieces)</span>
          <strong>{inr.format(lookTotal)}</strong>
        </div>
      </div>

      <div className="styleChoiceGrid">
        {allChoices.map((item) => {
          const checked = selectedSlugs.includes(item.slug);
          return (
            <button
              type="button"
              key={item.slug}
              className={`styleChoiceCard ${checked ? "selected" : ""}`}
              onClick={() => toggleItem(item.slug)}
            >
              <span>{checked ? "✓ Selected" : "+ Pair with look"}</span>
              <strong>{item.name}</strong>
              <small>{item.category} · {inr.format(item.price)}</small>
            </button>
          );
        })}
      </div>

      <div className="styleShareActions">
        <button type="button" className="primaryButton" onClick={shareLookWhatsApp}>
          Share Look on WhatsApp
        </button>
        <button type="button" className="secondaryOutlineBtn" onClick={() => { void copyLook(); }}>
          {copied ? "✓ Style Card Copied" : "Copy Style Summary"}
        </button>
      </div>
    </section>
  );
}
