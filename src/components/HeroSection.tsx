import React from 'react';
import { ArrowRight } from 'lucide-react';
import { ProductMedia } from './ProductMedia';

interface HeroSectionProps {
  activePoolCount: number;
  totalParticipantsQty: number;
  totalItemsCount: number;
  onExploreCatalog: () => void;
  onOpenShare: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  activePoolCount,
  totalParticipantsQty,
  totalItemsCount,
  onExploreCatalog,
  onOpenShare,
}) => {
  return (
    <section id="top" className="border-b border-[#E6DACA] bg-[#FBF8F3]">
      <div className="max-w-[1200px] mx-auto px-6 py-10 lg:py-14">
        {/* 2-Column Balanced Editorial Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center py-2">
            <p className="text-xs tracking-widest text-[#756254] mb-4">
              APRICOT COLLECTIVE · 美妝保養 · 生活小物 · 療癒零食
            </p>
            <h1 className="font-display text-[clamp(2.25rem,4vw,3.5rem)] leading-[1.15] font-semibold text-[#382B22] text-balance mb-5">
              把真心喜歡的日常好物，和大家一起湊單帶回家
            </h1>
            <p className="text-[15px] leading-relaxed text-[#655346] max-w-xl mb-8">
              這裡收集真實使用後願意回購的生活選品，從換季修護精華、奶霜霧面唇膏、手捏燕麥陶杯到京都焙茶夾心酥。不必自己硬湊免運門檻，隨時發起或加入溫柔的同好小團。
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onExploreCatalog}
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-medium text-white bg-[#A25228] hover:bg-[#8C4520] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>瀏覽精選好物</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={onOpenShare}
                className="inline-flex items-center px-5 py-3 text-sm font-medium text-[#382B22] bg-[#F4EDE2] hover:bg-[#EAE0D0] border border-[#E0D2C0] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                分享我的私藏推薦
              </button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="h-full min-h-[280px] lg:min-h-[380px] rounded-xl overflow-hidden border border-[#E6DACA] bg-[#F4EDE2]">
              <ProductMedia
                imageUrl={`${import.meta.env.BASE_URL}src/assets/images/hero_apricot_editorial_1796956924791.jpg`}
                svgPreset="tote"
                alt="杏色與奶茶色調生活選物：護手霜、冰奶茶陶杯與手工奶油餅乾"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>

        {/* Full-width 3-column summary strip directly below hero split */}
        <div className="mt-10 pt-8 border-t border-[#E6DACA] grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div className="flex flex-col">
            <span className="text-xs text-[#756254] mb-1">開放揪團湊單中</span>
            <span className="font-display text-2xl font-semibold text-[#382B22] tabular-nums">
              {activePoolCount} 檔精選團購
            </span>
          </div>
          <div className="flex flex-col sm:border-l sm:border-[#E6DACA] sm:pl-6">
            <span className="text-xs text-[#756254] mb-1">目前累計湊單份數</span>
            <span className="font-display text-2xl font-semibold text-[#382B22] tabular-nums">
              {totalParticipantsQty} 份共同成團
            </span>
          </div>
          <div className="flex flex-col sm:border-l sm:border-[#E6DACA] sm:pl-6">
            <span className="text-xs text-[#756254] mb-1">社群共創選品庫</span>
            <span className="font-display text-2xl font-semibold text-[#382B22] tabular-nums">
              {totalItemsCount} 件真實推薦
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};
