import React, { useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import { Bookmark, CheckCircle2, Heart, Minus, Plus, Star, Trash2, Users, X } from 'lucide-react';
import { GoodFindItem, GroupBuyParticipant, GroupBuyPool } from '../types';
import { getPoolCurrentUnitPrice, isPoolReached } from '../data/initialItems';
import { subscribeItemParticipants } from '../services/firestoreStore';
import { ProductMedia } from './ProductMedia';

interface ItemDetailModalProps {
  item: GoodFindItem | null;
  currentUser: User | null;
  isSaved: boolean;
  isLiked: boolean;
  onClose: () => void;
  onRequestSignIn: () => Promise<User | null>;
  onToggleSave: (id: string) => Promise<void>;
  onToggleLike: (id: string) => Promise<void>;
  onJoinGroupBuy: (
    item: GoodFindItem,
    participant: Omit<GroupBuyParticipant, 'id' | 'joinedAt'>
  ) => Promise<void>;
  onLeaveGroupBuy: (itemId: string, participantId: string, oldQty: number) => Promise<void>;
  onCreatePoolForItem: (
    item: GoodFindItem,
    poolConfig: {
      hostName: string;
      groupPrice: number;
      targetQty: number;
      maxQty: number;
      deadline: string;
      pickupInfo: string;
      hostQty: number;
      hostVariant: string;
      deliveryMethod: string;
    }
  ) => Promise<void>;
}

export const ItemDetailModal: React.FC<ItemDetailModalProps> = ({
  item,
  currentUser,
  isSaved,
  isLiked,
  onClose,
  onRequestSignIn,
  onToggleSave,
  onToggleLike,
  onJoinGroupBuy,
  onLeaveGroupBuy,
  onCreatePoolForItem,
}) => {
  const defaultName = currentUser?.displayName || currentUser?.email?.split('@')[0] || '杏日團友';
  const [nickname, setNickname] = useState(defaultName);
  const [quantity, setQuantity] = useState(1);
  const [variant, setVariant] = useState('');
  const [deliveryMethod, setDeliveryMethod] = useState('7-11 店到店');
  const [note, setNote] = useState('');
  const [joinedNotice, setJoinedNotice] = useState(false);
  const [participants, setParticipants] = useState<GroupBuyParticipant[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Start pool form state (when item has no active pool)
  const [showStartPoolForm, setShowStartPoolForm] = useState(false);
  const [hostName, setHostName] = useState(defaultName);
  const [customGroupPrice, setCustomGroupPrice] = useState(0);
  const [targetQty, setTargetQty] = useState(5);
  const [maxQty, setMaxQty] = useState(10);
  const [deadline, setDeadline] = useState('2026-12-22');
  const [pickupInfo, setPickupInfo] = useState('台北面交 / 7-11 賣貨便 $38');

  useEffect(() => {
    if (item) {
      setVariant(item.variants[0] || '標準規格');
      setQuantity(1);
      setNote('');
      setJoinedNotice(false);
      setShowStartPoolForm(false);
      setCustomGroupPrice(item.groupPrice);
      setErrorMsg('');
      const name = currentUser?.displayName || currentUser?.email?.split('@')[0] || '杏日團友';
      setNickname(name);
      setHostName(name);
    }
  }, [item, currentUser]);

  useEffect(() => {
    if (!item || !item.groupBuy) {
      setParticipants([]);
      return;
    }
    const unsub = subscribeItemParticipants(
      item.id,
      currentUser?.uid || null,
      (list) => setParticipants(list),
      (err) => setErrorMsg(err.message)
    );
    return unsub;
  }, [item?.id, item?.groupBuy, currentUser?.uid]);

  useEffect(() => {
    if (!item) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [item, onClose]);

  if (!item) return null;

  const pool: GroupBuyPool | null = item.groupBuy;
  const totalQty = pool
    ? participants.length > 0
      ? participants.reduce((sum, p) => sum + p.quantity, 0)
      : item.totalPoolQty ?? 0
    : 0;
  const reached = pool ? isPoolReached(pool, totalQty) : false;
  const remainingSlots = pool ? Math.max(0, pool.maxQty - totalQty) : 0;
  const currentPrice = pool
    ? getPoolCurrentUnitPrice(pool, item.groupPrice, totalQty)
    : item.regularPrice;
  const displayLikes = item.likesCount;

  const handleJoinSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pool || remainingSlots <= 0 || submitting) return;
    setErrorMsg('');
    setSubmitting(true);
    try {
      let user = currentUser;
      if (!user) {
        user = await onRequestSignIn();
        if (!user) {
          setSubmitting(false);
          return;
        }
      }
      const safeQty = Math.min(Math.max(1, quantity), remainingSlots);
      await onJoinGroupBuy(item, {
        nickname: nickname.trim() || user.displayName || '杏日團友',
        quantity: safeQty,
        variant: variant || item.variants[0] || '標準規格',
        deliveryMethod,
        note: note.trim() || undefined,
        isCurrentUser: true,
      });
      setQuantity(1);
      setNote('');
      setJoinedNotice(true);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : '加入湊單失敗，請稍後再試');
    } finally {
      setSubmitting(false);
    }
  };

  const handleStartPoolSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setErrorMsg('');
    setSubmitting(true);
    try {
      let user = currentUser;
      if (!user) {
        user = await onRequestSignIn();
        if (!user) {
          setSubmitting(false);
          return;
        }
      }
      const safeTarget = Math.max(2, targetQty);
      const safeMax = Math.max(safeTarget, maxQty);
      const safeHostQty = Math.min(Math.max(1, quantity), safeMax);
      await onCreatePoolForItem(item, {
        hostName: hostName.trim() || user.displayName || '熱心主揪',
        groupPrice: Math.max(1, Math.min(item.regularPrice, customGroupPrice || item.groupPrice)),
        targetQty: safeTarget,
        maxQty: safeMax,
        deadline,
        pickupInfo: pickupInfo.trim() || '超商店到店 / 面交',
        hostQty: safeHostQty,
        hostVariant: variant || item.variants[0] || '標準規格',
        deliveryMethod,
      });
      setShowStartPoolForm(false);
      setJoinedNotice(true);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : '發起揪團失敗，請稍後再試');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#2A1F18]/50 backdrop-blur-[2px] p-4 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="detail-modal-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl bg-[#FBF8F3] border border-[#E6DACA] rounded-2xl shadow-xl overflow-hidden my-auto max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Top Bar */}
        <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-[#E6DACA] bg-[#F4EDE2]">
          <div className="text-xs text-[#655346] flex items-center gap-2 truncate">
            <span className="font-medium text-[#8C4520]">{item.category}</span>
            <span aria-hidden="true">·</span>
            <span>{item.brand}</span>
            <span aria-hidden="true">·</span>
            <span>推薦人 {item.recommender}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="關閉詳情視窗"
            className="p-2 rounded-lg text-[#655346] hover:text-[#382B22] hover:bg-[#EAE0D0] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Scrollable Body */}
        <div className="overflow-y-auto p-6 grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Column: Image + Review + Participants */}
          <div className="lg:col-span-6 space-y-6">
            <div className="aspect-[4/3] rounded-xl overflow-hidden border border-[#E6DACA] bg-[#F4EDE2]">
              <ProductMedia
                imageUrl={item.imageUrl}
                svgPreset={item.svgPreset}
                alt={item.title}
                className="w-full h-full object-cover"
              />
            </div>

            <div>
              <div className="flex items-center justify-between gap-3 mb-2">
                <div className="inline-flex items-center gap-1.5 text-sm font-medium text-[#382B22] tabular-nums">
                  <Star className="w-4 h-4 text-[#B86839]" fill="currentColor" />
                  <span>{item.rating.toFixed(1)}</span>
                  <span className="text-xs text-[#756254] font-normal">
                    · 分享於 {item.recommendedAt}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onToggleLike(item.id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-lg border cursor-pointer tabular-nums ${
                      isLiked
                        ? 'border-[#D9B89C] bg-[#FBF4EC] text-[#A25228] font-medium'
                        : 'border-[#E6DACA] bg-white text-[#655346]'
                    }`}
                  >
                    <Heart className="w-3.5 h-3.5" fill={isLiked ? 'currentColor' : 'none'} />
                    <span>{displayLikes}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleSave(item.id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-lg border cursor-pointer ${
                      isSaved
                        ? 'border-[#D9B89C] bg-[#FBF4EC] text-[#A25228] font-medium'
                        : 'border-[#E6DACA] bg-white text-[#655346]'
                    }`}
                  >
                    <Bookmark className="w-3.5 h-3.5" fill={isSaved ? 'currentColor' : 'none'} />
                    <span>{isSaved ? '已收藏' : '收藏'}</span>
                  </button>
                </div>
              </div>

              <h3 className="text-sm font-semibold text-[#382B22] mb-1.5">真實使用心得</h3>
              <p className="text-sm leading-relaxed text-[#57473C]">{item.detailedReview}</p>
            </div>

            {/* Participant list when pool exists */}
            {pool && (
              <div className="pt-4 border-t border-[#E6DACA]">
                <h4 className="text-sm font-semibold text-[#382B22] mb-3 tabular-nums">
                  目前已跟團名單（{participants.length} 筆 · 共 {totalQty} 份）
                </h4>
                {participants.length === 0 ? (
                  <p className="text-xs text-[#756254]">目前尚未有團友加入，歡迎搶先喊第一單。</p>
                ) : (
                  <ul className="divide-y divide-[#EFE7DC] bg-white border border-[#E6DACA] rounded-xl overflow-hidden">
                    {participants.map((p) => (
                      <li key={p.id} className="px-4 py-3 flex items-center justify-between gap-3 text-sm">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-medium text-[#382B22] truncate">{p.nickname}</span>
                            <span className="text-xs text-[#756254] tabular-nums">× {p.quantity} 份</span>
                          </div>
                          <p className="text-xs text-[#756254] truncate">
                            {p.variant} · {p.deliveryMethod}
                            {p.note ? ` · ${p.note}` : ''}
                          </p>
                        </div>
                        {p.isCurrentUser && (
                          <button
                            type="button"
                            onClick={() => onLeaveGroupBuy(item.id, p.id, p.quantity)}
                            aria-label={`取消 ${p.nickname} 的跟團`}
                            className="p-1.5 text-xs text-[#8C4520] hover:bg-[#FBF4EC] rounded-md transition-colors cursor-pointer shrink-0 inline-flex items-center gap-1"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>取消</span>
                          </button>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>

          {/* Right Column: Contiguous Purchase / Group-Buy Module */}
          <div className="lg:col-span-6 flex flex-col">
            <h2 id="detail-modal-title" className="font-display text-2xl font-semibold text-[#382B22] leading-snug">
              {item.title}
            </h2>

            <div className="mt-3 flex items-baseline gap-3 tabular-nums">
              <span className="text-2xl font-semibold text-[#A25228]">
                NT$ {pool ? currentPrice : item.regularPrice}
              </span>
              {pool && currentPrice < item.regularPrice && (
                <span className="text-sm text-[#8D7B6D] line-through">
                  原價 NT$ {item.regularPrice}
                </span>
              )}
              {pool && (
                <span className="text-xs text-[#3F5C48] font-medium">
                  團購可省 NT$ {item.regularPrice - item.groupPrice}
                </span>
              )}
            </div>

            {errorMsg && (
              <div className="mt-3 p-3 rounded-lg bg-[#FDF2EE] border border-[#E6B8A8] text-xs text-[#8C4520]">
                {errorMsg}
              </div>
            )}

            {pool ? (
              <>
                {/* Pool Status & Progress */}
                <div className="mt-5 p-4 bg-[#F4EDE2] border border-[#E6DACA] rounded-xl space-y-3">
                  <div className="flex items-center justify-between text-xs tabular-nums">
                    <span className="inline-flex items-center gap-1.5 font-medium text-[#382B22]">
                      {reached ? (
                        <>
                          <CheckCircle2 className="w-4 h-4 text-[#4E6E58]" />
                          <span className="text-[#3F5C48]">已達標成團！可持續湊單至上限 {pool.maxQty} 份</span>
                        </>
                      ) : (
                        <>
                          <Users className="w-4 h-4 text-[#A25228]" />
                          <span>尚差 {pool.targetQty - totalQty} 份成團（目標 {pool.targetQty} 份）</span>
                        </>
                      )}
                    </span>
                    <span className="font-semibold text-[#382B22]">
                      {totalQty} / {pool.targetQty}
                    </span>
                  </div>
                  <div className="w-full h-2 bg-[#E6DACA] rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        reached ? 'bg-[#4E6E58]' : 'bg-[#B86839]'
                      }`}
                      style={{ width: `${Math.min(100, Math.round((totalQty / pool.targetQty) * 100))}%` }}
                    />
                  </div>
                  <div className="text-xs text-[#655346] space-y-1">
                    <p>主揪：{pool.hostName} · 結單日期：{pool.deadline}</p>
                    <p>取貨配送：{pool.pickupInfo}</p>
                    <p>運費說明：{pool.shippingFreeThreshold}</p>
                  </div>
                </div>

                {/* Tiered Pricing Table */}
                {pool.tiers.length > 0 && (
                  <div className="mt-4">
                    <h3 className="text-xs font-medium text-[#756254] mb-2">階梯湊單優惠價</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      {pool.tiers.map((tier) => {
                        const isActiveTier = currentPrice === tier.unitPrice;
                        return (
                          <div
                            key={tier.minQty}
                            className={`p-2.5 rounded-lg border text-xs tabular-nums ${
                              isActiveTier
                                ? 'border-[#A25228] bg-[#FBF4EC] text-[#382B22]'
                                : 'border-[#E6DACA] bg-white text-[#756254]'
                            }`}
                          >
                            <div className="font-semibold text-sm text-[#382B22]">NT$ {tier.unitPrice}</div>
                            <div className="mt-0.5">{tier.label}</div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {joinedNotice && (
                  <div className="mt-4 p-3 rounded-lg bg-[#EEF4EE] border border-[#C7D8C7] text-xs text-[#314A38] flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>已同步至雲端跟團紀錄！可在「我的清單」隨時調整數量。</span>
                  </div>
                )}

                {/* Join Group Buy Form */}
                {remainingSlots > 0 ? (
                  <form onSubmit={handleJoinSubmit} className="mt-5 space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label htmlFor="join-nickname" className="block text-xs font-medium text-[#57473C] mb-1">
                          跟團暱稱
                        </label>
                        <input
                          id="join-nickname"
                          type="text"
                          required
                          maxLength={40}
                          value={nickname}
                          onChange={(e) => setNickname(e.target.value)}
                          className="w-full px-3 py-2 text-sm bg-white border border-[#DED0C0] rounded-lg focus:outline-none focus:border-[#A25228]"
                        />
                      </div>
                      <div>
                        <label htmlFor="join-variant" className="block text-xs font-medium text-[#57473C] mb-1">
                          規格 / 口味
                        </label>
                        <select
                          id="join-variant"
                          value={variant}
                          onChange={(e) => setVariant(e.target.value)}
                          className="w-full px-3 py-2 text-sm bg-white border border-[#DED0C0] rounded-lg focus:outline-none focus:border-[#A25228]"
                        >
                          {item.variants.map((v) => (
                            <option key={v} value={v}>
                              {v}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <span className="block text-xs font-medium text-[#57473C] mb-1">
                          湊單數量（剩餘名額 {remainingSlots} 份）
                        </span>
                        <div className="inline-flex items-center border border-[#DED0C0] rounded-lg bg-white">
                          <button
                            type="button"
                            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                            className="p-2.5 text-[#57473C] hover:text-[#382B22] cursor-pointer"
                            aria-label="減少數量"
                          >
                            <Minus className="w-4 h-4" />
                          </button>
                          <span className="px-4 text-sm font-semibold tabular-nums">{quantity}</span>
                          <button
                            type="button"
                            onClick={() => setQuantity((q) => Math.min(remainingSlots, q + 1))}
                            className="p-2.5 text-[#57473C] hover:text-[#382B22] cursor-pointer"
                            aria-label="增加數量"
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                      <div>
                        <label htmlFor="join-delivery" className="block text-xs font-medium text-[#57473C] mb-1">
                          期望取貨方式
                        </label>
                        <select
                          id="join-delivery"
                          value={deliveryMethod}
                          onChange={(e) => setDeliveryMethod(e.target.value)}
                          className="w-full px-3 py-2 text-sm bg-white border border-[#DED0C0] rounded-lg focus:outline-none focus:border-[#A25228]"
                        >
                          <option value="7-11 店到店">7-11 店到店</option>
                          <option value="全家店到店">全家店到店</option>
                          <option value="主揪面交自取">主揪面交自取</option>
                          <option value="宅配寄送">宅配寄送</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label htmlFor="join-note" className="block text-xs font-medium text-[#57473C] mb-1">
                        給主揪的備註（選填）
                      </label>
                      <input
                        id="join-note"
                        type="text"
                        maxLength={120}
                        placeholder="例如：週末方便面交、希望併單寄出"
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                        className="w-full px-3 py-2 text-sm bg-white border border-[#DED0C0] rounded-lg focus:outline-none focus:border-[#A25228]"
                      />
                    </div>

                    <div className="pt-2 flex items-center justify-between gap-4 border-t border-[#E6DACA]">
                      <div className="tabular-nums">
                        <span className="text-xs text-[#756254] block">預估小計</span>
                        <span className="text-lg font-semibold text-[#382B22]">
                          NT$ {currentPrice * quantity}
                        </span>
                      </div>
                      <button
                        type="submit"
                        disabled={submitting}
                        className="px-6 py-3 text-sm font-medium text-white bg-[#A25228] hover:bg-[#8C4520] disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        {submitting
                          ? '同步中...'
                          : currentUser
                          ? `確認加入湊單 (+${quantity})`
                          : `Google 登入並湊單 (+${quantity})`}
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="mt-5 p-4 rounded-xl bg-[#F4EDE2] border border-[#E6DACA] text-sm text-[#655346]">
                    本檔團購已達收單上限 {pool.maxQty} 份，您可以先收藏此好物，等待下一團開啟。
                  </div>
                )}
              </>
            ) : (
              /* Solo Item — Allow User to Start a Group Buy */
              <div className="mt-5">
                {!showStartPoolForm ? (
                  <div className="p-5 bg-[#F4EDE2] border border-[#E6DACA] rounded-xl space-y-4">
                    <p className="text-sm text-[#57473C] leading-relaxed">
                      這項好物目前為單品推薦，尚未有人發起團購。若想一起湊數量享優惠或平攤運費，您可以直接成為本項好物的主揪！
                    </p>
                    <button
                      type="button"
                      onClick={() => setShowStartPoolForm(true)}
                      className="w-full px-5 py-3 text-sm font-medium text-white bg-[#A25228] hover:bg-[#8C4520] rounded-lg transition-colors cursor-pointer"
                    >
                      由我發起此商品揪團湊單
                    </button>
                  </div>
                ) : (
                  <form
                    onSubmit={handleStartPoolSubmit}
                    className="p-5 bg-white border border-[#E6DACA] rounded-xl space-y-3"
                  >
                    <h3 className="text-sm font-semibold text-[#382B22]">設定揪團湊單條件</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label htmlFor="pool-host" className="block text-xs text-[#57473C] mb-1">
                          主揪暱稱
                        </label>
                        <input
                          id="pool-host"
                          type="text"
                          required
                          maxLength={40}
                          value={hostName}
                          onChange={(e) => setHostName(e.target.value)}
                          className="w-full px-3 py-2 text-sm border border-[#DED0C0] rounded-lg"
                        />
                      </div>
                      <div>
                        <label htmlFor="pool-price" className="block text-xs text-[#57473C] mb-1">
                          團購目標單價 (NT$)
                        </label>
                        <input
                          id="pool-price"
                          type="number"
                          min={1}
                          max={item.regularPrice}
                          required
                          value={customGroupPrice}
                          onChange={(e) => setCustomGroupPrice(Number(e.target.value))}
                          className="w-full px-3 py-2 text-sm border border-[#DED0C0] rounded-lg tabular-nums"
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-3 gap-3">
                      <div>
                        <label htmlFor="pool-target" className="block text-xs text-[#57473C] mb-1">
                          成團份數
                        </label>
                        <input
                          id="pool-target"
                          type="number"
                          min={2}
                          max={500}
                          required
                          value={targetQty}
                          onChange={(e) => setTargetQty(Number(e.target.value))}
                          className="w-full px-3 py-2 text-sm border border-[#DED0C0] rounded-lg tabular-nums"
                        />
                      </div>
                      <div>
                        <label htmlFor="pool-max" className="block text-xs text-[#57473C] mb-1">
                          收單上限
                        </label>
                        <input
                          id="pool-max"
                          type="number"
                          min={2}
                          max={1000}
                          required
                          value={maxQty}
                          onChange={(e) => setMaxQty(Number(e.target.value))}
                          className="w-full px-3 py-2 text-sm border border-[#DED0C0] rounded-lg tabular-nums"
                        />
                      </div>
                      <div>
                        <label htmlFor="pool-self-qty" className="block text-xs text-[#57473C] mb-1">
                          我先喊幾份
                        </label>
                        <input
                          id="pool-self-qty"
                          type="number"
                          min={1}
                          max={50}
                          required
                          value={quantity}
                          onChange={(e) => setQuantity(Number(e.target.value))}
                          className="w-full px-3 py-2 text-sm border border-[#DED0C0] rounded-lg tabular-nums"
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label htmlFor="pool-deadline" className="block text-xs text-[#57473C] mb-1">
                          預計結單日
                        </label>
                        <input
                          id="pool-deadline"
                          type="date"
                          required
                          value={deadline}
                          onChange={(e) => setDeadline(e.target.value)}
                          className="w-full px-3 py-2 text-sm border border-[#DED0C0] rounded-lg tabular-nums"
                        />
                      </div>
                      <div>
                        <label htmlFor="pool-pickup" className="block text-xs text-[#57473C] mb-1">
                          配送 / 面交方式
                        </label>
                        <input
                          id="pool-pickup"
                          type="text"
                          required
                          maxLength={120}
                          value={pickupInfo}
                          onChange={(e) => setPickupInfo(e.target.value)}
                          className="w-full px-3 py-2 text-sm border border-[#DED0C0] rounded-lg"
                        />
                      </div>
                    </div>
                    <div className="pt-2 flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setShowStartPoolForm(false)}
                        className="px-4 py-2 text-xs text-[#655346] hover:text-[#382B22] cursor-pointer"
                      >
                        取消
                      </button>
                      <button
                        type="submit"
                        disabled={submitting}
                        className="px-5 py-2 text-xs font-medium text-white bg-[#A25228] hover:bg-[#8C4520] disabled:opacity-60 rounded-lg cursor-pointer"
                      >
                        {submitting ? '開團同步中...' : currentUser ? '立即開團' : '登入並開團'}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
