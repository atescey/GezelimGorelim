import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Tabs } from 'expo-router';
import { Compass, Map, Sparkles, BookOpen, User } from 'lucide-react-native';
import { COLORS } from '../../src/constants/theme';
import { Button } from '../../src/components/common';

function CustomTabBar({ state, navigation }) {
  const activeRoute = state.routes[state.index]?.name || 'index';

  return (
    <View style={styles.bottomNav}>
      {/* Keşfet Tab */}
      <TouchableOpacity
        style={styles.navItem}
        onPress={() => navigation.navigate('index')}
      >
        <View style={[styles.tabIconWrapper, activeRoute === 'index' && styles.activeTabIconWrapper]}>
          <Compass size={22} color={activeRoute === 'index' ? COLORS.primaryDark : COLORS.textMuted} />
        </View>
        <Text style={[styles.navText, activeRoute === 'index' && styles.activeNavText]}>
          Keşfet
        </Text>
      </TouchableOpacity>

      {/* Rotalar Tab */}
      <TouchableOpacity
        style={styles.navItem}
        onPress={() => navigation.navigate('routes')}
      >
        <View style={[styles.tabIconWrapper, activeRoute === 'routes' && styles.activeTabIconWrapper]}>
          <Map size={22} color={activeRoute === 'routes' ? COLORS.primaryDark : COLORS.textMuted} />
        </View>
        <Text style={[styles.navText, activeRoute === 'routes' && styles.activeNavText]}>
          Rotalar
        </Text>
      </TouchableOpacity>

      {/* Ortadaki Yuvarlak AI Butonu */}
      <View style={styles.fabContainer}>
        <Button
          variant="primary"
          icon={Sparkles}
          onPress={() => console.log('AI Button Pressed')}
          style={styles.fabButton}
          activeOpacity={0.9}
        />
      </View>

      {/* Günlük Tab */}
      <TouchableOpacity
        style={styles.navItem}
        onPress={() => navigation.navigate('journal')}
      >
        <View style={[styles.tabIconWrapper, activeRoute === 'journal' && styles.activeTabIconWrapper]}>
          <BookOpen size={22} color={activeRoute === 'journal' ? COLORS.primaryDark : COLORS.textMuted} />
        </View>
        <Text style={[styles.navText, activeRoute === 'journal' && styles.activeNavText]}>
          Günlük
        </Text>
      </TouchableOpacity>

      {/* Profil Tab */}
      <TouchableOpacity
        style={styles.navItem}
        onPress={() => navigation.navigate('profile')}
      >
        <View style={[styles.tabIconWrapper, activeRoute === 'profile' && styles.activeTabIconWrapper]}>
          <User size={22} color={activeRoute === 'profile' ? COLORS.primaryDark : COLORS.textMuted} />
        </View>
        <Text style={[styles.navText, activeRoute === 'profile' && styles.activeNavText]}>
          Profil
        </Text>
      </TouchableOpacity>
    </View>
  );
}

export default function TabsLayout() {
  return (
    <Tabs
      tabBar={(props) => <CustomTabBar {...props} />}
      screenOptions={{ headerShown: false }}
    >
      <Tabs.Screen name="index" options={{ title: 'Keşfet' }} />
      <Tabs.Screen name="routes" options={{ title: 'Rotalar' }} />
      <Tabs.Screen name="journal" options={{ title: 'Günlük' }} />
      <Tabs.Screen name="profile" options={{ title: 'Profil' }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  bottomNav: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 74,
    backgroundColor: COLORS.cardBg,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingBottom: 8,
  },
  navItem: { alignItems: 'center', justifyContent: 'center' },
  tabIconWrapper: { paddingHorizontal: 12, paddingVertical: 4, borderRadius: 16 },
  activeTabIconWrapper: { backgroundColor: COLORS.primaryLight },
  navText: { fontSize: 11, color: COLORS.textMuted, marginTop: 2, fontWeight: '500' },
  activeNavText: { color: COLORS.primaryDark, fontWeight: '700' },
  fabContainer: { top: -18, alignItems: 'center', justifyContent: 'center' },
  fabButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    paddingHorizontal: 0,
  },
});
