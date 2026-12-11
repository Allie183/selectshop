import React from 'react';
import { Calendar, CheckCircle2, MapPin, Users } from 'lucide-react';
import { GoodFindItem } from '../types';
import { getPoolCurrentUnitPrice, getPoolTotalQty, isPoolReached } from '../data/initialItems';
import { ProductMedia } from './ProductMedia';

interface GroupBuySectionProps {
  items: GoodFindItem[];
  onSelectItem: (item: GoodFindItem) => void;
  onOpenStartPool: () => void;
}

export const GroupBuySection: React.FC<GroupBuySectionProps> = ({
  items,
  onSelectItem,
  onOpenStartPool,
}) => {
  const activePoolItems = items.filter((item) => item.groupBuy !== null);

  return (
    <section id="group-buys" className="bg-[#F4EDE2] border-t border-b border-[#E6DACA] py-14">
      <div className="max-w-[1200px] mx-auto px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs tracking-widest text-[#756254] mb-2">GROUP BUY POOLS</p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#382B22]">
              正在揪團湊單的好物檔期
            </h2>
            <p className="mt-1.5 text-sm text-[#655346]">
              一起湊齊成團份數，立即解鎖階梯團購價與免運門檻，免去單買負擔。
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenStartPool}
            className="self-start md:self-auto px-4 py-2.5 text-sm font-medium text-[#382B22] bg-[#FBF8F3] hover:bg-white border border-[#DECFC0] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            我要開新團購
          </button>
        </div>

        {activePoolItems.length === 0 ? (
          <div className="bg-[#FBF8F3] border border-[#E6DACA] rounded-xl p-10 text-center">
            <p className="text-base font-medium text-[#382B22]">目前還沒有進行中的揪團</p>
            <p className="mt-1 text-sm text-[#756254]">
              挑選一款喜歡的好物點擊發起揪團，或直接建立新的湊單檔期。
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {activePoolItems.map((item) => {
              const pool = item.groupBuy!;
              const totalQty = getPoolTotalQty(pool, item.totalPoolQty);
              const reached = isPoolReached(pool, item.totalPoolQty);
              const remaining = Math.max(0, pool.targetQty - totalQty);
              const currentPrice = getPoolCurrentUnitPrice(pool, item.groupPrice, item.totalPoolQty);
              const progressPct = Math.min(100, Math.round((totalQty / pool.targetQty) * 100));
              const isFull = totalQty >= pool.maxQty;

              return (
                <article
                  key={pool.id}
                  className="bg-[#FBF8F3] border border-[#E6DACA] rounded-xl p-5 flex flex-col sm:flex-row gap-5 transition-shadow hover:shadow-sm"
                >
                  <button
                    type="button"
                    onClick={() => onSelectItem(item)}
                    className="sm:w-44 aspect-[4/3] sm:aspect-auto sm:h-auto rounded-lg overflow-hidden bg-[#EFE7DC] shrink-0 cursor-pointer"
                    aria-label={`查看 ${item.title} 揪團詳情`}
                  >
                    <ProductMedia
                      imageUrl={item.imageUrl}
                      svgPreset={item.svgPreset}
                      alt={item.title}
                      className="w-full h-full object-cover"
                    />
                  </button>

                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between gap-2 text-xs text-[#756254] mb-1.5">
                        <span className="truncate">
                          {item.category} · 主揪 {pool.hostName}
                        </span>
                        <span className="inline-flex items-center gap-1 font-medium shrink-0 tabular-nums">
                          {reached ? (
                            <>
                              <CheckCircle2 className="w-3.5 h-3.5 text-[#4E6E58]" />
                              <span className="text-[#3F5C48]">已成團</span>
                            </>
                          ) : (
                            <>
                              <Users className="w-3.5 h-3.5 text-[#A25228]" />
                              <span className="text-[#A25228]">差 {remaining} 份</span>
                            </>
                          )}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => onSelectItem(item)}
                        className="text-left cursor-pointer"
                      >
                        <h3 className="text-base font-semibold text-[#382B22] hover:text-[#A25228] transition-colors line-clamp-1">
                          {item.title}
                        </h3>
                      </button>

                      <div className="mt-2 flex flex-wrap items-baseline gap-x-3 gap-y-1 tabular-nums">
                        <span className="text-base font-semibold text-[#382B22]">
                          目前單價 NT$ {currentPrice}
                        </span>
                        <span className="text-xs text-[#756254]">
                          成團目標價 NT$ {item.groupPrice}（原價 NT$ {item.regularPrice}）
                        </span>
                      </div>

                      <div className="mt-3 space-y-1.5">
                        <div className="flex items-center justify-between text-xs text-[#756254] tabular-nums">
                          <span>進度 {totalQty} / {pool.targetQty} 份（上限 {pool.maxQty} 份）</span>
                          <span>{progressPct}%</span>
                        </div>
                        <div className="w-full h-1.5 bg-[#E6DACA] rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              reached ? 'bg-[#4E6E58]' : 'bg-[#B86839]'
                            }`}
                            style={{ width: `${progressPct}%` }}
                          />
                        </div>
                      </div>

                      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#655346]">
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-[#8D7B6D]" />
                          <span className="truncate max-w-[200px]">{pool.pickupInfo}</span>
                        </span>
                        <span className="inline-flex items-center gap-1 tabular-nums">
                          <Calendar className="w-3.5 h-3.5 text-[#8D7B6D]" />
                          <span>結單 {pool.deadline}</span>
                        </span>
                      </div>
                    </div>

                    <div className="mt-4 pt-3 border-t border-[#E6DACA] flex items-center justify-between gap-3">
                      <span className="text-xs text-[#756254] truncate tabular-nums">
                        已有 {item.participantsCount ?? pool.participants.length} 位團友加入
                      </span>
                      <button
                        type="button"
                        onClick={() => onSelectItem(item)}
                        className="px-4 py-2 text-xs font-medium text-white bg-[#A25228] hover:bg-[#8C4520] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        {isFull ? '查看名單（已滿團）' : '我要湊單'}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
