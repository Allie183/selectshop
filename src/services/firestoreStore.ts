import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  increment,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import type { User } from 'firebase/auth';
import { db, handleFirestoreError, OperationType } from '../firebase';
import {
  GoodFindItem,
  GroupBuyParticipant,
  GroupBuyTier,
  ProductCategory,
  SvgPreset,
} from '../types';
import { INITIAL_ITEMS } from '../data/initialItems';

export interface JoinedOrderRecord {
  userId: string;
  itemId: string;
  participantId: string;
  nickname: string;
  quantity: number;
  variant: string;
  deliveryMethod: string;
  note?: string;
  joinedAt: string;
}

function clampStr(val: string, maxLen: number): string {
  return val.trim().slice(0, maxLen);
}

export async function ensureUserProfile(user: User): Promise<void> {
  const path = `users/${user.uid}`;
  try {
    const userRef = doc(db, 'users', user.uid);
    const snap = await getDoc(userRef);
    const safeName = clampStr(user.displayName || user.email?.split('@')[0] || '杏日團友', 40);
    if (!snap.exists()) {
      await setDoc(userRef, {
        userId: user.uid,
        displayName: safeName,
        ...(user.email ? { email: clampStr(user.email, 120) } : {}),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export function subscribePublicItems(
  onData: (items: GoodFindItem[]) => void,
  onError: (err: Error) => void
) {
  const path = 'items';
  const q = query(collection(db, path), where('isPublic', '==', true), limit(50));
  return onSnapshot(
    q,
    (snapshot) => {
      const mapped: GoodFindItem[] = snapshot.docs.map((docSnap) => {
        const d = docSnap.data();
        const hasGroupBuy = Boolean(d.hasGroupBuy);
        return {
          id: docSnap.id,
          title: String(d.title || ''),
          brand: String(d.brand || ''),
          category: d.category as ProductCategory,
          regularPrice: Number(d.regularPrice || 0),
          groupPrice: Number(d.groupPrice || d.regularPrice || 0),
          imageUrl: typeof d.imageUrl === 'string' && d.imageUrl ? d.imageUrl : undefined,
          svgPreset: (d.svgPreset as SvgPreset) || 'tote',
          recommendReason: String(d.recommendReason || ''),
          detailedReview: String(d.detailedReview || ''),
          rating: Number(d.rating || 5),
          recommender: String(d.recommender || ''),
          authorId: typeof d.authorId === 'string' ? d.authorId : undefined,
          recommendedAt: String(d.recommendedAt || ''),
          likesCount: Number(d.likesCount || 0),
          variants: Array.isArray(d.variants) ? d.variants.map(String) : ['標準款'],
          totalPoolQty: Number(d.totalPoolQty || 0),
          participantsCount: Number(d.participantsCount || 0),
          groupBuy: hasGroupBuy
            ? {
                id: `pool-${docSnap.id}`,
                hostName: String(d.poolHostName || d.recommender || ''),
                hostId: typeof d.poolHostId === 'string' ? d.poolHostId : undefined,
                targetQty: Number(d.poolTargetQty || 5),
                maxQty: Number(d.poolMaxQty || 10),
                deadline: String(d.poolDeadline || ''),
                pickupInfo: String(d.poolPickupInfo || ''),
                shippingFreeThreshold: String(d.poolShippingThreshold || ''),
                tiers: Array.isArray(d.poolTiers) ? (d.poolTiers as GroupBuyTier[]) : [],
                participants: [],
              }
            : null,
        };
      });
      onData(mapped);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export function subscribeItemParticipants(
  itemId: string,
  currentUid: string | null,
  onData: (participants: GroupBuyParticipant[]) => void,
  onError: (err: Error) => void
) {
  const path = `items/${itemId}/participants`;
  const q = query(collection(db, 'items', itemId, 'participants'), limit(50));
  return onSnapshot(
    q,
    (snapshot) => {
      const list: GroupBuyParticipant[] = snapshot.docs.map((docSnap) => {
        const d = docSnap.data();
        return {
          id: docSnap.id,
          userId: typeof d.userId === 'string' ? d.userId : undefined,
          nickname: String(d.nickname || ''),
          quantity: Number(d.quantity || 1),
          variant: String(d.variant || '標準款'),
          deliveryMethod: String(d.deliveryMethod || ''),
          note: typeof d.note === 'string' ? d.note : undefined,
          joinedAt: String(d.joinedAt || ''),
          isCurrentUser: Boolean(currentUid && d.userId === currentUid),
        };
      });
      onData(list);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export function subscribeUserPrivateData(
  uid: string,
  callbacks: {
    onSaved: (ids: string[]) => void;
    onLikes: (ids: string[]) => void;
    onJoined: (orders: JoinedOrderRecord[]) => void;
    onError: (err: Error) => void;
  }
) {
  const savedPath = `users/${uid}/saved`;
  const likesPath = `users/${uid}/likes`;
  const joinedPath = `users/${uid}/joined`;

  const unsubSaved = onSnapshot(
    query(collection(db, 'users', uid, 'saved'), limit(50)),
    (snap) => {
      callbacks.onSaved(snap.docs.map((d) => d.id));
    },
    (err) => {
      try {
        handleFirestoreError(err, OperationType.LIST, savedPath);
      } catch (wrapped) {
        callbacks.onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );

  const unsubLikes = onSnapshot(
    query(collection(db, 'users', uid, 'likes'), limit(50)),
    (snap) => {
      callbacks.onLikes(snap.docs.map((d) => d.id));
    },
    (err) => {
      try {
        handleFirestoreError(err, OperationType.LIST, likesPath);
      } catch (wrapped) {
        callbacks.onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );

  const unsubJoined = onSnapshot(
    query(collection(db, 'users', uid, 'joined'), limit(50)),
    (snap) => {
      const orders: JoinedOrderRecord[] = snap.docs.map((d) => {
        const data = d.data();
        return {
          userId: String(data.userId || uid),
          itemId: String(data.itemId || d.id),
          participantId: String(data.participantId || uid),
          nickname: String(data.nickname || ''),
          quantity: Number(data.quantity || 1),
          variant: String(data.variant || ''),
          deliveryMethod: String(data.deliveryMethod || ''),
          note: typeof data.note === 'string' ? data.note : undefined,
          joinedAt: String(data.joinedAt || ''),
        };
      });
      callbacks.onJoined(orders);
    },
    (err) => {
      try {
        handleFirestoreError(err, OperationType.LIST, joinedPath);
      } catch (wrapped) {
        callbacks.onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );

  return () => {
    unsubSaved();
    unsubLikes();
    unsubJoined();
  };
}

export async function seedInitialCatalog(uid: string): Promise<boolean> {
  const sentinelRef = doc(db, 'meta', 'seeded');
  try {
    const sentinelSnap = await getDoc(sentinelRef);
    if (sentinelSnap.exists()) {
      return false;
    }

    const batch = writeBatch(db);
    for (const item of INITIAL_ITEMS) {
      const itemRef = doc(db, 'items', item.id);
      const pool = item.groupBuy;
      const totalQty = pool ? pool.participants.reduce((s, p) => s + p.quantity, 0) : 0;
      const participantsCount = pool ? pool.participants.length : 0;

      const canonicalImageUrl = item.imageUrl
        ? item.imageUrl.replace(/^\/selectshop\/src\/assets\//, '/src/assets/')
        : undefined;

      batch.set(itemRef, {
        title: clampStr(item.title, 100),
        brand: clampStr(item.brand, 60),
        category: item.category,
        regularPrice: item.regularPrice,
        groupPrice: item.groupPrice,
        ...(canonicalImageUrl ? { imageUrl: clampStr(canonicalImageUrl, 500) } : {}),
        svgPreset: item.svgPreset || 'tote',
        recommendReason: clampStr(item.recommendReason, 200),
        detailedReview: clampStr(item.detailedReview, 1000),
        rating: item.rating,
        recommender: clampStr(item.recommender, 40),
        authorId: uid,
        recommendedAt: clampStr(item.recommendedAt, 20),
        variants: item.variants.slice(0, 10),
        isPublic: true,
        hasGroupBuy: Boolean(pool),
        ...(pool
          ? {
              poolHostId: uid,
              poolHostName: clampStr(pool.hostName, 40),
              poolTargetQty: pool.targetQty,
              poolMaxQty: pool.maxQty,
              poolDeadline: clampStr(pool.deadline, 20),
              poolPickupInfo: clampStr(pool.pickupInfo, 120),
              poolShippingThreshold: clampStr(pool.shippingFreeThreshold, 120),
              poolTiers: pool.tiers.slice(0, 5),
            }
          : {}),
        likesCount: 0,
        totalPoolQty: totalQty,
        participantsCount,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      if (pool) {
        for (const p of pool.participants) {
          const pRef = doc(db, 'items', item.id, 'participants', p.id);
          batch.set(pRef, {
            userId: 'demo_seed',
            itemId: item.id,
            nickname: clampStr(p.nickname, 40),
            quantity: p.quantity,
            variant: clampStr(p.variant, 60),
            deliveryMethod: clampStr(p.deliveryMethod, 40),
            joinedAt: clampStr(p.joinedAt, 20),
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
      }
    }

    batch.set(sentinelRef, {
      seededBy: uid,
      seededAt: serverTimestamp(),
    });

    await batch.commit();
    return true;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'items');
  }
}

export async function createGoodFindItemInCloud(uid: string, item: GoodFindItem): Promise<void> {
  const itemPath = `items/${item.id}`;
  try {
    const batch = writeBatch(db);
    const itemRef = doc(db, 'items', item.id);
    const pool = item.groupBuy;
    const hostParticipant = pool?.participants[0];
    const totalQty = hostParticipant ? hostParticipant.quantity : 0;

    batch.set(itemRef, {
      title: clampStr(item.title, 100),
      brand: clampStr(item.brand, 60),
      category: item.category,
      regularPrice: item.regularPrice,
      groupPrice: item.groupPrice,
      ...(item.imageUrl ? { imageUrl: clampStr(item.imageUrl, 500) } : {}),
      svgPreset: item.svgPreset || 'tote',
      recommendReason: clampStr(item.recommendReason, 200),
      detailedReview: clampStr(item.detailedReview, 1000),
      rating: item.rating,
      recommender: clampStr(item.recommender, 40),
      authorId: uid,
      recommendedAt: clampStr(item.recommendedAt, 20),
      variants: item.variants.slice(0, 10),
      isPublic: true,
      hasGroupBuy: Boolean(pool),
      ...(pool
        ? {
            poolHostId: uid,
            poolHostName: clampStr(pool.hostName, 40),
            poolTargetQty: pool.targetQty,
            poolMaxQty: pool.maxQty,
            poolDeadline: clampStr(pool.deadline, 20),
            poolPickupInfo: clampStr(pool.pickupInfo, 120),
            poolShippingThreshold: clampStr(pool.shippingFreeThreshold, 120),
            poolTiers: pool.tiers.slice(0, 5),
          }
        : {}),
      likesCount: 0,
      totalPoolQty: totalQty,
      participantsCount: hostParticipant ? 1 : 0,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    if (pool && hostParticipant) {
      const participantRef = doc(db, 'items', item.id, 'participants', uid);
      const joinedRef = doc(db, 'users', uid, 'joined', item.id);
      const commonOrder = {
        userId: uid,
        itemId: item.id,
        nickname: clampStr(hostParticipant.nickname, 40),
        quantity: hostParticipant.quantity,
        variant: clampStr(hostParticipant.variant, 60),
        deliveryMethod: clampStr(hostParticipant.deliveryMethod, 40),
        joinedAt: clampStr(hostParticipant.joinedAt, 20),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      batch.set(participantRef, commonOrder);
      batch.set(joinedRef, {
        ...commonOrder,
        participantId: uid,
      });
    }

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, itemPath);
  }
}

export async function openPoolForItemInCloud(
  uid: string,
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
): Promise<void> {
  const path = `items/${item.id}`;
  const today = new Date().toISOString().slice(0, 10);
  try {
    const batch = writeBatch(db);
    const itemRef = doc(db, 'items', item.id);
    const participantRef = doc(db, 'items', item.id, 'participants', uid);
    const joinedRef = doc(db, 'users', uid, 'joined', item.id);

    batch.update(itemRef, {
      hasGroupBuy: true,
      groupPrice: poolConfig.groupPrice,
      poolHostId: uid,
      poolHostName: clampStr(poolConfig.hostName, 40),
      poolTargetQty: poolConfig.targetQty,
      poolMaxQty: poolConfig.maxQty,
      poolDeadline: clampStr(poolConfig.deadline, 20),
      poolPickupInfo: clampStr(poolConfig.pickupInfo, 120),
      poolShippingThreshold: `滿 ${poolConfig.targetQty} 份享成團優惠`,
      poolTiers: [
        { minQty: 1, unitPrice: item.regularPrice, label: '單買原價' },
        {
          minQty: poolConfig.targetQty,
          unitPrice: poolConfig.groupPrice,
          label: `滿 ${poolConfig.targetQty} 份成團價`,
        },
      ],
      totalPoolQty: poolConfig.hostQty,
      participantsCount: 1,
      updatedAt: serverTimestamp(),
    });

    const baseParticipant = {
      userId: uid,
      itemId: item.id,
      nickname: clampStr(poolConfig.hostName, 40),
      quantity: poolConfig.hostQty,
      variant: clampStr(poolConfig.hostVariant, 60),
      deliveryMethod: clampStr(poolConfig.deliveryMethod, 40),
      joinedAt: today,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    batch.set(participantRef, baseParticipant);
    batch.set(joinedRef, {
      ...baseParticipant,
      participantId: uid,
    });

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function joinGroupBuyInCloud(
  uid: string,
  item: GoodFindItem,
  existingOrder: JoinedOrderRecord | undefined,
  input: Omit<GroupBuyParticipant, 'id' | 'joinedAt'>
): Promise<void> {
  const path = `items/${item.id}/participants/${uid}`;
  const today = new Date().toISOString().slice(0, 10);
  try {
    const batch = writeBatch(db);
    const itemRef = doc(db, 'items', item.id);
    const participantRef = doc(db, 'items', item.id, 'participants', uid);
    const joinedRef = doc(db, 'users', uid, 'joined', item.id);

    if (existingOrder) {
      const nextQty = Math.min(50, existingOrder.quantity + input.quantity);
      const delta = nextQty - existingOrder.quantity;
      batch.update(participantRef, {
        quantity: nextQty,
        variant: clampStr(input.variant, 60),
        deliveryMethod: clampStr(input.deliveryMethod, 40),
        ...(input.note ? { note: clampStr(input.note, 120) } : {}),
        updatedAt: serverTimestamp(),
      });
      batch.update(joinedRef, {
        quantity: nextQty,
        variant: clampStr(input.variant, 60),
        deliveryMethod: clampStr(input.deliveryMethod, 40),
        ...(input.note ? { note: clampStr(input.note, 120) } : {}),
        updatedAt: serverTimestamp(),
      });
      batch.update(itemRef, {
        totalPoolQty: increment(delta),
        updatedAt: serverTimestamp(),
      });
    } else {
      const baseData = {
        userId: uid,
        itemId: item.id,
        nickname: clampStr(input.nickname, 40),
        quantity: input.quantity,
        variant: clampStr(input.variant, 60),
        deliveryMethod: clampStr(input.deliveryMethod, 40),
        ...(input.note ? { note: clampStr(input.note, 120) } : {}),
        joinedAt: today,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      batch.set(participantRef, baseData);
      batch.set(joinedRef, {
        ...baseData,
        participantId: uid,
      });
      batch.update(itemRef, {
        totalPoolQty: increment(input.quantity),
        participantsCount: increment(1),
        updatedAt: serverTimestamp(),
      });
    }

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function updateOrderQuantityInCloud(
  uid: string,
  itemId: string,
  participantId: string,
  oldQty: number,
  newQty: number
): Promise<void> {
  const path = `items/${itemId}/participants/${participantId}`;
  const delta = newQty - oldQty;
  if (delta === 0) return;
  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'items', itemId, 'participants', participantId), {
      quantity: newQty,
      updatedAt: serverTimestamp(),
    });
    batch.update(doc(db, 'users', uid, 'joined', itemId), {
      quantity: newQty,
      updatedAt: serverTimestamp(),
    });
    batch.update(doc(db, 'items', itemId), {
      totalPoolQty: increment(delta),
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function leaveGroupBuyInCloud(
  uid: string,
  itemId: string,
  participantId: string,
  oldQty: number
): Promise<void> {
  const path = `items/${itemId}/participants/${participantId}`;
  try {
    const batch = writeBatch(db);
    batch.delete(doc(db, 'items', itemId, 'participants', participantId));
    batch.delete(doc(db, 'users', uid, 'joined', itemId));
    batch.update(doc(db, 'items', itemId), {
      totalPoolQty: increment(-oldQty),
      participantsCount: increment(-1),
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function toggleSaveItemInCloud(
  uid: string,
  itemId: string,
  currentlySaved: boolean
): Promise<void> {
  const path = `users/${uid}/saved/${itemId}`;
  try {
    const ref = doc(db, 'users', uid, 'saved', itemId);
    if (currentlySaved) {
      await deleteDoc(ref);
    } else {
      await setDoc(ref, {
        userId: uid,
        itemId,
        createdAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function toggleLikeItemInCloud(
  uid: string,
  itemId: string,
  currentlyLiked: boolean
): Promise<void> {
  const path = `items/${itemId}/likes/${uid}`;
  try {
    const batch = writeBatch(db);
    const itemLikeRef = doc(db, 'items', itemId, 'likes', uid);
    const userLikeRef = doc(db, 'users', uid, 'likes', itemId);
    const itemRef = doc(db, 'items', itemId);

    if (currentlyLiked) {
      batch.delete(itemLikeRef);
      batch.delete(userLikeRef);
      batch.update(itemRef, {
        likesCount: increment(-1),
        updatedAt: serverTimestamp(),
      });
    } else {
      batch.set(itemLikeRef, {
        userId: uid,
        createdAt: serverTimestamp(),
      });
      batch.set(userLikeRef, {
        userId: uid,
        itemId,
        createdAt: serverTimestamp(),
      });
      batch.update(itemRef, {
        likesCount: increment(1),
        updatedAt: serverTimestamp(),
      });
    }

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}
