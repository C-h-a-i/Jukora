/** Fixed review tags (must match the list in 0020_reviews.sql). */
export const REVIEW_TAGS = ["clear_explanations", "patient", "improved_marks", "regular_tests", "good_communication", "punctual", "exam_ready"] as const;

export interface PublicReview {
  id: string;
  rating: number;
  tags: string[];
  body: string;
  created_at: string;
  tutor_reply: string | null;
}

/** From get_public_reviews(): reviews are only listed once there are at least 2. */
export interface PublicReviews {
  count: number;
  invited: number;
  average: number | null;
  tag_counts: Record<string, number> | null;
  reviews: PublicReview[];
}

/** Mirror of review_needs_hold() in SQL, so the parent is warned before posting. */
export function reviewHoldReason(body: string): "phone" | "link" | null {
  if (/\d[\d\s().-]{6,}\d/.test(body) && body.replace(/\D/g, "").length >= 8) return "phone";
  if (/(https?:\/\/|www\.|[a-z0-9-]+\.(com|in|net|org|co|io|me|info|xyz)\b|wa\.me|t\.me|@[a-z0-9_]{3,})/i.test(body)) return "link";
  return null;
}
