/**
 * firestoreTweetService.ts
 * Firestore を使ったツイートの管理
 *
 * 機能：
 * - ツイートの投稿・取得
 * - リアルタイムリスナーでタイムライン更新
 * - いいね・リツイートの管理
 */

import {
  collection,
  addDoc,
  getDocs,
  onSnapshot,
  query,
  orderBy,
  limit,
  doc,
  updateDoc,
  increment,
  serverTimestamp,
  DocumentData,
} from 'firebase/firestore';
import { db } from './firebaseConfig';
import { Tweet, User } from '../types';

/** Firestore のドキュメントを Tweet 型に変換する */
const docToTweet = (id: string, data: DocumentData): Tweet => ({
  id,
  author: data.author as User,
  content: data.content,
  imageUrls: data.imageUrls ?? [],
  createdAt: data.createdAt?.toDate().toISOString() ?? new Date().toISOString(),
  likesCount: data.likesCount ?? 0,
  retweetsCount: data.retweetsCount ?? 0,
  repliesCount: data.repliesCount ?? 0,
  viewsCount: data.viewsCount ?? 0,
  isLiked: false,
  isRetweeted: false,
  isBookmarked: false,
  replyTo: data.replyTo,
});

/**
 * ツイートを Firestore に投稿する
 */
export const postTweetToFirestore = async (
  content: string,
  author: User,
  imageUris?: string[],
): Promise<Tweet> => {
  const tweetData = {
    content,
    author,
    imageUrls: imageUris ?? [],
    likesCount: 0,
    retweetsCount: 0,
    repliesCount: 0,
    viewsCount: 0,
    replyTo: null,
    createdAt: serverTimestamp(),
  };

  const docRef = await addDoc(collection(db, 'tweets'), tweetData);

  return {
    id: docRef.id,
    author,
    content,
    imageUrls: imageUris ?? [],
    createdAt: new Date().toISOString(),
    likesCount: 0,
    retweetsCount: 0,
    repliesCount: 0,
    viewsCount: 0,
    isLiked: false,
    isRetweeted: false,
    isBookmarked: false,
  };
};

/**
 * タイムラインをリアルタイムで監視する
 * 新しいツイートが追加されると即座にコールバックが呼ばれる
 */
export const subscribeToTimeline = (
  onTweets: (tweets: Tweet[]) => void,
  maxCount = 50,
): (() => void) => {
  const q = query(
    collection(db, 'tweets'),
    orderBy('createdAt', 'desc'),
    limit(maxCount)
  );

  const unsubscribe = onSnapshot(q, snapshot => {
    const tweets = snapshot.docs.map(doc => docToTweet(doc.id, doc.data()));
    onTweets(tweets);
  });

  return unsubscribe;
};