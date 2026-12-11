import React, { useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import { X } from 'lucide-react';
import { GoodFindItem, ProductCategory, SvgPreset } from '../types';

interface ShareModalProps {
  isOpen: boolean;
  defaultOpenAsGroupBuy: boolean;
  currentUser: User | null;
  onClose: () => void;
  onRequestSignIn: () => Promise<User | null>;
  onCreateItem: (item: GoodFindItem) => Promise<void>;
}

const PRESET_OPTIONS: Array<{ value: SvgPreset; label: string }> = [
  { value: 'serum', label: '保養精華插畫' },
  { value: 'lip', label: '彩妝唇膏插畫' },
  { value: 'mug', label: '日常器皿插畫' },
  { value: 'diffuser', label: '居家擴香插畫' },
  { value: 'cookie', label: '茶點零食插畫' },
  { value: 'tote', label: '生活選品插畫' },
];

const CATEGORY_PRESET_MAP: Record<ProductCategory, SvgPreset> = {
  美妝保養: 'serum',
  生活小物: 'mug',
  療癒零食: 'cookie',
  居家香氛: 'diffuser',
};

export const ShareModal: React.FC<ShareModalProps> = ({
  isOpen,
  defaultOpenAsGroupBuy,
  currentUser,
  onClose,
  onRequestSignIn,
  onCreateItem,
}) => {
  const defaultName = currentUser?.displayName || currentUser?.email?.split('@')[0] || '杏日團友';
  const [title, setTitle] = useState('');
  const [brand, setBrand] = useState('');
  const [category, setCategory] = useState<ProductCategory>('美妝保養');
  const [svgPreset, setSvgPreset] = useState<SvgPreset>('serum');
  const [recommender, setRecommender] = useState(defaultName);
  const [rating, setRating] = useState(5);
  const [regularPrice, setRegularPrice] = useState(680);
  const [variantsText, setVariantsText] = useState('標準款');
  const [recommendReason, setRecommendReason] = useState('');
  const [detailedReview, setDetailedReview] = useState('');
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Group-buy toggle & fields
  const [enableGroupBuy, setEnableGroupBuy] = useState(defaultOpenAsGroupBuy);
  const [groupPrice, setGroupPrice] = useState(520);
  const [targetQty, setTargetQty] = useState(5);
  const [maxQty, setMaxQty] = useState(12);
  const [hostQty, setHostQty] = useState(1);
  const [deadline, setDeadline] = useState('2026-12-24');
  const [pickupInfo, setPickupInfo] = useState('台北面交 / 7-11 賣貨便 $38');

  useEffect(() => {
    if (isOpen) {
      setEnableGroupBuy(defaultOpenAsGroupBuy);
      setErrorMsg('');
      const name = currentUser?.displayName || currentUser?.email?.split('@')[0] || '杏日團友';
      setRecommender(name);
    }
  }, [isOpen, defaultOpenAsGroupBuy, currentUser]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleCategoryChange = (nextCategory: ProductCategory) => {
    setCategory(nextCategory);
    setSvgPreset(CATEGORY_PRESET_MAP[nextCategory]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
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

      const today = new Date().toISOString().slice(0, 10);
      const id = `item-${Date.now()}`;
      const variants = variantsText
        .split(/[,，、]/)
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 10);
      const safeVariants = variants.length > 0 ? variants : ['標準款'];
      const safeRegular = Math.max(1, regularPrice);
      const safeGroup = Math.max(1, Math.min(safeRegular, groupPrice));
      const safeTarget = Math.max(2, targetQty);
      const safeMax = Math.max(safeTarget, maxQty);
      const safeHostQty = Math.min(Math.max(1, hostQty), Math.min(50, safeMax));
      const cleanRecommender =
        recommender.trim() || user.displayName || user.email?.split('@')[0] || '熱心團友';
      const trimmedUrl = imageUrlInput.trim();
      const safeImageUrl =
        trimmedUrl && /^https?:\/\//i.test(trimmedUrl) && trimmedUrl.length <= 500
          ? trimmedUrl
          : undefined;

      const newItem: GoodFindItem = {
        id,
        title: title.trim().slice(0, 100),
        brand: (brand.trim() || '私房選品').slice(0, 60),
        category,
        regularPrice: safeRegular,
        groupPrice: enableGroupBuy ? safeGroup : safeRegular,
        imageUrl: safeImageUrl,
        svgPreset,
        recommendReason: recommendReason.trim().slice(0, 200),
        detailedReview: (detailedReview.trim() || recommendReason.trim()).slice(0, 1000),
        rating,
        recommender: cleanRecommender.slice(0, 40),
        authorId: user.uid,
        recommendedAt: today,
        likesCount: 0,
        variants: safeVariants,
        totalPoolQty: enableGroupBuy ? safeHostQty : 0,
        participantsCount: enableGroupBuy ? 1 : 0,
        groupBuy: enableGroupBuy
          ? {
              id: `pool-${id}`,
              hostName: cleanRecommender.slice(0, 40),
              hostId: user.uid,
              targetQty: safeTarget,
              maxQty: safeMax,
              deadline,
              pickupInfo: (pickupInfo.trim() || '7-11 店到店 / 面交').slice(0, 120),
              shippingFreeThreshold: `滿 ${safeTarget} 份享團購價與免運`,
              tiers: [
                { minQty: 1, unitPrice: safeRegular, label: '單買原價' },
                { minQty: safeTarget, unitPrice: safeGroup, label: `滿 ${safeTarget} 份成團價` },
              ],
              participants: [
                {
                  id: user.uid,
                  userId: user.uid,
                  nickname: cleanRecommender.slice(0, 40),
                  quantity: safeHostQty,
                  variant: safeVariants[0],
                  deliveryMethod: '主揪自留',
                  joinedAt: today,
                  isCurrentUser: true,
                },
              ],
              isHostCurrentUser: true,
            }
          : null,
      };

      await onCreateItem(newItem);
      setTitle('');
      setBrand('');
      setRecommendReason('');
      setDetailedReview('');
      setImageUrlInput('');
      onClose();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : '發布失敗，請確認欄位並再試一次');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#2A1F18]/50 backdrop-blur-[2px] p-4 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="share-modal-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl bg-[#FBF8F3] border border-[#E6DACA] rounded-2xl shadow-xl overflow-hidden my-auto max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-[#E6DACA] bg-[#F4EDE2]">
          <h2 id="share-modal-title" className="font-display text-xl font-semibold text-[#382B22]">
            {enableGroupBuy ? '發布好物推薦並發起揪團' : '分享私藏好物推薦'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="關閉分享表單"
            className="p-2 rounded-lg text-[#655346] hover:text-[#382B22] hover:bg-[#EAE0D0] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="overflow-y-auto p-6 space-y-5">
          {errorMsg && (
            <div className="p-3 rounded-lg bg-[#FDF2EE] border border-[#E6B8A8] text-xs text-[#8C4520]">
              {errorMsg}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="share-title" className="block text-xs font-medium text-[#57473C] mb-1">
                商品名稱 *
              </label>
              <input
                id="share-title"
                type="text"
                required
                maxLength={100}
                placeholder="例如：日本白桃烏龍茶包禮盒"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white border border-[#DED0C0] rounded-lg focus:outline-none focus:border-[#A25228]"
              />
            </div>
            <div>
              <label htmlFor="share-brand" className="block text-xs font-medium text-[#57473C] mb-1">
                品牌 / 產地
              </label>
              <input
                id="share-brand"
                type="text"
                maxLength={60}
                placeholder="例如：Lupicia / 京都"
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white border border-[#DED0C0] rounded-lg focus:outline-none focus:border-[#A25228]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="share-category" className="block text-xs font-medium text-[#57473C] mb-1">
                好物分類
              </label>
              <select
                id="share-category"
                value={category}
                onChange={(e) => handleCategoryChange(e.target.value as ProductCategory)}
                className="w-full px-3 py-2 text-sm bg-white border border-[#DED0C0] rounded-lg focus:outline-none focus:border-[#A25228]"
              >
                <option value="美妝保養">美妝保養</option>
                <option value="生活小物">生活小物</option>
                <option value="療癒零食">療癒零食</option>
                <option value="居家香氛">居家香氛</option>
              </select>
            </div>
            <div>
              <label htmlFor="share-recommender" className="block text-xs font-medium text-[#57473C] mb-1">
                你的暱稱
              </label>
              <input
                id="share-recommender"
                type="text"
                maxLength={40}
                value={recommender}
                onChange={(e) => setRecommender(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white border border-[#DED0C0] rounded-lg focus:outline-none focus:border-[#A25228]"
              />
            </div>
            <div>
              <label htmlFor="share-price" className="block text-xs font-medium text-[#57473C] mb-1">
                單買參考原價 (NT$)
              </label>
              <input
                id="share-price"
                type="number"
                min={1}
                max={1000000}
                required
                value={regularPrice}
                onChange={(e) => setRegularPrice(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm bg-white border border-[#DED0C0] rounded-lg tabular-nums focus:outline-none focus:border-[#A25228]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="share-variants" className="block text-xs font-medium text-[#57473C] mb-1">
                可選規格 / 口味（逗號分隔）
              </label>
              <input
                id="share-variants"
                type="text"
                placeholder="原味奶茶, 焦糖海鹽"
                value={variantsText}
                onChange={(e) => setVariantsText(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white border border-[#DED0C0] rounded-lg focus:outline-none focus:border-[#A25228]"
              />
            </div>
            <div>
              <label htmlFor="share-rating" className="block text-xs font-medium text-[#57473C] mb-1">
                私心推薦評分
              </label>
              <select
                id="share-rating"
                value={rating}
                onChange={(e) => setRating(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm bg-white border border-[#DED0C0] rounded-lg tabular-nums focus:outline-none focus:border-[#A25228]"
              >
                <option value={5}>5.0 分 — 必買回購清單</option>
                <option value={4.8}>4.8 分 — 非常滿意</option>
                <option value={4.5}>4.5 分 — 實用質感好</option>
                <option value={4}>4.0 分 — 值得推薦</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="share-reason" className="block text-xs font-medium text-[#57473C] mb-1">
              一句話推坑理由 *
            </label>
            <input
              id="share-reason"
              type="text"
              required
              maxLength={200}
              placeholder="例如：喝起來茶香很清透，冰泡熱泡都好喝"
              value={recommendReason}
              onChange={(e) => setRecommendReason(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-white border border-[#DED0C0] rounded-lg focus:outline-none focus:border-[#A25228]"
            />
          </div>

          <div>
            <label htmlFor="share-detail" className="block text-xs font-medium text-[#57473C] mb-1">
              詳細使用心得
            </label>
            <textarea
              id="share-detail"
              rows={3}
              maxLength={1000}
              placeholder="分享實際質地、口感、保存方式或為什麼推薦大家一起入手..."
              value={detailedReview}
              onChange={(e) => setDetailedReview(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-white border border-[#DED0C0] rounded-lg focus:outline-none focus:border-[#A25228]"
            />
          </div>

          {/* Image URL or Preset Card */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="share-image-url" className="block text-xs font-medium text-[#57473C] mb-1">
                商品圖片網址（選填）
              </label>
              <input
                id="share-image-url"
                type="url"
                maxLength={500}
                placeholder="https://...（留空將顯示杏奶手繪插畫卡）"
                value={imageUrlInput}
                onChange={(e) => setImageUrlInput(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white border border-[#DED0C0] rounded-lg focus:outline-none focus:border-[#A25228]"
              />
            </div>
            <div>
              <label htmlFor="share-preset" className="block text-xs font-medium text-[#57473C] mb-1">
                備用插畫卡片樣式
              </label>
              <select
                id="share-preset"
                value={svgPreset}
                onChange={(e) => setSvgPreset(e.target.value as SvgPreset)}
                className="w-full px-3 py-2 text-sm bg-white border border-[#DED0C0] rounded-lg focus:outline-none focus:border-[#A25228]"
              >
                {PRESET_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Group Buy Toggle */}
          <div className="p-4 bg-[#F4EDE2] border border-[#E6DACA] rounded-xl space-y-4">
            <label className="flex items-center justify-between gap-3 cursor-pointer">
              <div>
                <span className="text-sm font-semibold text-[#382B22] block">同時發起揪團湊單</span>
                <span className="text-xs text-[#655346]">
                  開啟後其他同好就能直接喊單，一起湊齊成團優惠或免運門檻
                </span>
              </div>
              <input
                type="checkbox"
                checked={enableGroupBuy}
                onChange={(e) => setEnableGroupBuy(e.target.checked)}
                className="w-4 h-4 accent-[#A25228] cursor-pointer"
              />
            </label>

            {enableGroupBuy && (
              <div className="pt-3 border-t border-[#E0D2C0] space-y-3">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div>
                    <label htmlFor="gb-price" className="block text-xs text-[#57473C] mb-1">
                      團購優惠價
                    </label>
                    <input
                      id="gb-price"
                      type="number"
                      min={1}
                      max={regularPrice}
                      required
                      value={groupPrice}
                      onChange={(e) => setGroupPrice(Number(e.target.value))}
                      className="w-full px-3 py-2 text-sm bg-white border border-[#DED0C0] rounded-lg tabular-nums"
                    />
                  </div>
                  <div>
                    <label htmlFor="gb-target" className="block text-xs text-[#57473C] mb-1">
                      成團目標份數
                    </label>
                    <input
                      id="gb-target"
                      type="number"
                      min={2}
                      max={500}
                      required
                      value={targetQty}
                      onChange={(e) => setTargetQty(Number(e.target.value))}
                      className="w-full px-3 py-2 text-sm bg-white border border-[#DED0C0] rounded-lg tabular-nums"
                    />
                  </div>
                  <div>
                    <label htmlFor="gb-max" className="block text-xs text-[#57473C] mb-1">
                      收單上限
                    </label>
                    <input
                      id="gb-max"
                      type="number"
                      min={2}
                      max={1000}
                      required
                      value={maxQty}
                      onChange={(e) => setMaxQty(Number(e.target.value))}
                      className="w-full px-3 py-2 text-sm bg-white border border-[#DED0C0] rounded-lg tabular-nums"
                    />
                  </div>
                  <div>
                    <label htmlFor="gb-host-qty" className="block text-xs text-[#57473C] mb-1">
                      主揪自留份數
                    </label>
                    <input
                      id="gb-host-qty"
                      type="number"
                      min={1}
                      max={50}
                      required
                      value={hostQty}
                      onChange={(e) => setHostQty(Number(e.target.value))}
                      className="w-full px-3 py-2 text-sm bg-white border border-[#DED0C0] rounded-lg tabular-nums"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="gb-deadline" className="block text-xs text-[#57473C] mb-1">
                      預計結單日期
                    </label>
                    <input
                      id="gb-deadline"
                      type="date"
                      required
                      value={deadline}
                      onChange={(e) => setDeadline(e.target.value)}
                      className="w-full px-3 py-2 text-sm bg-white border border-[#DED0C0] rounded-lg tabular-nums"
                    />
                  </div>
                  <div>
                    <label htmlFor="gb-pickup" className="block text-xs text-[#57473C] mb-1">
                      取貨 / 寄送方式
                    </label>
                    <input
                      id="gb-pickup"
                      type="text"
                      required
                      maxLength={120}
                      value={pickupInfo}
                      onChange={(e) => setPickupInfo(e.target.value)}
                      className="w-full px-3 py-2 text-sm bg-white border border-[#DED0C0] rounded-lg"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="pt-2 flex items-center justify-end gap-3 border-t border-[#E6DACA]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 text-sm text-[#655346] hover:text-[#382B22] cursor-pointer"
            >
              取消
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-2.5 text-sm font-medium text-white bg-[#A25228] hover:bg-[#8C4520] disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
            >
              {submitting
                ? '同步雲端中...'
                : currentUser
                ? enableGroupBuy
                  ? '發布好物並開團'
                  : '發布好物推薦'
                : 'Google 登入並發布'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
