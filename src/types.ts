export type ProductCategory = '美妝保養' | '生活小物' | '療癒零食' | '居家香氛';

export type SvgPreset = 'serum' | 'lip' | 'mug' | 'diffuser' | 'cookie' | 'tote';

export interface GroupBuyParticipant {
  id: string;
  userId?: string;
  nickname: string;
  quantity: number;
  variant: string;
  deliveryMethod: string;
  note?: string;
  joinedAt: string;
  isCurrentUser?: boolean;
}

export interface GroupBuyTier {
  minQty: number;
  unitPrice: number;
  label: string;
}

export interface GroupBuyPool {
  id: string;
  hostName: string;
  hostId?: string;
  targetQty: number;
  maxQty: number;
  deadline: string;
  pickupInfo: string;
  shippingFreeThreshold: string;
  tiers: GroupBuyTier[];
  participants: GroupBuyParticipant[];
  isHostCurrentUser?: boolean;
}

export interface GoodFindItem {
  id: string;
  title: string;
  brand: string;
  category: ProductCategory;
  regularPrice: number;
  groupPrice: number;
  imageUrl?: string;
  svgPreset?: SvgPreset;
  recommendReason: string;
  detailedReview: string;
  rating: number;
  recommender: string;
  authorId?: string;
  recommendedAt: string;
  likesCount: number;
  variants: string[];
  totalPoolQty?: number;
  participantsCount?: number;
  groupBuy: GroupBuyPool | null;
}

export type SortOption = 'popular' | 'almost-reached' | 'newest' | 'price-asc';
