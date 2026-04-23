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
import EditProfileScreen from '../screens/EditProfileScreen';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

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
    <Tab.Screen name="Home" component={HomeScreen}
      options={{ tabBarIcon: ({ color }) => <FontAwesome name="home" size={24} color={color} /> }}
    />
    <Tab.Screen name="Search" component={SearchScreen}
      options={{ tabBarIcon: ({ color }) => <FontAwesome name="search" size={22} color={color} /> }}
    />
    <Tab.Screen name="Notifications" component={NotificationsScreen}
      options={{ tabBarIcon: ({ color, focused }) => <FontAwesome name={focused ? 'bell' : 'bell-o'} size={22} color={color} /> }}
    />
    <Tab.Screen name="Messages" component={MessagesScreen}
      options={{ tabBarIcon: ({ color, focused }) => <FontAwesome name={focused ? 'envelope' : 'envelope-o'} size={22} color={color} /> }}
    />
    <Tab.Screen name="Profile" component={ProfileScreen}
      options={{ tabBarIcon: ({ color, focused }) => <FontAwesome name={focused ? 'user' : 'user-o'} size={22} color={color} /> }}
    />
  </Tab.Navigator>
);

const RootNavigator = () => {
  // AsyncStorage から復元した isLoggedIn を使って即座に画面を決定
  // Firebase Auth の確認は App.tsx でバックグラウンドに行う
  const { isLoggedIn } = useAuthStore();

  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: Colors.background },
        }}
      >
        {!isLoggedIn ? (
          <Stack.Screen name="Login" component={LoginScreen} />
        ) : (
          <>
            <Stack.Screen name="Main" component={TabNavigator} />
            <Stack.Screen name="TweetDetail" component={TweetDetailScreen}
              options={{ animation: 'slide_from_right' }} />
            <Stack.Screen name="UserProfile" component={UserProfileScreen}
              options={{ animation: 'slide_from_right' }} />
            <Stack.Screen name="EditProfile" component={EditProfileScreen}
              options={{ animation: 'slide_from_bottom' }} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default RootNavigator;