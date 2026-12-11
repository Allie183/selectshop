import React, { useEffect, useState } from 'react';
import { Upload, X } from 'lucide-react';
import { GoodFindItem, ProductCategory, SvgPreset } from '../types';

interface ShareModalProps {
  isOpen: boolean;
  defaultOpenAsGroupBuy: boolean;
  onClose: () => void;
  onCreateItem: (item: GoodFindItem) => void;
}

const CATEGORY_PRESET_MAP: Record<ProductCategory, SvgPreset> = {
  美妝保養: 'serum',
  生活小物: 'mug',
  療癒零食: 'cookie',
  居家香氛: 'diffuser',
};

export const ShareModal: React.FC<ShareModalProps> = ({
  isOpen,
  defaultOpenAsGroupBuy,
  onClose,
  onCreateItem,
}) => {
  const [title, setTitle] = useState('');
  const [brand, setBrand] = useState('');
  const [category, setCategory] = useState<ProductCategory>('美妝保養');
  const [recommender, setRecommender] = useState('我（主揪）');
  const [rating, setRating] = useState(5);
  const [regularPrice, setRegularPrice] = useState(680);
  const [variantsText, setVariantsText] = useState('標準款');
  const [recommendReason, setRecommendReason] = useState('');
  const [detailedReview, setDetailedReview] = useState('');
  const [uploadedImage, setUploadedImage] = useState<string | undefined>(undefined);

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
    }
  }, [isOpen, defaultOpenAsGroupBuy]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setUploadedImage(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const today = new Date().toISOString().slice(0, 10);
    const id = `item-${Date.now()}`;
    const variants = variantsText
      .split(/[,，、]/)
      .map((s) => s.trim())
      .filter(Boolean);
    const safeVariants = variants.length > 0 ? variants : ['標準款'];
    const safeRegular = Math.max(1, regularPrice);
    const safeGroup = Math.max(1, Math.min(safeRegular, groupPrice));
    const safeTarget = Math.max(2, targetQty);
    const safeMax = Math.max(safeTarget, maxQty);
    const safeHostQty = Math.min(Math.max(1, hostQty), safeMax);
    const cleanRecommender = recommender.trim() || '熱心團友';

    const newItem: GoodFindItem = {
      id,
      title: title.trim(),
      brand: brand.trim() || '私房選品',
      category,
      regularPrice: safeRegular,
      groupPrice: enableGroupBuy ? safeGroup : safeRegular,
      imageUrl: uploadedImage,
      svgPreset: CATEGORY_PRESET_MAP[category],
      recommendReason: recommendReason.trim(),
      detailedReview: detailedReview.trim() || recommendReason.trim(),
      rating,
      recommender: cleanRecommender,
      recommendedAt: today,
      likesCount: 1,
      variants: safeVariants,
      groupBuy: enableGroupBuy
        ? {
            id: `pool-${Date.now()}`,
            hostName: cleanRecommender,
            targetQty: safeTarget,
            maxQty: safeMax,
            deadline,
            pickupInfo: pickupInfo.trim() || '7-11 店到店 / 面交',
            shippingFreeThreshold: `滿 ${safeTarget} 份享團購價與免運`,
            tiers: [
              { minQty: 1, unitPrice: safeRegular, label: '單買原價' },
              { minQty: safeTarget, unitPrice: safeGroup, label: `滿 ${safeTarget} 份成團價` },
            ],
            participants: [
              {
                id: `p-${Date.now()}`,
                nickname: cleanRecommender,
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

    onCreateItem(newItem);
    // Reset fields
    setTitle('');
    setBrand('');
    setRecommendReason('');
    setDetailedReview('');
    setUploadedImage(undefined);
    onClose();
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
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="share-title" className="block text-xs font-medium text-[#57473C] mb-1">
                商品名稱 *
              </label>
              <input
                id="share-title"
                type="text"
                required
                maxLength={60}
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
                maxLength={40}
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
                onChange={(e) => setCategory(e.target.value as ProductCategory)}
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
                maxLength={24}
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
              maxLength={90}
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
              maxLength={400}
              placeholder="分享實際質地、口感、保存方式或為什麼推薦大家一起入手..."
              value={detailedReview}
              onChange={(e) => setDetailedReview(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-white border border-[#DED0C0] rounded-lg focus:outline-none focus:border-[#A25228]"
            />
          </div>

          {/* Optional Image Upload */}
          <div>
            <span className="block text-xs font-medium text-[#57473C] mb-1.5">
              商品實拍圖片（選填，未上傳將套用杏色選物手繪插畫卡）
            </span>
            <label className="flex items-center justify-center gap-2 px-4 py-3 border border-dashed border-[#CDB9A4] rounded-xl bg-[#F4EDE2]/60 hover:bg-[#F4EDE2] text-xs text-[#655346] cursor-pointer transition-colors">
              <Upload className="w-4 h-4 text-[#A25228]" />
              <span>{uploadedImage ? '已選擇實拍圖片（點擊可更換）' : '從裝置選擇商品圖片'}</span>
              <input type="file" accept="image/*" onChange={handleImageUpload} className="sr-only" />
            </label>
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
                      max={50}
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
                      max={100}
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
                      max={20}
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
              className="px-6 py-2.5 text-sm font-medium text-white bg-[#A25228] hover:bg-[#8C4520] rounded-lg transition-colors cursor-pointer"
            >
              {enableGroupBuy ? '發布好物並開團' : '發布好物推薦'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
