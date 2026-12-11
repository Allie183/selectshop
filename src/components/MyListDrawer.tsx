import React, { useEffect, useState } from 'react';
import { Bookmark, CheckCircle2, Minus, Plus, RotateCcw, Trash2, Users, X } from 'lucide-react';
import { GoodFindItem } from '../types';
import { getPoolCurrentUnitPrice, getPoolTotalQty, isPoolReached } from '../data/initialItems';
import { ProductMedia } from './ProductMedia';

interface MyListDrawerProps {
  isOpen: boolean;
  items: GoodFindItem[];
  savedIds: string[];
  onClose: () => void;
  onSelectItem: (item: GoodFindItem) => void;
  onUpdateOrderQty: (itemId: string, participantId: string, newQty: number) => void;
  onLeaveGroupBuy: (itemId: string, participantId: string) => void;
  onToggleSave: (id: string) => void;
  onResetDemo: () => void;
}

export const MyListDrawer: React.FC<MyListDrawerProps> = ({
  isOpen,
  items,
  savedIds,
  onClose,
  onSelectItem,
  onUpdateOrderQty,
  onLeaveGroupBuy,
  onToggleSave,
  onResetDemo,
}) => {
  const [activeTab, setActiveTab] = useState<'orders' | 'saved'>('orders');

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const userOrders = items.flatMap((item) => {
    if (!item.groupBuy) return [];
    const pool = item.groupBuy;
    const currentUnitPrice = getPoolCurrentUnitPrice(pool, item.groupPrice);
    const totalQty = getPoolTotalQty(pool);
    const reached = isPoolReached(pool);
    return pool.participants
      .filter((p) => p.isCurrentUser)
      .map((participant) => ({
        item,
        pool,
        participant,
        currentUnitPrice,
        totalQty,
        reached,
      }));
  });

  const savedItems = items.filter((item) => savedIds.includes(item.id));
  const totalEstimatedSpend = userOrders.reduce(
    (sum, entry) => sum + entry.currentUnitPrice * entry.participant.quantity,
    0
  );
  const totalEstimatedSavings = userOrders.reduce(
    (sum, entry) =>
      sum + Math.max(0, entry.item.regularPrice - entry.currentUnitPrice) * entry.participant.quantity,
    0
  );

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#2A1F18]/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="mylist-drawer-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-[#FBF8F3] border-l border-[#E6DACA] h-full flex flex-col shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#E6DACA] bg-[#F4EDE2] flex items-center justify-between gap-4">
          <h2 id="mylist-drawer-title" className="font-display text-xl font-semibold text-[#382B22]">
            我的跟團與收藏清單
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="關閉我的清單"
            className="p-2 rounded-lg text-[#655346] hover:text-[#382B22] hover:bg-[#EAE0D0] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Segmented Tabs */}
        <div className="px-6 pt-4 pb-2">
          <div className="grid grid-cols-2 gap-1 p-1 bg-[#EFE7DC] rounded-lg">
            <button
              type="button"
              onClick={() => setActiveTab('orders')}
              className={`py-2 text-xs font-medium rounded-md transition-colors cursor-pointer tabular-nums ${
                activeTab === 'orders'
                  ? 'bg-white text-[#382B22] shadow-sm'
                  : 'text-[#655346] hover:text-[#382B22]'
              }`}
            >
              已跟團湊單 ({userOrders.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('saved')}
              className={`py-2 text-xs font-medium rounded-md transition-colors cursor-pointer tabular-nums ${
                activeTab === 'saved'
                  ? 'bg-white text-[#382B22] shadow-sm'
                  : 'text-[#655346] hover:text-[#382B22]'
              }`}
            >
              收藏好物 ({savedItems.length})
            </button>
          </div>
        </div>

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
          {activeTab === 'orders' ? (
            userOrders.length === 0 ? (
              <div className="py-14 text-center space-y-2">
                <p className="text-sm font-medium text-[#382B22]">目前還沒有跟團紀錄</p>
                <p className="text-xs text-[#756254]">
                  瀏覽精選好物或揪團檔期，點擊「我要湊單」即可加入。
                </p>
              </div>
            ) : (
              userOrders.map(({ item, pool, participant, currentUnitPrice, totalQty, reached }) => {
                const remainingMax = pool.maxQty - totalQty;
                return (
                  <div
                    key={participant.id}
                    className="p-4 bg-white border border-[#E6DACA] rounded-xl space-y-3"
                  >
                    <div className="flex items-start gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onSelectItem(item);
                        }}
                        className="w-16 h-14 rounded-lg overflow-hidden bg-[#F4EDE2] shrink-0 cursor-pointer"
                      >
                        <ProductMedia
                          imageUrl={item.imageUrl}
                          svgPreset={item.svgPreset}
                          alt={item.title}
                          className="w-full h-full object-cover"
                        />
                      </button>
                      <div className="flex-1 min-w-0">
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            onSelectItem(item);
                          }}
                          className="text-left text-sm font-semibold text-[#382B22] hover:text-[#A25228] line-clamp-1 cursor-pointer"
                        >
                          {item.title}
                        </button>
                        <p className="text-xs text-[#756254] mt-0.5 truncate">
                          {participant.variant} · {participant.deliveryMethod}
                        </p>
                        <div className="mt-1 inline-flex items-center gap-1 text-xs tabular-nums">
                          {reached ? (
                            <>
                              <CheckCircle2 className="w-3.5 h-3.5 text-[#4E6E58]" />
                              <span className="text-[#3F5C48]">已成團 ({totalQty}/{pool.targetQty})</span>
                            </>
                          ) : (
                            <>
                              <Users className="w-3.5 h-3.5 text-[#A25228]" />
                              <span className="text-[#A25228]">
                                湊單中 ({totalQty}/{pool.targetQty})
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-[#EFE7DC] flex items-center justify-between gap-3">
                      <div className="inline-flex items-center border border-[#DED0C0] rounded-lg">
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateOrderQty(item.id, participant.id, Math.max(1, participant.quantity - 1))
                          }
                          className="p-1.5 text-[#57473C] hover:text-[#382B22] cursor-pointer"
                          aria-label="減少跟團數量"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-3 text-xs font-semibold tabular-nums">
                          {participant.quantity}
                        </span>
                        <button
                          type="button"
                          disabled={remainingMax <= 0}
                          onClick={() =>
                            onUpdateOrderQty(item.id, participant.id, participant.quantity + 1)
                          }
                          className="p-1.5 text-[#57473C] hover:text-[#382B22] disabled:opacity-40 cursor-pointer"
                          aria-label="增加跟團數量"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="flex items-center gap-3">
                        <span className="text-sm font-semibold text-[#382B22] tabular-nums">
                          NT$ {currentUnitPrice * participant.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onLeaveGroupBuy(item.id, participant.id)}
                          aria-label="退出此筆湊單"
                          className="p-1.5 text-[#8C4520] hover:bg-[#FBF4EC] rounded-md cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })
            )
          ) : savedItems.length === 0 ? (
            <div className="py-14 text-center space-y-2">
              <p className="text-sm font-medium text-[#382B22]">尚未收藏任何好物</p>
              <p className="text-xs text-[#756254]">
                點擊商品卡片右上角的書籤圖示，隨時整理想回購的清單。
              </p>
            </div>
          ) : (
            savedItems.map((item) => (
              <div
                key={item.id}
                className="p-3.5 bg-white border border-[#E6DACA] rounded-xl flex items-center gap-3"
              >
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onSelectItem(item);
                  }}
                  className="w-16 h-14 rounded-lg overflow-hidden bg-[#F4EDE2] shrink-0 cursor-pointer"
                >
                  <ProductMedia
                    imageUrl={item.imageUrl}
                    svgPreset={item.svgPreset}
                    alt={item.title}
                    className="w-full h-full object-cover"
                  />
                </button>
                <div className="flex-1 min-w-0">
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onSelectItem(item);
                    }}
                    className="text-left text-sm font-semibold text-[#382B22] hover:text-[#A25228] line-clamp-1 cursor-pointer"
                  >
                    {item.title}
                  </button>
                  <p className="text-xs text-[#756254] tabular-nums mt-0.5">
                    {item.category} · NT$ {item.groupBuy ? item.groupPrice : item.regularPrice}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onToggleSave(item.id)}
                  aria-label="移除收藏"
                  className="p-2 text-[#A25228] hover:bg-[#FBF4EC] rounded-lg cursor-pointer"
                >
                  <Bookmark className="w-4 h-4" fill="currentColor" />
                </button>
              </div>
            ))
          )}
        </div>

        {/* Footer Summary */}
        <div className="px-6 py-4 border-t border-[#E6DACA] bg-[#F4EDE2] space-y-3">
          {activeTab === 'orders' && userOrders.length > 0 && (
            <div className="space-y-1 text-sm tabular-nums">
              <div className="flex items-center justify-between text-[#655346] text-xs">
                <span>湊單累計為您節省</span>
                <span className="font-medium text-[#3F5C48]">NT$ {totalEstimatedSavings}</span>
              </div>
              <div className="flex items-center justify-between font-semibold text-[#382B22]">
                <span>跟團預估總金額</span>
                <span className="text-lg">NT$ {totalEstimatedSpend}</span>
              </div>
            </div>
          )}

          <div className="flex items-center justify-between gap-2 pt-1">
            <button
              type="button"
              onClick={onResetDemo}
              className="inline-flex items-center gap-1.5 text-xs text-[#756254] hover:text-[#382B22] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>重置預設範例</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2 text-xs font-medium text-white bg-[#A25228] hover:bg-[#8C4520] rounded-lg cursor-pointer"
            >
              繼續逛逛
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
