import { GoodFindItem, GroupBuyPool } from '../types';

export const INITIAL_ITEMS: GoodFindItem[] = [
  {
    id: 'item-apricot-serum',
    title: '杏桃角鯊烷彈潤修護精華 30ml',
    brand: 'Botanicals Lab',
    category: '美妝保養',
    regularPrice: 1180,
    groupPrice: 860,
    imageUrl: `${import.meta.env.BASE_URL}src/assets/images/beauty_apricot_serum_1796956925143.jpg`,
    svgPreset: 'serum',
    recommendReason: '換季乾燥肌救星！一滴吸收不黏膩，隔天起床臉頰透出自然奶油光澤。',
    detailedReview:
      '觀望這瓶植萃修護油很久了，質地介於精華水與輕油之間，混合一滴進日常乳液裡剛剛好。淡淡的天然杏桃籽油香氣很舒壓，連續使用兩週後鼻翼脫皮改善非常有感。這次找大家一起湊 10 瓶原廠團購組，每瓶直接現省 NT$320 還免國際運費。',
    rating: 4.9,
    recommender: '林小杏',
    recommendedAt: '2026-12-08',
    likesCount: 42,
    variants: ['30ml 單瓶標準裝', '30ml 溫潤敏感肌配方'],
    groupBuy: {
      id: 'pool-serum-01',
      hostName: '林小杏',
      targetQty: 10,
      maxQty: 15,
      deadline: '2026-12-18',
      pickupInfo: '台北中山面交 / 7-11 賣貨便 $38',
      shippingFreeThreshold: '成團即享品牌免運直送',
      tiers: [
        { minQty: 1, unitPrice: 1180, label: '單買原價' },
        { minQty: 5, unitPrice: 940, label: '滿 5 瓶 8 折' },
        { minQty: 10, unitPrice: 860, label: '滿 10 瓶 73 折免運' },
      ],
      participants: [
        {
          id: 'p-101',
          nickname: '林小杏',
          quantity: 2,
          variant: '30ml 單瓶標準裝',
          deliveryMethod: '台北中山面交',
          joinedAt: '2026-12-08',
        },
        {
          id: 'p-102',
          nickname: '蘇奶霜',
          quantity: 3,
          variant: '30ml 溫潤敏感肌配方',
          deliveryMethod: '7-11 店到店',
          joinedAt: '2026-12-09',
        },
        {
          id: 'p-103',
          nickname: '陳栗子',
          quantity: 2,
          variant: '30ml 單瓶標準裝',
          deliveryMethod: '7-11 店到店',
          joinedAt: '2026-12-10',
        },
      ],
    },
  },
  {
    id: 'item-milktea-lip',
    title: '絲絨柔霧奶茶唇膏雙色組',
    brand: 'Maison Velours',
    category: '美妝保養',
    regularPrice: 820,
    groupPrice: 640,
    imageUrl: `${import.meta.env.BASE_URL}src/assets/images/beauty_milktea_lip_1796956925884.jpg`,
    svgPreset: 'lip',
    recommendReason: '黃皮擦也超顯白的溫柔烤奶茶與霧杏色，霧面卻完全不顯唇紋。',
    detailedReview:
      '01 玫瑰奶凍單擦就有好氣色，02 乾燥杏仁疊擦在唇中超級高級！膏體滑順到像融化的牛奶糖，喝熱拿鐵也不太斑駁。官方買五支以上有沙龍級折扣，目前已湊到 4 支，再一位朋友就能以 NT$640 成團。',
    rating: 4.8,
    recommender: '許焦糖',
    recommendedAt: '2026-12-07',
    likesCount: 38,
    variants: ['01 玫瑰烤奶', '02 暖霧杏仁'],
    groupBuy: {
      id: 'pool-lip-02',
      hostName: '許焦糖',
      targetQty: 5,
      maxQty: 12,
      deadline: '2026-12-15',
      pickupInfo: '新北板橋面交 / 全家好賣+',
      shippingFreeThreshold: '滿 5 支免官網境內運費',
      tiers: [
        { minQty: 1, unitPrice: 820, label: '官網單支原價' },
        { minQty: 5, unitPrice: 640, label: '滿 5 支團購價' },
      ],
      participants: [
        {
          id: 'p-201',
          nickname: '許焦糖',
          quantity: 2,
          variant: '02 暖霧杏仁',
          deliveryMethod: '新北板橋面交',
          joinedAt: '2026-12-07',
        },
        {
          id: 'p-202',
          nickname: '周伯爵',
          quantity: 1,
          variant: '01 玫瑰烤奶',
          deliveryMethod: '全家店到店',
          joinedAt: '2026-12-09',
        },
        {
          id: 'p-203',
          nickname: '張燕麥',
          quantity: 1,
          variant: '02 暖霧杏仁',
          deliveryMethod: '全家店到店',
          joinedAt: '2026-12-10',
        },
      ],
    },
  },
  {
    id: 'item-hojicha-cookies',
    title: '京都宇治焙茶焦糖奶油夾心酥（8 入盒）',
    brand: 'Kyo-Bancha Bakehouse',
    category: '療癒零食',
    regularPrice: 540,
    groupPrice: 395,
    imageUrl: `${import.meta.env.BASE_URL}src/assets/images/snack_hojicha_cookies_1796956926477.jpg`,
    svgPreset: 'cookie',
    recommendReason: '微苦焙茶餅乾配上濃厚焦糖奶霜，配無糖紅茶根本辦公室下午茶天花板。',
    detailedReview:
      '上次去京都帶回來的伴手禮，全辦公室吃完立刻問什麼時候再開團！餅乾體酥鬆帶有炭焙茶香，夾心甜度克制不膩口。直接從日本空運拼箱回來，湊滿 12 盒就能把高額空運費平攤下來，單盒只要 NT$395。',
    rating: 5.0,
    recommender: '吳焙茶',
    recommendedAt: '2026-12-09',
    likesCount: 64,
    variants: ['京都焙茶焦糖（8入）', '綜合焙茶＋濃抹茶（8入）'],
    groupBuy: {
      id: 'pool-cookie-03',
      hostName: '吳焙茶',
      targetQty: 12,
      maxQty: 20,
      deadline: '2026-12-16',
      pickupInfo: '台北大安面交 / 7-11 常溫店到店',
      shippingFreeThreshold: '滿 12 盒平攤日本空運費完成',
      tiers: [
        { minQty: 1, unitPrice: 540, label: '單買含運價' },
        { minQty: 8, unitPrice: 430, label: '滿 8 盒拼箱價' },
        { minQty: 12, unitPrice: 395, label: '滿 12 盒空運最優惠' },
      ],
      participants: [
        {
          id: 'p-301',
          nickname: '吳焙茶',
          quantity: 3,
          variant: '京都焙茶焦糖（8入）',
          deliveryMethod: '台北大安面交',
          joinedAt: '2026-12-09',
        },
        {
          id: 'p-302',
          nickname: '黃布丁',
          quantity: 3,
          variant: '綜合焙茶＋濃抹茶（8入）',
          deliveryMethod: '7-11 店到店',
          joinedAt: '2026-12-09',
        },
        {
          id: 'p-303',
          nickname: '鄭拿鐵',
          quantity: 2,
          variant: '京都焙茶焦糖（8入）',
          deliveryMethod: '台北大安面交',
          joinedAt: '2026-12-10',
        },
      ],
    },
  },
  {
    id: 'item-oatmeal-mug',
    title: '手捏窯變燕麥斑點馬克杯（附梣木杯墊）',
    brand: 'Kiln & Grain 陶作室',
    category: '生活小物',
    regularPrice: 780,
    groupPrice: 590,
    imageUrl: `${import.meta.env.BASE_URL}src/assets/images/daily_oatmeal_mug_1796956927448.jpg`,
    svgPreset: 'mug',
    recommendReason: '厚實溫潤的握感與奶油鐵點釉色，每天早晨泡一杯熱燕麥拿鐵都覺得被療癒。',
    detailedReview:
      '陶藝工作室手工拉坯的 320ml 常用容量，杯口收邊圓潤不刮唇，搭配專屬實木墊放在書桌上超有儀式感。這一團已經順利達標 6 個成團了，工作室說 10 個以內都可以用同一批窯燒出貨，現在跟團可以直接鎖定團購價！',
    rating: 4.9,
    recommender: '葉陶陶',
    recommendedAt: '2026-12-05',
    likesCount: 51,
    variants: ['燕麥斑點釉（附木墊）', '暖米白素釉（附木墊）'],
    groupBuy: {
      id: 'pool-mug-04',
      hostName: '葉陶陶',
      targetQty: 6,
      maxQty: 10,
      deadline: '2026-12-14',
      pickupInfo: '新竹竹北面交 / 黑貓防撞宅配',
      shippingFreeThreshold: '已達成團免運門檻',
      tiers: [
        { minQty: 1, unitPrice: 780, label: '工作室定價' },
        { minQty: 6, unitPrice: 590, label: '6 件成團價（已達標）' },
      ],
      participants: [
        {
          id: 'p-401',
          nickname: '葉陶陶',
          quantity: 2,
          variant: '燕麥斑點釉（附木墊）',
          deliveryMethod: '新竹竹北面交',
          joinedAt: '2026-12-05',
        },
        {
          id: 'p-402',
          nickname: '蔡可可',
          quantity: 2,
          variant: '燕麥斑點釉（附木墊）',
          deliveryMethod: '黑貓宅配',
          joinedAt: '2026-12-06',
        },
        {
          id: 'p-403',
          nickname: '劉米粒',
          quantity: 2,
          variant: '暖米白素釉（附木墊）',
          deliveryMethod: '黑貓宅配',
          joinedAt: '2026-12-08',
        },
      ],
    },
  },
  {
    id: 'item-morning-care-set',
    title: '杏桃燕麥護手霜＆午後茶點暖心禮盒',
    brand: 'Apricot Table',
    category: '生活小物',
    regularPrice: 920,
    groupPrice: 720,
    imageUrl: `${import.meta.env.BASE_URL}src/assets/images/hero_apricot_editorial_1796956924791.jpg`,
    svgPreset: 'tote',
    recommendReason: '護手霜＋手工海鹽奶油酥＋牛皮緞帶禮盒一次打包，交換禮物或犒賞自己都零失誤。',
    detailedReview:
      '裡面有 50g 磨砂玻璃罐裝的杏桃燕麥護手霜，滋潤但不沾鍵盤；搭配四塊法國發酵奶油手工餅乾。原價將近千元，我們湊 6 盒就能談到企業級 78 折優惠，目前只差最後 1 盒就成團！',
    rating: 4.9,
    recommender: '林小杏',
    recommendedAt: '2026-12-10',
    likesCount: 57,
    variants: ['杏桃燕麥經典組', '伯爵紅茶蜂蜜組'],
    groupBuy: {
      id: 'pool-set-05',
      hostName: '林小杏',
      targetQty: 6,
      maxQty: 12,
      deadline: '2026-12-17',
      pickupInfo: '台北信義面交 / 7-11 賣貨便',
      shippingFreeThreshold: '滿 6 盒免台灣本島宅配費',
      tiers: [
        { minQty: 1, unitPrice: 920, label: '單盒零售價' },
        { minQty: 6, unitPrice: 720, label: '滿 6 盒 78 折免運' },
      ],
      participants: [
        {
          id: 'p-501',
          nickname: '林小杏',
          quantity: 2,
          variant: '杏桃燕麥經典組',
          deliveryMethod: '台北信義面交',
          joinedAt: '2026-12-10',
        },
        {
          id: 'p-502',
          nickname: '高麥片',
          quantity: 2,
          variant: '伯爵紅茶蜂蜜組',
          deliveryMethod: '7-11 店到店',
          joinedAt: '2026-12-10',
        },
        {
          id: 'p-503',
          nickname: '楊布蕾',
          quantity: 1,
          variant: '杏桃燕麥經典組',
          deliveryMethod: '台北信義面交',
          joinedAt: '2026-12-10',
        },
      ],
    },
  },
  {
    id: 'item-chamomile-diffuser',
    title: '洋甘菊與白檀肋紋居家擴香 180ml',
    brand: 'Serene Home',
    category: '居家香氛',
    regularPrice: 1050,
    groupPrice: 820,
    imageUrl: `${import.meta.env.BASE_URL}src/assets/images/daily_amber_diffuser_1796956926325.jpg`,
    svgPreset: 'diffuser',
    recommendReason: '下班一開門聞到的溫柔洋甘菊木質調，淡淡像剛曬過太陽的棉被一樣安心。',
    detailedReview:
      '很多擴香剛開瓶會有一股刺鼻酒精味，但這瓶前調是清甜的羅馬洋甘菊，尾韻慢慢轉成溫暖的檀木與白茶香，擺在床頭或玄關都很耐聞。目前尚未開團，如果也有想入手的朋友，歡迎直接點下方按鈕由你當主揪開團湊免運！',
    rating: 4.7,
    recommender: '江木棉',
    recommendedAt: '2026-12-06',
    likesCount: 29,
    variants: ['洋甘菊白檀 180ml', '白桃烏龍木質 180ml'],
    groupBuy: null,
  },
];

export function getPoolTotalQty(pool: GroupBuyPool, aggregatedQty?: number): number {
  if (typeof aggregatedQty === 'number' && pool.participants.length === 0) {
    return aggregatedQty;
  }
  return pool.participants.reduce((sum, p) => sum + p.quantity, 0);
}

export function getPoolCurrentUnitPrice(
  pool: GroupBuyPool,
  fallbackGroupPrice: number,
  aggregatedQty?: number
): number {
  const totalQty = getPoolTotalQty(pool, aggregatedQty);
  const sortedTiers = [...pool.tiers].sort((a, b) => b.minQty - a.minQty);
  const matched = sortedTiers.find((tier) => totalQty >= tier.minQty);
  return matched ? matched.unitPrice : fallbackGroupPrice;
}

export function isPoolReached(pool: GroupBuyPool, aggregatedQty?: number): boolean {
  return getPoolTotalQty(pool, aggregatedQty) >= pool.targetQty;
}
