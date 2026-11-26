"use client";

import { useState } from "react";
import type { ProductReview } from "@/data/catalog";
import { submitProductReview } from "@/lib/storefront-api";

export function ProductReviews({
  slug,
  initialReviews,
  initialRating,
}: {
  slug: string;
  initialReviews: ProductReview[];
  initialRating: number;
}) {
  const [reviews, setReviews] = useState<ProductReview[]>(initialReviews);
  const [rating, setRating] = useState(5);
  const [name, setName] = useState("");
  const [city, setCity] = useState("");
  const [title, setTitle] = useState("");
  const [comment, setComment] = useState("");
  const [status, setStatus] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const avgRating = reviews.length
    ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
    : initialRating.toFixed(1);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setSubmitting(true);
    setStatus("");
    const result = await submitProductReview(slug, {
      reviewerName: name,
      reviewerCity: city,
      rating,
      title,
      comment,
    });
    if (result.ok && result.review) {
      setReviews((prev) => [result.review!, ...prev]);
      setName("");
      setCity("");
      setTitle("");
      setComment("");
      setRating(5);
    }
    setStatus(result.message);
    setSubmitting(false);
  }

  return (
    <section className="reviewsSection" id="reviews" aria-labelledby="reviews-heading">
      <div className="reviewsHeader">
        <div>
          <span className="eyebrow">Verified Impressions</span>
          <h2 id="reviews-heading">Customer Ratings &amp; Reviews</h2>
        </div>
        <div className="reviewsSummaryBadge">
          <strong>★ {avgRating}</strong>
          <span>Based on {reviews.length} review{reviews.length === 1 ? "" : "s"}</span>
        </div>
      </div>

      <div className="reviewsGrid">
        <div className="reviewsList">
          {reviews.length === 0 ? (
            <p className="reviewsEmpty">Be the first customer to review this Luca Brasi piece.</p>
          ) : (
            reviews.map((review) => (
              <article className="reviewCard" key={review.id}>
                <div className="reviewCardTop">
                  <span className="reviewStars">{"★".repeat(review.rating)}{"☆".repeat(5 - review.rating)}</span>
                  {review.verifiedPurchase && <span className="verifiedBadge">Verified Buyer</span>}
                </div>
                {review.title && <h3>{review.title}</h3>}
                <p>{review.comment}</p>
                <div className="reviewMeta">
                  <strong>{review.reviewerName}</strong>
                  {review.reviewerCity && <span> · {review.reviewerCity}</span>}
                  <span> · {review.createdAt.slice(0, 10)}</span>
                </div>
              </article>
            ))
          )}
        </div>

        <form className="reviewForm" onSubmit={(e) => { void handleSubmit(e); }}>
          <h3>Write a Review</h3>
          <div className="ratingPicker" role="radiogroup" aria-label="Select rating">
            {[5, 4, 3, 2, 1].map((star) => (
              <button
                type="button"
                key={star}
                className={rating === star ? "active" : ""}
                onClick={() => setRating(star)}
              >
                ★ {star}
              </button>
            ))}
          </div>
          <label>
            Your name
            <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Siddharth Nair" />
          </label>
          <label>
            City
            <input value={city} onChange={(e) => setCity(e.target.value)} placeholder="e.g. Delhi / Chandigarh" />
          </label>
          <label>
            Review headline
            <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Fit, finish, or comfort summary" />
          </label>
          <label>
            Your review
            <textarea required rows={3} value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Share your experience with the leather, stitching, or sizing..." />
          </label>
          <button type="submit" className="primaryButton" disabled={submitting}>
            {submitting ? "Submitting..." : "Publish Review"}
          </button>
          {status && <p className="inlineNotice" role="status">{status}</p>}
        </form>
      </div>
    </section>
  );
}
