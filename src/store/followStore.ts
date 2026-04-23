/**
 * followStore.ts
 * フォロー機能の状態管理
 *
 * 設計：
 * - フォロー/アンフォローを Firestore に保存
 * - フォロー中のユーザーIDをローカルにキャッシュ
 * - フォロワー数・フォロー数を Firestore でインクリメント
 */

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  doc,
  setDoc,
  deleteDoc,
  getDoc,
  collection,
  query,
  where,
  getDocs,
  updateDoc,
  increment,
} from 'firebase/firestore';
import { db } from '../services/firebaseConfig';
import { useAuthStore } from './authStore';

interface FollowState {
  followingIds: string[]; // 自分がフォローしているユーザーIDの一覧

  fetchFollowing: () => Promise<void>;
  toggleFollow: (targetUserId: string) => Promise<void>;
  isFollowing: (targetUserId: string) => boolean;
}

export const useFollowStore = create<FollowState>()(
  persist(
    (set, get) => ({
      followingIds: [],

      /**
       * Firestoreから自分がフォローしているユーザーIDを取得する
       */
      fetchFollowing: async () => {
        const userId = useAuthStore.getState().userId;
        if (!userId) return;
        try {
          const q = query(
            collection(db, 'follows'),
            where('followerId', '==', userId)
          );
          const snap = await getDocs(q);
          const ids = snap.docs.map(d => d.data().followingId as string);
          set({ followingIds: ids });
        } catch (e) {
          console.error('フォロー一覧取得エラー:', e);
        }
      },

      /**
       * フォロー/アンフォローを切り替える
       * - フォロー → follows コレクションにドキュメントを追加
       * - アンフォロー → ドキュメントを削除
       * - 双方のフォロワー数・フォロー数を更新
       */
      toggleFollow: async (targetUserId: string) => {
        const userId = useAuthStore.getState().userId;
        if (!userId || userId === targetUserId) return;

        const isCurrentlyFollowing = get().isFollowing(targetUserId);
        const followId = `${userId}_${targetUserId}`;

        // 楽観的UI更新
        set(state => ({
          followingIds: isCurrentlyFollowing
            ? state.followingIds.filter(id => id !== targetUserId)
            : [...state.followingIds, targetUserId],
        }));

        try {
          if (isCurrentlyFollowing) {
            await deleteDoc(doc(db, 'follows', followId));
            await updateDoc(doc(db, 'users', userId), { followingCount: increment(-1) });
            // モックユーザー（u1〜u4）はFirestoreにないのでスキップ
            const targetSnap = await getDoc(doc(db, 'users', targetUserId));
            if (targetSnap.exists()) {
              await updateDoc(doc(db, 'users', targetUserId), { followersCount: increment(-1) });
            }
          } else {
            await setDoc(doc(db, 'follows', followId), {
              followerId: userId,
              followingId: targetUserId,
              createdAt: new Date().toISOString(),
            });
            await updateDoc(doc(db, 'users', userId), { followingCount: increment(1) });
            const targetSnap = await getDoc(doc(db, 'users', targetUserId));
            if (targetSnap.exists()) {
              await updateDoc(doc(db, 'users', targetUserId), { followersCount: increment(1) });
            }
          }
        } catch (e) {
          console.error('フォローエラー:', e);
          // 失敗したらロールバック
          set(state => ({
            followingIds: isCurrentlyFollowing
              ? [...state.followingIds, targetUserId]
              : state.followingIds.filter(id => id !== targetUserId),
          }));
        }
      },

      /** 指定ユーザーをフォローしているか確認する */
      isFollowing: (targetUserId: string) => {
        return get().followingIds.includes(targetUserId);
      },
    }),
    {
      name: 'follow-storage',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: state => ({ followingIds: state.followingIds }),
    }
  )
);