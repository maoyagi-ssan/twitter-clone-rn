import React from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { FontAwesome } from '@expo/vector-icons';
import { Colors, Spacing } from '../utils/theme';

type TabKey = 'Home' | 'Search' | 'Notifications' | 'Messages' | 'Profile';

interface Tab {
  key: TabKey;
  icon: string;
  activeIcon: string;
}

interface BottomTabBarProps {
  activeTab: TabKey;
  onTabPress: (key: TabKey) => void;
}

const TABS: Tab[] = [
  { key: 'Home',          icon: 'home',         activeIcon: 'home' },
  { key: 'Search',        icon: 'search',       activeIcon: 'search' },
  { key: 'Notifications', icon: 'bell-o',       activeIcon: 'bell' },
  { key: 'Messages',      icon: 'envelope-o',   activeIcon: 'envelope' },
  { key: 'Profile',       icon: 'user-o',       activeIcon: 'user' },
];

const BottomTabBar: React.FC<BottomTabBarProps> = ({ activeTab, onTabPress }) => {
  return (
    <View style={styles.container}>
      {TABS.map(tab => {
        const isActive = activeTab === tab.key;
        return (
          <TouchableOpacity
            key={tab.key}
            style={styles.tab}
            onPress={() => onTabPress(tab.key)}
            activeOpacity={0.7}
          >
            <FontAwesome
              name={(isActive ? tab.activeIcon : tab.icon) as any}
              size={24}
              color={isActive ? Colors.textPrimary : Colors.textSecondary}
            />
            {isActive && <View style={styles.dot} />}
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: Colors.background,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: Colors.border,
    paddingBottom: 28,
    paddingTop: Spacing.sm,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: Spacing.sm,
  },
  dot: {
    position: 'absolute',
    bottom: 2,
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.primary,
  },
});

export default BottomTabBar;
