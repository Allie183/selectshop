import { useEffect, useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { GoodFindItem, GroupBuyParticipant, ProductCategory, SortOption } from './types';
import { INITIAL_ITEMS, getPoolTotalQty } from './data/initialItems';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { ProductCard } from './components/ProductCard';
import { GroupBuySection } from './components/GroupBuySection';
import { ItemDetailModal } from './components/ItemDetailModal';
import { ShareModal } from './components/ShareModal';
import { MyListDrawer } from './components/MyListDrawer';

const STORAGE_KEYS = {
  items: 'apricot_collective_items_v1',
  saved: 'apricot_collective_saved_v1',
  liked: 'apricot_collective_liked_v1',
};

const CATEGORIES: Array<'全部' | ProductCategory> = [
  '全部',
  '美妝保養',
  '生活小物',
  '療癒零食',
  '居家香氛',
];

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [items, setItems] = useState<GoodFindItem[]>(() =>
    loadFromStorage<GoodFindItem[]>(STORAGE_KEYS.items, INITIAL_ITEMS)
  );
  const [savedIds, setSavedIds] = useState<string[]>(() =>
    loadFromStorage<string[]>(STORAGE_KEYS.saved, ['item-apricot-serum'])
  );
  const [likedIds, setLikedIds] = useState<string[]>(() =>
    loadFromStorage<string[]>(STORAGE_KEYS.liked, [])
  );

  const [selectedCategory, setSelectedCategory] = useState<'全部' | ProductCategory>('全部');
  const [onlyGroupBuy, setOnlyGroupBuy] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortOption, setSortOption] = useState<SortOption>('popular');

  const [activeItemId, setActiveItemId] = useState<string | null>(null);
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [shareDefaultGroupBuy, setShareDefaultGroupBuy] = useState(false);
  const [isMyListOpen, setIsMyListOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.items, JSON.stringify(items));
    } catch {
      // Ignore storage quota errors
    }
  }, [items]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.saved, JSON.stringify(savedIds));
    } catch {
      // Ignore storage quota errors
    }
  }, [savedIds]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.liked, JSON.stringify(likedIds));
    } catch {
      // Ignore storage quota errors
    }
  }, [likedIds]);

  const activeItem = useMemo(
    () => items.find((i) => i.id === activeItemId) || null,
    [items, activeItemId]
  );

  const activePoolCount = useMemo(
    () => items.filter((i) => i.groupBuy !== null).length,
    [items]
  );

  const totalParticipantsQty = useMemo(
    () =>
      items.reduce(
        (sum, item) => sum + (item.groupBuy ? getPoolTotalQty(item.groupBuy) : 0),
        0
      ),
    [items]
  );

  const userJoinedCount = useMemo(
    () =>
      items.reduce((count, item) => {
        if (!item.groupBuy) return count;
        return count + item.groupBuy.participants.filter((p) => p.isCurrentUser).length;
      }, 0),
    [items]
  );

  const filteredItems = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const list = items.filter((item) => {
      if (selectedCategory !== '全部' && item.category !== selectedCategory) return false;
      if (onlyGroupBuy && !item.groupBuy) return false;
      if (query) {
        const haystack = `${item.title} ${item.brand} ${item.recommendReason} ${item.recommender}`.toLowerCase();
        if (!haystack.includes(query)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortOption === 'popular') {
        const likesA = a.likesCount + (likedIds.includes(a.id) ? 1 : 0);
        const likesB = b.likesCount + (likedIds.includes(b.id) ? 1 : 0);
        return likesB - likesA;
      }
      if (sortOption === 'almost-reached') {
        const ratioA = a.groupBuy ? getPoolTotalQty(a.groupBuy) / a.groupBuy.targetQty : -1;
        const ratioB = b.groupBuy ? getPoolTotalQty(b.groupBuy) / b.groupBuy.targetQty : -1;
        return ratioB - ratioA;
      }
      if (sortOption === 'newest') {
        return b.recommendedAt.localeCompare(a.recommendedAt);
      }
      const priceA = a.groupBuy ? a.groupPrice : a.regularPrice;
      const priceB = b.groupBuy ? b.groupPrice : b.regularPrice;
      return priceA - priceB;
    });
  }, [items, selectedCategory, onlyGroupBuy, searchQuery, sortOption, likedIds]);

  const handleToggleSave = (id: string) => {
    setSavedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleToggleLike = (id: string) => {
    setLikedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleJoinGroupBuy = (
    itemId: string,
    participant: Omit<GroupBuyParticipant, 'id' | 'joinedAt'>
  ) => {
    const today = new Date().toISOString().slice(0, 10);
    setItems((prev) =>
      prev.map((item) => {
        if (item.id !== itemId || !item.groupBuy) return item;
        const newParticipant: GroupBuyParticipant = {
          ...participant,
          id: `p-${Date.now()}`,
          joinedAt: today,
        };
        return {
          ...item,
          groupBuy: {
            ...item.groupBuy,
            participants: [...item.groupBuy.participants, newParticipant],
          },
        };
      })
    );
  };

  const handleLeaveGroupBuy = (itemId: string, participantId: string) => {
    setItems((prev) =>
      prev.map((item) => {
        if (item.id !== itemId || !item.groupBuy) return item;
        const nextParticipants = item.groupBuy.participants.filter((p) => p.id !== participantId);
        return {
          ...item,
          groupBuy:
            nextParticipants.length === 0 && item.groupBuy.isHostCurrentUser
              ? null
              : {
                  ...item.groupBuy,
                  participants: nextParticipants,
                },
        };
      })
    );
  };

  const handleUpdateOrderQty = (itemId: string, participantId: string, newQty: number) => {
    setItems((prev) =>
      prev.map((item) => {
        if (item.id !== itemId || !item.groupBuy) return item;
        return {
          ...item,
          groupBuy: {
            ...item.groupBuy,
            participants: item.groupBuy.participants.map((p) =>
              p.id === participantId ? { ...p, quantity: newQty } : p
            ),
          },
        };
      })
    );
  };

  const handleCreatePoolForItem = (
    itemId: string,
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
  ) => {
    const today = new Date().toISOString().slice(0, 10);
    setItems((prev) =>
      prev.map((item) => {
        if (item.id !== itemId) return item;
        return {
          ...item,
          groupPrice: poolConfig.groupPrice,
          groupBuy: {
            id: `pool-${Date.now()}`,
            hostName: poolConfig.hostName,
            targetQty: poolConfig.targetQty,
            maxQty: poolConfig.maxQty,
            deadline: poolConfig.deadline,
            pickupInfo: poolConfig.pickupInfo,
            shippingFreeThreshold: `滿 ${poolConfig.targetQty} 份享成團優惠`,
            tiers: [
              { minQty: 1, unitPrice: item.regularPrice, label: '單買原價' },
              {
                minQty: poolConfig.targetQty,
                unitPrice: poolConfig.groupPrice,
                label: `滿 ${poolConfig.targetQty} 份成團價`,
              },
            ],
            participants: [
              {
                id: `p-${Date.now()}`,
                nickname: poolConfig.hostName,
                quantity: poolConfig.hostQty,
                variant: poolConfig.hostVariant,
                deliveryMethod: poolConfig.deliveryMethod,
                joinedAt: today,
                isCurrentUser: true,
              },
            ],
            isHostCurrentUser: true,
          },
        };
      })
    );
  };

  const handleCreateNewItem = (newItem: GoodFindItem) => {
    setItems((prev) => [newItem, ...prev]);
    setSelectedCategory('全部');
    setOnlyGroupBuy(false);
  };

  const handleResetDemo = () => {
    setItems(INITIAL_ITEMS);
    setSavedIds(['item-apricot-serum']);
    setLikedIds([]);
  };

  const openShareModal = (asGroupBuy: boolean) => {
    setShareDefaultGroupBuy(asGroupBuy);
    setIsShareOpen(true);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FBF8F3] text-[#382B22]">
      <Header
        joinedCount={userJoinedCount}
        savedCount={savedIds.length}
        onOpenMyList={() => setIsMyListOpen(true)}
        onOpenShare={openShareModal}
      />

      <main className="flex-1">
        <HeroSection
          activePoolCount={activePoolCount}
          totalParticipantsQty={totalParticipantsQty}
          totalItemsCount={items.length}
          onExploreCatalog={() => {
            document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
          }}
          onOpenShare={() => openShareModal(false)}
        />

        {/* Curated Catalog Section */}
        <section id="catalog" className="max-w-[1200px] mx-auto px-6 py-14">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
            <div>
              <p className="text-xs tracking-widest text-[#756254] mb-2">CURATED COLLECTION</p>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#382B22]">
                好物推薦選品牆
              </h2>
            </div>

            {/* Mobile quick entry to My List */}
            <div className="flex md:hidden items-center gap-3">
              <button
                type="button"
                onClick={() => setIsMyListOpen(true)}
                className="px-3.5 py-2 text-xs font-medium text-[#382B22] bg-[#F4EDE2] border border-[#E6DACA] rounded-lg tabular-nums cursor-pointer"
              >
                我的清單 ({userJoinedCount + savedIds.length})
              </button>
              <button
                type="button"
                onClick={() => openShareModal(false)}
                className="px-3.5 py-2 text-xs font-medium text-[#382B22] bg-white border border-[#E6DACA] rounded-lg cursor-pointer"
              >
                分享好物
              </button>
            </div>
          </div>

          {/* Interactive Filter & Search Toolbar */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-8 border-b border-[#E6DACA]">
            {/* Category Segmented Buttons */}
            <div
              className="flex flex-wrap items-center gap-1.5 p-1 bg-[#F4EDE2] rounded-xl self-start"
              role="group"
              aria-label="好物分類篩選"
            >
              {CATEGORIES.map((category) => {
                const isActive = selectedCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => setSelectedCategory(category)}
                    className={`px-3.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isActive
                        ? 'bg-white text-[#382B22] shadow-sm'
                        : 'text-[#655346] hover:text-[#382B22]'
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>

            {/* Search, Group-buy Toggle, Sort */}
            <div className="flex flex-wrap items-center gap-3">
              <div className="relative flex-1 sm:flex-none sm:w-56">
                <Search className="w-4 h-4 text-[#8D7B6D] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="搜尋美妝、零食、品牌..."
                  aria-label="搜尋好物推薦"
                  className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-[#E0D2C0] rounded-lg text-[#382B22] placeholder:text-[#8D7B6D] focus:outline-none focus:border-[#A25228]"
                />
              </div>

              <button
                type="button"
                onClick={() => setOnlyGroupBuy((prev) => !prev)}
                className={`px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  onlyGroupBuy
                    ? 'bg-[#A25228] text-white border-[#A25228]'
                    : 'bg-white text-[#57473C] border-[#E0D2C0] hover:border-[#C5B19B]'
                }`}
              >
                只看可跟團
              </button>

              <select
                value={sortOption}
                onChange={(e) => setSortOption(e.target.value as SortOption)}
                aria-label="排序方式"
                className="px-3 py-2 text-xs bg-white border border-[#E0D2C0] rounded-lg text-[#382B22] focus:outline-none focus:border-[#A25228] cursor-pointer"
              >
                <option value="popular">推薦熱度優先</option>
                <option value="almost-reached">即將成團優先</option>
                <option value="newest">最新分享</option>
                <option value="price-asc">價格低到高</option>
              </select>
            </div>
          </div>

          {/* 3-Column Product Grid */}
          {filteredItems.length === 0 ? (
            <div className="py-16 text-center bg-[#F4EDE2]/50 border border-[#E6DACA] rounded-xl mt-8">
              <p className="text-base font-medium text-[#382B22]">找不到符合條件的好物</p>
              <p className="mt-1 text-sm text-[#756254]">
                試著清除關鍵字或切換分類，或由你分享第一筆推薦！
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('全部');
                  setOnlyGroupBuy(false);
                  setSearchQuery('');
                }}
                className="mt-4 px-4 py-2 text-xs font-medium text-[#382B22] bg-white border border-[#DED0C0] rounded-lg cursor-pointer"
              >
                重設篩選條件
              </button>
            </div>
          ) : (
            <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
              {filteredItems.map((item) => (
                <ProductCard
                  key={item.id}
                  item={item}
                  isSaved={savedIds.includes(item.id)}
                  isLiked={likedIds.includes(item.id)}
                  onToggleSave={handleToggleSave}
                  onToggleLike={handleToggleLike}
                  onSelectItem={(selected) => setActiveItemId(selected.id)}
                />
              ))}
            </div>
          )}
        </section>

        {/* Dedicated Group Buy Section */}
        <GroupBuySection
          items={items}
          onSelectItem={(selected) => setActiveItemId(selected.id)}
          onOpenStartPool={() => openShareModal(true)}
        />
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="bg-[#FBF8F3] border-t border-[#E6DACA] py-10">
        <div className="max-w-[1200px] mx-auto px-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#756254]">
          <div>
            <span className="font-display text-base font-semibold text-[#382B22] mr-3">
              杏日選物
            </span>
            <span>Apricot Collective · 日常好物分享與友善湊單空間</span>
          </div>
          <div className="flex items-center gap-6">
            <a href="#catalog" className="hover:text-[#382B22] transition-colors">
              好物選品牆
            </a>
            <a href="#group-buys" className="hover:text-[#382B22] transition-colors">
              揪團湊單
            </a>
            <button
              type="button"
              onClick={() => setIsMyListOpen(true)}
              className="hover:text-[#382B22] transition-colors cursor-pointer"
            >
              我的跟團清單
            </button>
          </div>
        </div>
      </footer>

      {/* Modals & Drawers */}
      <ItemDetailModal
        item={activeItem}
        isSaved={activeItem ? savedIds.includes(activeItem.id) : false}
        isLiked={activeItem ? likedIds.includes(activeItem.id) : false}
        onClose={() => setActiveItemId(null)}
        onToggleSave={handleToggleSave}
        onToggleLike={handleToggleLike}
        onJoinGroupBuy={handleJoinGroupBuy}
        onLeaveGroupBuy={handleLeaveGroupBuy}
        onCreatePoolForItem={handleCreatePoolForItem}
      />

      <ShareModal
        isOpen={isShareOpen}
        defaultOpenAsGroupBuy={shareDefaultGroupBuy}
        onClose={() => setIsShareOpen(false)}
        onCreateItem={handleCreateNewItem}
      />

      <MyListDrawer
        isOpen={isMyListOpen}
        items={items}
        savedIds={savedIds}
        onClose={() => setIsMyListOpen(false)}
        onSelectItem={(selected) => setActiveItemId(selected.id)}
        onUpdateOrderQty={handleUpdateOrderQty}
        onLeaveGroupBuy={handleLeaveGroupBuy}
        onToggleSave={handleToggleSave}
        onResetDemo={handleResetDemo}
      />
    </div>
  );
}
