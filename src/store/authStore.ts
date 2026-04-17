/**
 * authStore.ts
 * 認証状態のグローバル管理
 *
 * 管理するもの：
 * - ログイン状態（isLoggedIn）
 * - ログイン中フラグ（isLoading）
 * - エラーメッセージ
 *
 * 本番実装時は login() の中で Firebase Auth や JWT 認証と連携する
 * 現在はデモ用にメールアドレスとパスワードが空でなければログイン成功とする
 */

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface AuthState {
  isLoggedIn: boolean;
  isLoading: boolean;
  error: string | null;

  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      isLoggedIn: false,
      isLoading: false,
      error: null,

      /**
       * ログイン処理
       * 成功時は true を返し、isLoggedIn を true にする
       * 本番: Firebase Auth の signInWithEmailAndPassword() などに差し替える
       */
      login: async (email: string, password: string): Promise<boolean> => {
        set({ isLoading: true, error: null });
        try {
          // デモ用：0.8秒待ってログイン成功とする
          // 本番: const userCredential = await signInWithEmailAndPassword(auth, email, password);
          await new Promise(resolve => setTimeout(resolve, 800));
          set({ isLoggedIn: true, isLoading: false });
          return true;
        } catch (e) {
          set({ error: 'ログインに失敗しました', isLoading: false });
          return false;
        }
      },

      /**
       * ログアウト処理
       * isLoggedIn を false にしてログイン画面に戻す
       */
      logout: () => {
        set({ isLoggedIn: false, error: null });
      },
    }),
    {
      name: 'auth-storage', // AsyncStorage のキー名
      storage: createJSONStorage(() => AsyncStorage),
      // ログイン状態だけ永続化（再起動後もログイン状態を維持）
      partialize: state => ({ isLoggedIn: state.isLoggedIn }),
    }
  )
);