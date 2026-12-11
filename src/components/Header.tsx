import React from 'react';

interface HeaderProps {
  joinedCount: number;
  savedCount: number;
  onOpenMyList: () => void;
  onOpenShare: (openAsGroupBuy: boolean) => void;
}

export const Header: React.FC<HeaderProps> = ({
  joinedCount,
  savedCount,
  onOpenMyList,
  onOpenShare,
}) => {
  const listBadgeCount = joinedCount + savedCount;

  return (
    <header className="sticky top-0 z-30 bg-[#FBF8F3]/95 backdrop-blur-sm border-b border-[#E6DACA]">
      <div className="max-w-[1200px] mx-auto px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-element brand wordmark */}
        <a
          href="#top"
          className="font-display text-2xl font-semibold tracking-tight text-[#382B22] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#A25228]"
        >
          杏日選物
        </a>

        {/* Zone 2: Clean single-line navigation links */}
        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#6B574A]" aria-label="主導覽列">
          <a
            href="#catalog"
            className="hover:text-[#382B22] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            精選好物
          </a>
          <a
            href="#group-buys"
            className="hover:text-[#382B22] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            揪團湊單
          </a>
          <button
            type="button"
            onClick={() => onOpenShare(false)}
            className="hover:text-[#382B22] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            分享推薦
          </button>
          <button
            type="button"
            onClick={onOpenMyList}
            className="hover:text-[#382B22] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums"
          >
            {listBadgeCount > 0 ? `我的清單 (${listBadgeCount})` : '我的清單'}
          </button>
        </nav>

        {/* Zone 3: Single primary action button */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={() => onOpenShare(true)}
            className="px-4 py-2 text-sm font-medium text-white bg-[#A25228] hover:bg-[#8C4520] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A25228]"
          >
            發起揪團
          </button>
        </div>
      </div>
    </header>
  );
};
