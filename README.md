# 🐦 sns sample - React Native

SNSアプリのモバイルクライアントです。React Native + TypeScript + Expo で構築されています。

## 📱 スクリーンショット

| ホーム | ツイート詳細 | メッセージ | プロフィール |
|--------|------------|-----------|------------|
| タイムライン・投稿 | コメント・いいね | DM・チャット | ツイート履歴 |

## ✨ 機能

- **タイムライン** - ツイート一覧をプルリフレッシュで更新
- **ツイート投稿** - テキスト・画像（最大4枚）・位置情報を添付して投稿
- **ツイート詳細** - タップで詳細画面へ遷移・返信一覧表示
- **返信** - ツイートへの返信・返信数のリアルタイム更新
- **いいね / リツイート** - 楽観的UI更新（即座に反応）
- **ブックマーク** - ツイートを保存
- **検索** - ユーザー検索・トレンド表示・フォロー切り替え
- **通知** - いいね・フォロー・リプライ・リツイートの通知
- **メッセージ** - DM一覧・チャット画面・メッセージ送信
- **プロフィール** - ツイート・メディア・いいねタブ切り替え
- **ユーザープロフィール** - アバタータップで他ユーザーのページへ
- **画像ライブラリ / カメラ** - 端末の写真またはカメラから画像添付
- **位置情報** - 現在地を取得してツイートに追加
- **データ永続化** - AsyncStorage によるツイート・返信・いいねの保存

## 🛠 技術スタック

| カテゴリ | 技術 |
|---------|------|
| フレームワーク | React Native 0.76 + Expo SDK 52 |
| 言語 | TypeScript 5.0（Strict モード） |
| ナビゲーション | React Navigation v7（Stack + BottomTab） |
| 状態管理 | Zustand 5（persist ミドルウェア） |
| データ永続化 | AsyncStorage |
| API通信 | Axios（インターセプター・エラーハンドリング） |
| アイコン | @expo/vector-icons（FontAwesome） |
| 画像選択 | expo-image-picker |
| 位置情報 | expo-location |
| スタイリング | StyleSheet API + デザイントークン |
| コード品質 | ESLint + TypeScript |

## 📂 プロジェクト構成

```
react-native-sns-sample/
├── App.tsx                          # エントリーポイント
├── src/
│   ├── navigation/
│   │   └── RootNavigator.tsx        # スタック + タブナビゲーター
│   ├── screens/
│   │   ├── HomeScreen.tsx           # タイムライン
│   │   ├── SearchScreen.tsx         # 検索・トレンド
│   │   ├── NotificationsScreen.tsx  # 通知
│   │   ├── MessagesScreen.tsx       # DM・チャット
│   │   ├── ProfileScreen.tsx        # 自分のプロフィール
│   │   ├── UserProfileScreen.tsx    # 他ユーザーのプロフィール
│   │   └── TweetDetailScreen.tsx    # ツイート詳細・返信
│   ├── components/
│   │   ├── TweetCard.tsx            # ツイートカード（memo最適化）
│   │   ├── ComposeModal.tsx         # 投稿・返信モーダル
│   │   ├── ComposeButton.tsx        # 投稿FABボタン
│   │   └── Avatar.tsx               # アバター画像
│   ├── store/
│   │   ├── tweetStore.ts            # Zustand ツイート状態管理
│   │   └── replyStore.ts            # Zustand 返信状態管理
│   ├── services/
│   │   └── api.ts                   # Axios APIクライアント
│   ├── hooks/
│   │   └── useTweets.ts             # カスタムフック（後方互換）
│   ├── types/
│   │   └── index.ts                 # 型定義
│   ├── data/
│   │   └── mockData.ts              # モックデータ
│   └── utils/
│       ├── format.ts                # 日時・数値フォーマット
│       └── theme.ts                 # デザイントークン
```

## 🚀 セットアップ

### 前提条件

- Node.js >= 18
- Expo CLI
- Xcode（iOS開発）
- Android Studio（Android開発）

### インストール

```bash
# リポジトリをクローン
git clone https://github.com/YOUR_USERNAME/react-native-sns-sample.git
cd react-native-sns-sample

# 依存関係のインストール
npm install

# iOS の場合（CocoaPods）
cd ios && pod install && cd ..
```

### 起動

```bash
# Expo で起動
npx expo start

# iOS シミュレーターで実行
npx expo run:ios

# Android エミュレーターで実行
npx expo run:android
```

## 🏗 設計のポイント

### 状態管理（Zustand + AsyncStorage）
- `tweetStore` でタイムライン・いいね・RT を管理
- `replyStore` で返信を管理
- `persist` ミドルウェアで端末に自動保存（再起動しても消えない）
- 楽観的UI更新でボタンを押した瞬間に画面が変わる

### API通信（Axios）
- `apiClient` インスタンスに認証トークンを自動付与（インターセプター）
- 現在はモックで動作、`baseURL` を変えるだけで本番APIに切り替え可能
- エラーハンドリング・タイムアウト設定済み

### ナビゲーション（React Navigation v7）
- `NativeStackNavigator` でスタック遷移（ツイート詳細・ユーザープロフィール）
- `BottomTabNavigator` でタブ切り替え（ホーム・検索・通知・DM・プロフィール）

## 📄 ライセンス

MIT License

---