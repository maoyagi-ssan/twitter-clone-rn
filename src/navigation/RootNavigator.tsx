/**
 * RootNavigator.tsx
 * アプリ全体のナビゲーション構造を定義する
 *
 * 構造：
 *   NativeStackNavigator（ルート）
 *   └── TabNavigator（BottomTab）
 *       ├── HomeScreen        # ホーム
 *       ├── SearchScreen      # 検索
 *       ├── NotificationsScreen # 通知
 *       ├── MessagesScreen    # DM
 *       └── ProfileScreen     # プロフィール
 *   └── TweetDetailScreen     # ツイート詳細（スタック遷移）
 *   └── UserProfileScreen     # ユーザープロフィール（スタック遷移）
 *
 * タブ画面はボトムタブで切り替え、詳細系画面はスタックで右スライド遷移する
 */

import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { FontAwesome } from '@expo/vector-icons';
import { Colors } from '../utils/theme';

import HomeScreen from '../screens/HomeScreen';
import SearchScreen from '../screens/SearchScreen';
import NotificationsScreen from '../screens/NotificationsScreen';
import MessagesScreen from '../screens/MessagesScreen';
import ProfileScreen from '../screens/ProfileScreen';
import TweetDetailScreen from '../screens/TweetDetailScreen';
import UserProfileScreen from '../screens/UserProfileScreen';

/** BottomTab ナビゲーターのインスタンス */
const Tab = createBottomTabNavigator();

/** NativeStack ナビゲーターのインスタンス */
const Stack = createNativeStackNavigator();

/**
 * BottomTab ナビゲーター
 */
const TabNavigator = () => (
  <Tab.Navigator
    screenOptions={{
      headerShown: false, // 各画面で独自ヘッダーを実装するため非表示
      tabBarStyle: {
        backgroundColor: Colors.background,
        borderTopColor: Colors.border,
        borderTopWidth: 0.5,
        paddingBottom: 28,
        paddingTop: 8,
        height: 70,
      },
      tabBarActiveTintColor: Colors.textPrimary,   // 選択中タブの色
      tabBarInactiveTintColor: Colors.textSecondary, // 非選択タブの色
      tabBarShowLabel: false, // ラベル非表示（アイコンのみ）
    }}
  >
    {/* ホーム：タイムラインを表示 */}
    <Tab.Screen
      name="Home"
      component={HomeScreen}
      options={{
        tabBarIcon: ({ color }) => <FontAwesome name="home" size={24} color={color} />,
      }}
    />

    {/* 検索：ユーザー検索・トレンド表示 */}
    <Tab.Screen
      name="Search"
      component={SearchScreen}
      options={{
        tabBarIcon: ({ color }) => <FontAwesome name="search" size={22} color={color} />,
      }}
    />

    {/* 通知：いいね・フォロー・リプライの通知一覧 */}
    <Tab.Screen
      name="Notifications"
      component={NotificationsScreen}
      options={{
        // focused（選択中）かどうかでアイコンを塗りつぶし/アウトラインに切り替え
        tabBarIcon: ({ color, focused }) => (
          <FontAwesome name={focused ? 'bell' : 'bell-o'} size={22} color={color} />
        ),
      }}
    />

    {/* メッセージ：DM一覧・チャット画面 */}
    <Tab.Screen
      name="Messages"
      component={MessagesScreen}
      options={{
        tabBarIcon: ({ color, focused }) => (
          <FontAwesome name={focused ? 'envelope' : 'envelope-o'} size={22} color={color} />
        ),
      }}
    />

    {/* プロフィール：自分のプロフィール・ツイート一覧 */}
    <Tab.Screen
      name="Profile"
      component={ProfileScreen}
      options={{
        tabBarIcon: ({ color, focused }) => (
          <FontAwesome name={focused ? 'user' : 'user-o'} size={22} color={color} />
        ),
      }}
    />
  </Tab.Navigator>
);

/**
 * ルートナビゲーター
 */
const RootNavigator = () => (
  <NavigationContainer>
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {/* メイン画面 */}
      <Stack.Screen name="Main" component={TabNavigator} />

      {/* ツイート詳細：タイムラインのツイートをタップで遷移 */}
      <Stack.Screen
        name="TweetDetail"
        component={TweetDetailScreen}
        options={{ animation: 'slide_from_right' }}
      />

      {/* ユーザープロフィール：アバターをタップで遷移 */}
      <Stack.Screen
        name="UserProfile"
        component={UserProfileScreen}
        options={{ animation: 'slide_from_right' }}
      />
    </Stack.Navigator>
  </NavigationContainer>
);

export default RootNavigator;