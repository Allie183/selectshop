import { useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { LogIn, LogOut, Search } from 'lucide-react';
import { auth, signInWithGoogle, signOutUser } from './firebase';
import { GoodFindItem, GroupBuyParticipant, ProductCategory, SortOption } from './types';
import { getPoolTotalQty } from './data/initialItems';
import {
  createGoodFindItemInCloud,
  ensureUserProfile,
  joinGroupBuyInCloud,
  type JoinedOrderRecord,
  leaveGroupBuyInCloud,
  openPoolForItemInCloud,
  seedInitialCatalog,
  subscribePublicItems,
  subscribeUserPrivateData,
  toggleLikeItemInCloud,
  toggleSaveItemInCloud,
  updateOrderQuantityInCloud,
} from './services/firestoreStore';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { ProductCard } from './components/ProductCard';
import { GroupBuySection } from './components/GroupBuySection';
import { ItemDetailModal } from './components/ItemDetailModal';
import { ShareModal } from './components/ShareModal';
import { MyListDrawer } from './components/MyListDrawer';

const CATEGORIES: Array<'全部' | ProductCategory> = [
  '全部',
  '美妝保養',
  '生活小物',
  '療癒零食',
  '居家香氛',
];

export default function App() {
  const [authReady, setAuthReady] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  const [items, setItems] = useState<GoodFindItem[]>([]);
  const [itemsLoading, setItemsLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);

  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [likedIds, setLikedIds] = useState<string[]>([]);
  const [joinedOrders, setJoinedOrders] = useState<JoinedOrderRecord[]>([]);

  const [selectedCategory, setSelectedCategory] = useState<'全部' | ProductCategory>('全部');
  const [onlyGroupBuy, setOnlyGroupBuy] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortOption, setSortOption] = useState<SortOption>('popular');

  const [activeItemId, setActiveItemId] = useState<string | null>(null);
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [shareDefaultGroupBuy, setShareDefaultGroupBuy] = useState(false);
  const [isMyListOpen, setIsMyListOpen] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);

  // Auth Readiness Gate
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      setAuthReady(true);
      if (user) {
        try {
          await ensureUserProfile(user);
        } catch (err) {
          setSyncError(err instanceof Error ? err.message : '登入資料同步失敗');
        }
      } else {
        setSavedIds([]);
        setLikedIds([]);
        setJoinedOrders([]);
      }
    });
    return unsubscribe;
  }, []);

  // Subscribe to public community items catalog
  useEffect(() => {
    const unsubscribe = subscribePublicItems(
      (cloudItems) => {
        setItems(cloudItems);
        setItemsLoading(false);
      },
      (err) => {
        setSyncError(err.message);
        setItemsLoading(false);
      }
    );
    return unsubscribe;
  }, []);

  // Subscribe to user's private saved, liked, and joined collections once auth is ready
  useEffect(() => {
    if (!authReady || !currentUser) return;
    const unsubscribe = subscribeUserPrivateData(currentUser.uid, {
      onSaved: setSavedIds,
      onLikes: setLikedIds,
      onJoined: setJoinedOrders,
      onError: (err) => setSyncError(err.message),
    });
    return unsubscribe;
  }, [authReady, currentUser]);

  const handleRequestSignIn = async (): Promise<User | null> => {
    setSyncError(null);
    try {
      const cred = await signInWithGoogle();
      return cred.user;
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      if (!msg.includes('popup-closed-by-user')) {
        setSyncError('Google 登入未完成，請確認瀏覽器未封鎖彈出視窗。');
      }
      return null;
    }
  };

  const handleSignOut = async () => {
    await signOutUser();
  };

  const handleSeedInitial = async () => {
    if (seeding) return;
    setSyncError(null);
    setSeeding(true);
    try {
      let user = currentUser;
      if (!user) {
        user = await handleRequestSignIn();
        if (!user) {
          setSeeding(false);
          return;
        }
      }
      await seedInitialCatalog(user.uid);
    } catch (err) {
      setSyncError(err instanceof Error ? err.message : '載入示範資料失敗');
    } finally {
      setSeeding(false);
    }
  };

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
        (sum, item) => sum + (item.groupBuy ? getPoolTotalQty(item.groupBuy, item.totalPoolQty) : 0),
        0
      ),
    [items]
  );

  const filteredItems = useMemo(() => {
    const queryText = searchQuery.trim().toLowerCase();
    const list = items.filter((item) => {
      if (selectedCategory !== '全部' && item.category !== selectedCategory) return false;
      if (onlyGroupBuy && !item.groupBuy) return false;
      if (queryText) {
        const haystack =
          `${item.title} ${item.brand} ${item.recommendReason} ${item.recommender}`.toLowerCase();
        if (!haystack.includes(queryText)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortOption === 'popular') {
        return b.likesCount - a.likesCount;
      }
      if (sortOption === 'almost-reached') {
        const ratioA = a.groupBuy
          ? getPoolTotalQty(a.groupBuy, a.totalPoolQty) / a.groupBuy.targetQty
          : -1;
        const ratioB = b.groupBuy
          ? getPoolTotalQty(b.groupBuy, b.totalPoolQty) / b.groupBuy.targetQty
          : -1;
        return ratioB - ratioA;
      }
      if (sortOption === 'newest') {
        return b.recommendedAt.localeCompare(a.recommendedAt);
      }
      const priceA = a.groupBuy ? a.groupPrice : a.regularPrice;
      const priceB = b.groupBuy ? b.groupPrice : b.regularPrice;
      return priceA - priceB;
    });
  }, [items, selectedCategory, onlyGroupBuy, searchQuery, sortOption]);

  const handleToggleSave = async (itemId: string) => {
    let user = currentUser;
    if (!user) {
      user = await handleRequestSignIn();
      if (!user) return;
    }
    const currentlySaved = savedIds.includes(itemId);
    await toggleSaveItemInCloud(user.uid, itemId, currentlySaved);
  };

  const handleToggleLike = async (itemId: string) => {
    let user = currentUser;
    if (!user) {
      user = await handleRequestSignIn();
      if (!user) return;
    }
    const currentlyLiked = likedIds.includes(itemId);
    await toggleLikeItemInCloud(user.uid, itemId, currentlyLiked);
  };

  const handleJoinGroupBuy = async (
    item: GoodFindItem,
    participant: Omit<GroupBuyParticipant, 'id' | 'joinedAt'>
  ) => {
    let user = currentUser;
    if (!user) {
      user = await handleRequestSignIn();
      if (!user) return;
    }
    const existingOrder = joinedOrders.find((o) => o.itemId === item.id);
    await joinGroupBuyInCloud(user.uid, item, existingOrder, participant);
  };

  const handleLeaveGroupBuy = async (
    itemId: string,
    participantId: string,
    oldQty: number
  ) => {
    if (!currentUser) return;
    await leaveGroupBuyInCloud(currentUser.uid, itemId, participantId, oldQty);
  };

  const handleUpdateOrderQty = async (
    itemId: string,
    participantId: string,
    oldQty: number,
    newQty: number
  ) => {
    if (!currentUser) return;
    await updateOrderQuantityInCloud(currentUser.uid, itemId, participantId, oldQty, newQty);
  };

  const handleCreatePoolForItem = async (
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
  ) => {
    let user = currentUser;
    if (!user) {
      user = await handleRequestSignIn();
      if (!user) return;
    }
    await openPoolForItemInCloud(user.uid, item, poolConfig);
  };

  const handleCreateNewItem = async (newItem: GoodFindItem) => {
    let user = currentUser;
    if (!user) {
      user = await handleRequestSignIn();
      if (!user) return;
    }
    await createGoodFindItemInCloud(user.uid, newItem);
    setSelectedCategory('全部');
    setOnlyGroupBuy(false);
  };

  const openShareModal = (asGroupBuy: boolean) => {
    setShareDefaultGroupBuy(asGroupBuy);
    setIsShareOpen(true);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FBF8F3] text-[#382B22]">
      <Header
        joinedCount={joinedOrders.length}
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

            {/* Account & Mobile Quick Actions */}
            <div className="flex flex-wrap items-center gap-3">
              {authReady && (
                currentUser ? (
                  <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-[#F4EDE2] border border-[#E6DACA] rounded-lg text-xs text-[#382B22]">
                    <span className="truncate max-w-[140px]">
                      {currentUser.displayName || currentUser.email}
                    </span>
                    <span aria-hidden="true" className="text-[#B8A594]">·</span>
                    <button
                      type="button"
                      onClick={handleSignOut}
                      className="inline-flex items-center gap-1 text-[#756254] hover:text-[#382B22] cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>登出</span>
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={handleRequestSignIn}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#382B22] bg-[#F4EDE2] hover:bg-[#EAE0D0] border border-[#E6DACA] rounded-lg cursor-pointer"
                  >
                    <LogIn className="w-3.5 h-3.5 text-[#A25228]" />
                    <span>Google 登入同步</span>
                  </button>
                )
              )}

              <button
                type="button"
                onClick={() => setIsMyListOpen(true)}
                className="md:hidden px-3.5 py-2 text-xs font-medium text-[#382B22] bg-[#F4EDE2] border border-[#E6DACA] rounded-lg tabular-nums cursor-pointer"
              >
                我的清單 ({joinedOrders.length + savedIds.length})
              </button>
            </div>
          </div>

          {syncError && (
            <div className="mb-6 p-3.5 rounded-xl bg-[#FDF2EE] border border-[#E6B8A8] text-xs text-[#8C4520] flex items-center justify-between gap-3">
              <span>{syncError}</span>
              <button
                type="button"
                onClick={() => setSyncError(null)}
                className="underline cursor-pointer shrink-0"
              >
                關閉
              </button>
            </div>
          )}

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

          {/* Loading / Empty / 3-Column Product Grid */}
          {itemsLoading ? (
            <div className="py-16 text-center text-sm text-[#756254]">
              正在從雲端載入精選好物與最新揪團進度...
            </div>
          ) : items.length === 0 ? (
            <div className="py-14 px-6 text-center bg-[#F4EDE2]/70 border border-[#E6DACA] rounded-xl mt-8 space-y-4">
              <p className="text-base font-semibold text-[#382B22]">
                雲端選品資料庫已就緒，目前尚未有商品紀錄
              </p>
              <p className="text-sm text-[#655346] max-w-lg mx-auto">
                您可以一鍵匯入 6 筆精選杏色奶茶選物與揪團範例到雲端，或是立即分享第一筆私藏推薦！
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                <button
                  type="button"
                  disabled={seeding}
                  onClick={handleSeedInitial}
                  className="px-5 py-2.5 text-xs font-medium text-white bg-[#A25228] hover:bg-[#8C4520] disabled:opacity-60 rounded-lg cursor-pointer"
                >
                  {seeding
                    ? '匯入雲端中...'
                    : currentUser
                    ? '匯入 6 筆精選好物範例'
                    : 'Google 登入並匯入 6 筆精選範例'}
                </button>
                <button
                  type="button"
                  onClick={() => openShareModal(true)}
                  className="px-5 py-2.5 text-xs font-medium text-[#382B22] bg-white border border-[#DED0C0] rounded-lg cursor-pointer"
                >
                  直接新增我的推薦
                </button>
              </div>
            </div>
          ) : filteredItems.length === 0 ? (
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
            <span>Apricot Collective · 雲端同步好物分享與友善湊單空間</span>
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
        currentUser={currentUser}
        isSaved={activeItem ? savedIds.includes(activeItem.id) : false}
        isLiked={activeItem ? likedIds.includes(activeItem.id) : false}
        onClose={() => setActiveItemId(null)}
        onRequestSignIn={handleRequestSignIn}
        onToggleSave={handleToggleSave}
        onToggleLike={handleToggleLike}
        onJoinGroupBuy={handleJoinGroupBuy}
        onLeaveGroupBuy={handleLeaveGroupBuy}
        onCreatePoolForItem={handleCreatePoolForItem}
      />

      <ShareModal
        isOpen={isShareOpen}
        defaultOpenAsGroupBuy={shareDefaultGroupBuy}
        currentUser={currentUser}
        onClose={() => setIsShareOpen(false)}
        onRequestSignIn={handleRequestSignIn}
        onCreateItem={handleCreateNewItem}
      />

      <MyListDrawer
        isOpen={isMyListOpen}
        currentUser={currentUser}
        items={items}
        joinedOrders={joinedOrders}
        savedIds={savedIds}
        onClose={() => setIsMyListOpen(false)}
        onSignIn={handleRequestSignIn}
        onSignOut={handleSignOut}
        onSelectItem={(selected) => setActiveItemId(selected.id)}
        onUpdateOrderQty={handleUpdateOrderQty}
        onLeaveGroupBuy={handleLeaveGroupBuy}
        onToggleSave={handleToggleSave}
      />
    </div>
  );
}
