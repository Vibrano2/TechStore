import type { Review, ProductReviewsSummary } from '../types';
import { API_BASE, apiFetch} from './apiConfig';

export interface SubmitReviewPayload {
  author_name: string;
  author_email: string;
  rating: number;
  title: string;
  comment: string;
}

const EMPTY = (productId: string): ProductReviewsSummary => ({
  productId,
  averageRating: 0,
  totalReviews: 0,
  distribution: [5, 4, 3, 2, 1].map((stars) => ({ stars, count: 0, percentage: 0 })),
  reviews: [],
});

// Real reviews only (C7): failure or no reviews yields an honest
// empty summary, never invented reviews or ratings.
export async function fetchProductReviews(productId: string): Promise<ProductReviewsSummary> {
  try {
    const res = await apiFetch(`${API_BASE}/products/${encodeURIComponent(productId)}/reviews/`);
    if (!res.ok) return EMPTY(productId);
    const data = await res.json();
    if (!data || !Array.isArray(data.reviews)) return EMPTY(productId);
    return {
      productId,
      averageRating: Number(data.averageRating || 0),
      totalReviews: Number(data.totalReviews || 0),
      distribution: Array.isArray(data.distribution) ? data.distribution : EMPTY(productId).distribution,
      reviews: data.reviews as Review[],
    };
  } catch {
    return EMPTY(productId);
  }
}

export async function submitProductReview(
  productId: string,
  payload: SubmitReviewPayload
): Promise<{ success: boolean; review?: Review; error?: string }> {
  try {
    const res = await apiFetch(`${API_BASE}/products/${encodeURIComponent(productId)}/reviews/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => null);
    if (res.ok && data?.id) return { success: true, review: data as Review };
    const firstError =
      data && typeof data === 'object'
        ? Object.values(data).flat().find((v) => typeof v === 'string')
        : undefined;
    return { success: false, error: (firstError as string) || 'Bewertung konnte nicht übermittelt werden.' };
  } catch {
    return {
      success: false,
      error: 'Der Shop ist derzeit nicht erreichbar. Die Bewertung wurde nicht übermittelt.',
    };
  }
}

export async function voteReviewHelpful(reviewId: string): Promise<{ success: boolean; helpfulCount?: number }> {
  try {
    const res = await apiFetch(`${API_BASE}/reviews/${encodeURIComponent(reviewId)}/helpful/`, {
      method: 'POST',
    });
    if (!res.ok) return { success: false };
    const data = await res.json().catch(() => null);
    return { success: true, helpfulCount: data?.helpfulCount };
  } catch {
    return { success: false };
  }
}
