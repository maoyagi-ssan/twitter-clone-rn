/**
 * authStore.ts
 * Firebase Authentication を使った認証状態の管理
 *
 * 機能：
 * - メール・パスワードでのログイン
 * - 新規登録
 * - ログアウト
 * - 認証状態の永続化（再起動後もログイン維持）
 */

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  getAuth,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  User,
} from 'firebase/auth';
import app from '../services/firebaseConfig';

const auth = getAuth(app);

interface AuthState {
  isLoggedIn: boolean;
  isLoading: boolean;
  isAuthInitialized: boolean; // Firebase Auth の初期化完了フラグ
  error: string | null;
  userId: string | null;
  userEmail: string | null;

  login: (email: string, password: string) => Promise<boolean>;
  register: (email: string, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
  clearError: () => void;
  initializeAuth: () => () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      isLoggedIn: false,
      isLoading: false,
      isAuthInitialized: false,
      error: null,
      userId: null,
      userEmail: null,

      /**
       * Firebase Auth の状態変化を監視する
       * App.tsx の useEffect で呼び出す
       * ログイン・ログアウト時に自動で状態を更新する
       */
      initializeAuth: () => {
        const unsubscribe = onAuthStateChanged(auth, (user: User | null) => {
          if (user) {
            set({
              isLoggedIn: true,
              isAuthInitialized: true,
              userId: user.uid,
              userEmail: user.email,
            });
          } else {
            set({
              isLoggedIn: false,
              isAuthInitialized: true,
              userId: null,
              userEmail: null,
            });
          }
        });
        return unsubscribe;
      },

      /**
       * メール・パスワードでログイン
       * Firebase Auth の signInWithEmailAndPassword を使用
       */
      login: async (email: string, password: string): Promise<boolean> => {
        set({ isLoading: true, error: null });
        try {
          const userCredential = await signInWithEmailAndPassword(auth, email, password);
          set({
            isLoggedIn: true,
            isLoading: false,
            userId: userCredential.user.uid,
            userEmail: userCredential.user.email,
          });
          return true;
        } catch (e: any) {
          // Firebase のエラーコードを日本語に変換
          const errorMessage = getFirebaseErrorMessage(e.code);
          set({ error: errorMessage, isLoading: false });
          return false;
        }
      },

      /**
       * 新規アカウント登録
       * Firebase Auth の createUserWithEmailAndPassword を使用
       */
      register: async (email: string, password: string): Promise<boolean> => {
        set({ isLoading: true, error: null });
        try {
          const userCredential = await createUserWithEmailAndPassword(auth, email, password);
          set({
            isLoggedIn: true,
            isLoading: false,
            userId: userCredential.user.uid,
            userEmail: userCredential.user.email,
          });
          return true;
        } catch (e: any) {
          const errorMessage = getFirebaseErrorMessage(e.code);
          set({ error: errorMessage, isLoading: false });
          return false;
        }
      },

      /**
       * ログアウト
       * Firebase Auth からサインアウトしてローカルの状態もリセット
       */
      logout: async () => {
        try {
          await signOut(auth);
          set({ isLoggedIn: false, userId: null, userEmail: null, error: null });
        } catch (e) {
          console.error('ログアウトエラー:', e);
        }
      },

      clearError: () => set({ error: null }),
    }),
    {
      name: 'auth-storage',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: state => ({
        isLoggedIn: state.isLoggedIn,
        userId: state.userId,
        userEmail: state.userEmail,
      }),
    }
  )
);

/**
 * Firebase のエラーコードを日本語メッセージに変換する
 */
const getFirebaseErrorMessage = (code: string): string => {
  switch (code) {
    case 'auth/user-not-found':
      return 'メールアドレスが登録されていません';
    case 'auth/wrong-password':
      return 'パスワードが正しくありません';
    case 'auth/invalid-email':
      return 'メールアドレスの形式が正しくありません';
    case 'auth/email-already-in-use':
      return 'このメールアドレスはすでに使用されています';
    case 'auth/weak-password':
      return 'パスワードは6文字以上にしてください';
    case 'auth/too-many-requests':
      return 'ログイン試行回数が多すぎます。しばらく待ってから再試行してください';
    case 'auth/invalid-credential':
      return 'メールアドレスまたはパスワードが正しくありません';
    default:
      return 'ログインに失敗しました。もう一度お試しください';
  }
};