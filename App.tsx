import { enableScreens } from 'react-native-screens';
enableScreens(false);

import React, { useEffect, useRef } from 'react';
import { AppState } from 'react-native';
import RootNavigator from './src/navigation/RootNavigator';
import { setupNotificationListeners, registerForPushNotifications } from './src/services/notificationService';
import { useAuthStore } from './src/store/authStore';
import { useUserStore } from './src/store/userStore';
import { useFollowStore } from './src/store/followStore';

const App: React.FC = () => {
  const { isLoggedIn, isAuthInitialized, userId, userEmail, initializeAuth } = useAuthStore();
  const { fetchProfile, clearProfile } = useUserStore();
  const { fetchFollowing } = useFollowStore();
  const appStateRef = useRef(AppState.currentState);

  useEffect(() => {
    // Firebase Auth 監視開始（1回だけ登録すればOK）
    const unsubscribeAuth = initializeAuth();

    // バックグラウンド復帰の検知（ログは残すが再登録はしない）
    const subscription = AppState.addEventListener('change', nextState => {
      appStateRef.current = nextState;
    });

    return () => {
      unsubscribeAuth();
      subscription.remove();
    };
  }, []);

  useEffect(() => {
    // Firebase Auth の確認が完了してから Firestore にアクセス
    if (!isAuthInitialized) return;

    if (isLoggedIn && userId && userEmail) {
      fetchProfile(userId, userEmail);
      fetchFollowing();
      registerForPushNotifications(userId);

      const cleanup = setupNotificationListeners(
        notification => console.log('通知受信:', notification.request.content.title),
        response => console.log('通知タップ:', response.notification.request.content.data)
      );
      return cleanup;
    } else {
      clearProfile();
    }
  }, [isAuthInitialized, isLoggedIn, userId, userEmail]);

  return <RootNavigator />;
};

export default App;