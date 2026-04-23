/**
 * notificationService.ts
 * プッシュ通知の管理
 *
 * 機能：
 * - デバイストークンの取得・登録
 * - 通知の受信ハンドリング
 * - フォアグラウンド・バックグラウンド両方に対応
 */

import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import { Platform } from 'react-native';
import { doc, setDoc } from 'firebase/firestore';
import { db } from './firebaseConfig';

/**
 * 通知の表示設定
 * アプリがフォアグラウンドのときでも通知を表示する
 */
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

/**
 * デバイスのプッシュ通知トークンを取得する
 * 取得したトークンを Firestore に保存し、
 * サーバーからこのデバイスに通知を送れるようにする
 *
 * @param userId - ログイン中のユーザーID
 * @returns Expo Push Token（取得失敗時は null）
 */
export const registerForPushNotifications = async (
  userId: string
): Promise<string | null> => {
  // 実機でないと通知は動作しない（シミュレーターは非対応）
  if (!Device.isDevice) {
    console.warn('プッシュ通知は実機でのみ動作します');
    return null;
  }

  // 通知の許可をリクエスト
  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== 'granted') {
    console.warn('通知の許可が得られませんでした');
    return null;
  }

  // Expo Push Token を取得
  const tokenData = await Notifications.getExpoPushTokenAsync();
  const token = tokenData.data;

  // Android の通知チャンネル設定
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'デフォルト',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
    });
  }

  // Firestore にトークンを保存（サーバーから通知を送るために必要）
  try {
    await setDoc(
      doc(db, 'users', userId),
      { pushToken: token, updatedAt: new Date().toISOString() },
      { merge: true }
    );
    console.log('プッシュトークンを登録しました:', token);
  } catch (e) {
    console.error('トークンの保存に失敗しました:', e);
  }

  return token;
};

/**
 * 通知のリスナーを登録する
 * - onReceived: アプリがフォアグラウンドのときに通知を受信
 * - onResponse: 通知をタップしたとき
 *
 * @returns リスナーの購読解除関数（useEffect のクリーンアップで使う）
 */
export const setupNotificationListeners = (
  onReceived?: (notification: Notifications.Notification) => void,
  onResponse?: (response: Notifications.NotificationResponse) => void
) => {
  // フォアグラウンドで通知を受信したとき
  const receivedSubscription = Notifications.addNotificationReceivedListener(
    notification => {
      console.log('通知受信:', notification);
      onReceived?.(notification);
    }
  );

  // 通知をタップしたとき（画面遷移などに使う）
  const responseSubscription = Notifications.addNotificationResponseReceivedListener(
    response => {
      console.log('通知タップ:', response);
      onResponse?.(response);
    }
  );

  // 購読解除関数を返す（メモリリーク防止）
  return () => {
    receivedSubscription.remove();
    responseSubscription.remove();
  };
};