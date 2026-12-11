import React from 'react';
import { Bookmark, CheckCircle2, Heart, Users } from 'lucide-react';
import { GoodFindItem } from '../types';
import { getPoolCurrentUnitPrice, getPoolTotalQty, isPoolReached } from '../data/initialItems';
import { ProductMedia } from './ProductMedia';

interface ProductCardProps {
  item: GoodFindItem;
  isSaved: boolean;
  isLiked: boolean;
  onToggleSave: (id: string) => void;
  onToggleLike: (id: string) => void;
  onSelectItem: (item: GoodFindItem) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  item,
  isSaved,
  isLiked,
  onToggleSave,
  onToggleLike,
  onSelectItem,
}) => {
  const pool = item.groupBuy;
  const totalQty = pool ? getPoolTotalQty(pool, item.totalPoolQty) : 0;
  const reached = pool ? isPoolReached(pool, item.totalPoolQty) : false;
  const currentPrice = pool
    ? getPoolCurrentUnitPrice(pool, item.groupPrice, item.totalPoolQty)
    : item.regularPrice;
  const progressPercent = pool ? Math.min(100, Math.round((totalQty / pool.targetQty) * 100)) : 0;
  const remaining = pool ? Math.max(0, pool.targetQty - totalQty) : 0;
  const displayLikes = item.likesCount;

  return (
    <article className="group flex flex-col bg-white border border-[#E6DACA] rounded-xl overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md hover:shadow-[#382B22]/5">
      {/* 4:3 Image Frame */}
      <button
        type="button"
        onClick={() => onSelectItem(item)}
        className="relative aspect-[4/3] w-full bg-[#F4EDE2] overflow-hidden text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A25228]"
        aria-label={`查看 ${item.title} 詳情`}
      >
        <ProductMedia
          imageUrl={item.imageUrl}
          svgPreset={item.svgPreset}
          alt={item.title}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
        />
      </button>

      {/* Card Body */}
      <div className="flex flex-col flex-1 p-5">
        {/* Quiet unboxed metadata line (Zero-pill discipline) */}
        <div className="flex items-center justify-between gap-2 text-xs text-[#756254] mb-2">
          <div className="flex items-center gap-1.5 truncate">
            <span className="font-medium text-[#8C4520]">{item.category}</span>
            <span aria-hidden="true">·</span>
            <span className="truncate">{item.brand}</span>
            <span aria-hidden="true">·</span>
            <span className="truncate">推薦 {item.recommender}</span>
          </div>
          <button
            type="button"
            onClick={() => onToggleSave(item.id)}
            aria-label={isSaved ? '取消收藏好物' : '收藏好物'}
            className={`p-1.5 rounded-md transition-colors cursor-pointer shrink-0 ${
              isSaved
                ? 'text-[#A25228] bg-[#F4EDE2]'
                : 'text-[#8D7B6D] hover:text-[#382B22] hover:bg-[#F4EDE2]'
            }`}
          >
            <Bookmark className="w-4 h-4" fill={isSaved ? 'currentColor' : 'none'} />
          </button>
        </div>

        {/* Title */}
        <button
          type="button"
          onClick={() => onSelectItem(item)}
          className="text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-[#A25228]"
        >
          <h3 className="text-base font-semibold text-[#382B22] leading-snug line-clamp-1 group-hover:text-[#A25228] transition-colors">
            {item.title}
          </h3>
        </button>

        {/* Honest review snippet */}
        <p className="mt-1.5 text-sm text-[#655346] leading-relaxed line-clamp-2 min-h-[2.75rem]">
          {item.recommendReason}
        </p>

        {/* Pricing + Group-buy progress */}
        <div className="mt-4 pt-4 border-t border-[#EFE7DC] flex flex-col gap-3">
          <div className="flex items-baseline justify-between gap-2">
            <div className="flex items-baseline gap-2 tabular-nums">
              <span className="text-lg font-semibold text-[#382B22]">
                NT$ {pool ? currentPrice : item.regularPrice}
              </span>
              {pool && currentPrice < item.regularPrice && (
                <span className="text-xs text-[#8D7B6D] line-through">
                  NT$ {item.regularPrice}
                </span>
              )}
            </div>
            <span className="text-xs text-[#756254] tabular-nums">
              {pool ? `團購省 NT$ ${item.regularPrice - item.groupPrice}` : '單品推薦 · 可開團'}
            </span>
          </div>

          {pool ? (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs tabular-nums">
                <span className="inline-flex items-center gap-1 font-medium text-[#382B22]">
                  {reached ? (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#4E6E58]" />
                      <span className="text-[#3F5C48]">已成團 · 可繼續加單</span>
                    </>
                  ) : (
                    <>
                      <Users className="w-3.5 h-3.5 text-[#A25228]" />
                      <span>差 {remaining} 份成團</span>
                    </>
                  )}
                </span>
                <span className="text-[#756254]">
                  {totalQty} / {pool.targetQty} 份
                </span>
              </div>
              <div className="w-full h-1.5 bg-[#EFE7DC] rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    reached ? 'bg-[#4E6E58]' : 'bg-[#B86839]'
                  }`}
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>
          ) : (
            <div className="text-xs text-[#756254] h-[26px] flex items-center">
              尚未有人開團，歡迎成為第一位主揪湊免運
            </div>
          )}

          {/* Action Row */}
          <div className="pt-1 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => onToggleLike(item.id)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-2 text-xs rounded-lg border transition-colors cursor-pointer tabular-nums ${
                isLiked
                  ? 'border-[#D9B89C] bg-[#FBF4EC] text-[#A25228] font-medium'
                  : 'border-[#E6DACA] bg-[#FBF8F3] text-[#756254] hover:text-[#382B22]'
              }`}
              aria-label={`推坑喜歡 ${displayLikes}`}
            >
              <Heart className="w-3.5 h-3.5" fill={isLiked ? 'currentColor' : 'none'} />
              <span>{displayLikes}</span>
            </button>

            <button
              type="button"
              onClick={() => onSelectItem(item)}
              className="flex-1 px-4 py-2 text-xs font-medium text-center text-white bg-[#A25228] hover:bg-[#8C4520] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {pool ? '查看詳情 · 我要湊單' : '查看心得 · 發起揪團'}
            </button>
          </div>
        </div>
      </div>
    </article>
  );
};
