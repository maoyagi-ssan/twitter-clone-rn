/**
 * firestoreMessageService.ts
 * Firestore を使ったメッセージのリアルタイム同期
 *
 * 設計：
 * - メッセージ送信 → Firestoreに書き込み → 相手のデバイスにリアルタイム反映
 * - onSnapshot でリアルタイムリスナーを設定
 * - 通知はサーバーレスで Cloud Functions なしでも Expo の Push API で送信可能
 */

import {
  collection,
  addDoc,
  onSnapshot,
  query,
  orderBy,
  serverTimestamp,
  doc,
  getDoc,
} from 'firebase/firestore';
import { db } from './firebaseConfig';
import { Message } from '../store/messageStore';

/**
 * メッセージをFirestoreに送信し、相手に通知を送る
 *
 * @param conversationId - 会話ID
 * @param text - メッセージ本文
 * @param fromUserId - 送信者のユーザーID
 * @param toUserId - 受信者のユーザーID
 */
export const sendMessageToFirestore = async (
  conversationId: string,
  text: string,
  fromUserId: string,
  toUserId: string
): Promise<void> => {
  try {
    // Firestoreにメッセージを保存
    await addDoc(
      collection(db, 'conversations', conversationId, 'messages'),
      {
        text,
        fromUserId,
        toUserId,
        createdAt: serverTimestamp(),
      }
    );

    // 相手のプッシュトークンを取得して通知を送信
    const userDoc = await getDoc(doc(db, 'users', toUserId));
    const pushToken = userDoc.data()?.pushToken;

    if (pushToken) {
      await sendPushNotification(pushToken, 'メッセージが届きました', text);
    }
  } catch (e) {
    console.error('メッセージ送信エラー:', e);
    throw e;
  }
};

/**
 * Expo Push API を使ってプッシュ通知を送信する
 * Cloud Functions 不要でクライアントから直接送れる（開発・PoC向け）
 * 本番では Cloud Functions 経由にすることを推奨
 *
 * @param expoPushToken - 受信者の Expo Push Token
 * @param title - 通知タイトル
 * @param body - 通知本文
 */
export const sendPushNotification = async (
  expoPushToken: string,
  title: string,
  body: string
): Promise<void> => {
  const message = {
    to: expoPushToken,
    sound: 'default',
    title,
    body,
    data: { type: 'message' }, // タップ時の遷移先などをここに入れる
  };

  try {
    await fetch('https://exp.host/--/api/v2/push/send', {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Accept-encoding': 'gzip, deflate',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(message),
    });
  } catch (e) {
    console.error('通知送信エラー:', e);
  }
};

/**
 * 会話のメッセージをリアルタイムで監視する
 * onSnapshot により新しいメッセージが追加されると即座にコールバックが呼ばれる
 *
 * @param conversationId - 会話ID
 * @param onMessages - メッセージが更新されたときのコールバック
 * @returns 監視を停止する関数（useEffect のクリーンアップで使う）
 */
export const subscribeToMessages = (
  conversationId: string,
  onMessages: (messages: Message[]) => void
): (() => void) => {
  const q = query(
    collection(db, 'conversations', conversationId, 'messages'),
    orderBy('createdAt', 'asc')
  );

  // リアルタイムリスナーを設定
  const unsubscribe = onSnapshot(q, snapshot => {
    const messages: Message[] = snapshot.docs.map(doc => ({
      id: doc.id,
      text: doc.data().text,
      fromMe: doc.data().fromUserId === 'u0', // 自分のIDと比較
      createdAt: doc.data().createdAt?.toDate().toISOString() ?? new Date().toISOString(),
    }));
    onMessages(messages);
  });

  return unsubscribe;
};