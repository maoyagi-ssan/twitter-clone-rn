/**
 * userStore.ts
 * Firestore を使ったユーザープロフィールの管理
 *
 * 設計：
 * - ログイン時に Firestore からプロフィールを取得
 * - 新規登録時は初期プロフィールを Firestore に保存
 * - プロフィール編集で Firestore を更新
 * - AsyncStorage にキャッシュして次回起動を高速化
 */

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from '../services/firebaseConfig';
import { User } from '../types';

interface UserState {
  profile: User | null;
  isLoading: boolean;
  error: string | null;

  fetchProfile: (userId: string, email: string) => Promise<void>;
  createProfile: (userId: string, email: string) => Promise<void>;
  updateProfile: (updates: Partial<User>) => Promise<void>;
  clearProfile: () => void;
}

/** 新規ユーザーのデフォルトプロフィール */
const createDefaultProfile = (userId: string, email: string): User => ({
  id: userId,
  name: email.split('@')[0],
  username: email.split('@')[0].toLowerCase().replace(/[^a-z0-9_]/g, '_'),
  avatarUrl: `https://picsum.photos/seed/${userId}/150/150`,
  bio: '',
  followersCount: 0,
  followingCount: 0,
  tweetsCount: 0,
  isVerified: false,
  isFollowing: false,
  joinedDate: new Date().toISOString().slice(0, 7), // YYYY-MM
});

export const useUserStore = create<UserState>()(
  persist(
    (set, get) => ({
      profile: null,
      isLoading: false,
      error: null,

      /**
       * Firestore からユーザープロフィールを取得する
       * プロフィールが存在しない場合は新規作成する
       */
      fetchProfile: async (userId: string, email: string) => {
        set({ isLoading: true, error: null });
        try {
          const userRef = doc(db, 'users', userId);
          const userSnap = await getDoc(userRef);

          if (userSnap.exists()) {
            // 既存ユーザー：Firestoreからプロフィールを取得
            const data = userSnap.data();
            set({
              profile: {
                id: userId,
                name: data.name,
                username: data.username,
                avatarUrl: data.avatarUrl,
                bio: data.bio ?? '',
                followersCount: data.followersCount ?? 0,
                followingCount: data.followingCount ?? 0,
                tweetsCount: data.tweetsCount ?? 0,
                isVerified: data.isVerified ?? false,
                isFollowing: false,
                joinedDate: data.joinedDate,
              },
              isLoading: false,
            });
          } else {
            // 新規ユーザー：デフォルトプロフィールを作成して保存
            await get().createProfile(userId, email);
          }
        } catch (e) {
          console.error('プロフィール取得エラー:', e);
          set({ error: 'プロフィールの取得に失敗しました', isLoading: false });
        }
      },

      /**
       * 新規ユーザーのプロフィールを Firestore に作成する
       * 新規登録時に自動で呼ばれる
       */
      createProfile: async (userId: string, email: string) => {
        const defaultProfile = createDefaultProfile(userId, email);
        try {
          await setDoc(doc(db, 'users', userId), {
            ...defaultProfile,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          set({ profile: defaultProfile, isLoading: false });
        } catch (e) {
          console.error('プロフィール作成エラー:', e);
          // Firestore への保存に失敗してもローカルで続行
          set({ profile: defaultProfile, isLoading: false });
        }
      },

      /**
       * プロフィールを更新する
       * Firestore とローカルの状態を同時に更新する
       */
      updateProfile: async (updates: Partial<User>) => {
        const current = get().profile;
        if (!current) return;

        // 先にローカルを更新（楽観的UI更新）
        set({ profile: { ...current, ...updates } });

        try {
          await updateDoc(doc(db, 'users', current.id), {
            ...updates,
            updatedAt: serverTimestamp(),
          });
        } catch (e) {
          // 失敗したら元に戻す
          console.error('プロフィール更新エラー:', e);
          set({ profile: current });
        }
      },

      /** ログアウト時にプロフィールをクリアする */
      clearProfile: () => set({ profile: null, error: null }),
    }),
    {
      name: 'user-profile-storage',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: state => ({ profile: state.profile }),
    }
  )
);