
export type ReviewProductType =
  | "premium"
  | "stars"
  | "regular_gift"
  | "collectible_gift"
  | "collectible_username"
  | "anonymous_number"
  | "sender"
  | "member_uploader"
  | "group_manager"
  | "music_player"
  | "other";

export interface ReviewCustomer {
  id: string;
  displayName: string;
  avatarUrl?: string;
  publicProfileRoute?: string;
}

export interface ReviewProduct {
  id: string;
  title: string;
  type: ReviewProductType;
  imageUrl?: string;
}

export interface CustomerReview {
  id: string;

  customer: ReviewCustomer;

  rating: 1 | 2 | 3 | 4 | 5;

  content: string;

  product: ReviewProduct;

  createdAt: string;

  isApproved: boolean;

  isPurchaseVerified: boolean;
}

export interface CustomerReviewsResponse {
  items: CustomerReview[];
  total: number;
  nextOffset?: string;
}

export interface CustomerReviewsProps {
  reviews?: CustomerReview[];
  loading?: boolean;
  error?: string | null;
  onCustomerClick?: (customer: ReviewCustomer) => void;
  onProductClick?: (product: ReviewProduct) => void;
}
