/**
 * RootNavigator.tsx
 * アプリ全体のナビゲーション構造を定義する
 *
 * 構造：
 *   NativeStackNavigator（ルート）
 *   ├── LoginScreen           # 未ログイン時の最初の画面
 *   ├── TabNavigator（BottomTab）
 *   │   ├── HomeScreen
 *   │   ├── SearchScreen
 *   │   ├── NotificationsScreen
 *   │   ├── MessagesScreen
 *   │   └── ProfileScreen
 *   ├── TweetDetailScreen     # ツイート詳細（スタック遷移）
 *   └── UserProfileScreen     # ユーザープロフィール（スタック遷移）
 *
 * isLoggedIn の状態に応じて初期画面を切り替える
 */

import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { FontAwesome } from '@expo/vector-icons';
import { Colors } from '../utils/theme';
import { useAuthStore } from '../store/authStore';

import LoginScreen from '../screens/LoginScreen';
import HomeScreen from '../screens/HomeScreen';
import SearchScreen from '../screens/SearchScreen';
import NotificationsScreen from '../screens/NotificationsScreen';
import MessagesScreen from '../screens/MessagesScreen';
import ProfileScreen from '../screens/ProfileScreen';
import TweetDetailScreen from '../screens/TweetDetailScreen';
import UserProfileScreen from '../screens/UserProfileScreen';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

/**
 * BottomTab ナビゲーター
 * ログイン後のメイン画面群を管理する
 */
const TabNavigator = () => (
  <Tab.Navigator
    screenOptions={{
      headerShown: false,
      tabBarStyle: {
        backgroundColor: Colors.background,
        borderTopColor: Colors.border,
        borderTopWidth: 0.5,
        paddingBottom: 28,
        paddingTop: 8,
        height: 70,
      },
      tabBarActiveTintColor: Colors.textPrimary,
      tabBarInactiveTintColor: Colors.textSecondary,
      tabBarShowLabel: false,
    }}
  >
    <Tab.Screen
      name="Home"
      component={HomeScreen}
      options={{
        tabBarIcon: ({ color }) => <FontAwesome name="home" size={24} color={color} />,
      }}
    />
    <Tab.Screen
      name="Search"
      component={SearchScreen}
      options={{
        tabBarIcon: ({ color }) => <FontAwesome name="search" size={22} color={color} />,
      }}
    />
    <Tab.Screen
      name="Notifications"
      component={NotificationsScreen}
      options={{
        tabBarIcon: ({ color, focused }) => (
          <FontAwesome name={focused ? 'bell' : 'bell-o'} size={22} color={color} />
        ),
      }}
    />
    <Tab.Screen
      name="Messages"
      component={MessagesScreen}
      options={{
        tabBarIcon: ({ color, focused }) => (
          <FontAwesome name={focused ? 'envelope' : 'envelope-o'} size={22} color={color} />
        ),
      }}
    />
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
 * isLoggedIn の状態に応じて初期画面を切り替える
 * - 未ログイン → Login 画面
 * - ログイン済み → Main（タブ）画面
 */
const RootNavigator = () => {
  const { isLoggedIn } = useAuthStore();

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {!isLoggedIn ? (
          // 未ログイン時はログイン画面のみ表示
          <Stack.Screen name="Login" component={LoginScreen} />
        ) : (
          // ログイン済みはタブ画面・詳細画面を表示
          <>
            <Stack.Screen name="Main" component={TabNavigator} />
            <Stack.Screen
              name="TweetDetail"
              component={TweetDetailScreen}
              options={{ animation: 'slide_from_right' }}
            />
            <Stack.Screen
              name="UserProfile"
              component={UserProfileScreen}
              options={{ animation: 'slide_from_right' }}
            />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default RootNavigator;