import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import {
  ChevronLeft,
  ChevronRight,
  Waypoints,
  Mountain,
  Bookmark,
  Settings,
  LogOut,
} from 'lucide-react-native';
import { COLORS } from '../../src/constants/theme';
import { Card } from '../../src/components/common';
import { supabase } from '../../src/lib/supabase';

const DANGER_COLOR = '#D64545';

const MOCK_PROFILE = {
  name: 'Ayşe Yılmaz',
  bio: 'Hayat yeni yerler keşfetmek için var.',
  avatarUrl:
    'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=200&h=200&fit=crop',
};

const STATS = [
  { id: 'cities', label: 'ŞEHİR', value: '24' },
  { id: 'routes', label: 'ROTA', value: '12' },
  { id: 'journal', label: 'GÜNLÜK', value: '45' },
];

const MENU_ITEMS = [
  {
    id: 'routes',
    title: 'Rotalarım',
    subtitle: '12 Rota',
    icon: Waypoints,
  },
  {
    id: 'visited',
    title: 'Gezip Gördüklerim',
    subtitle: '24 Yer',
    icon: Mountain,
  },
  {
    id: 'saved',
    title: 'Kaydedilenler',
    subtitle: '30 Yer',
    icon: Bookmark,
  },
];

export default function ProfileScreen() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [loadingUser, setLoadingUser] = useState(true);
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    let isMounted = true;

    async function fetchUser() {
      try {
        setLoadingUser(true);
        const { data, error } = await supabase.auth.getUser();
        if (error) {
          console.error('Kullanıcı bilgisi alınırken hata oluştu:', error);
        }
        if (isMounted) {
          setUser(data?.user || null);
        }
      } catch (err) {
        console.error('Kullanıcı bilgisi alınırken beklenmeyen hata:', err);
      } finally {
        if (isMounted) setLoadingUser(false);
      }
    }

    fetchUser();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (isMounted) {
        setUser(session?.user || null);
      }
    });

    return () => {
      isMounted = false;
      subscription?.unsubscribe();
    };
  }, []);

  const handleSignOut = async () => {
    try {
      setSigningOut(true);
      const { error } = await supabase.auth.signOut();
      if (error) {
        console.error('Çıkış yapılırken hata oluştu:', error);
      }
    } catch (err) {
      console.error('Çıkış yapılırken beklenmeyen hata:', err);
    } finally {
      setUser(null);
      setSigningOut(false);
      router.replace('/login');
    }
  };

  const displayName =
    user?.user_metadata?.full_name || user?.email || MOCK_PROFILE.name;
  const avatarUrl = user?.user_metadata?.avatar_url || MOCK_PROFILE.avatarUrl;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.headerIconBtn}
          onPress={() => router.back()}
          activeOpacity={0.7}
        >
          <ChevronLeft size={24} color={COLORS.textDark} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Gezelim Görelim</Text>
        <Image source={{ uri: avatarUrl }} style={styles.headerAvatar} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <LinearGradient
          colors={[COLORS.primaryLight, COLORS.cardBg]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.profileCard}
        >
          <Image source={{ uri: avatarUrl }} style={styles.avatar} />

          {loadingUser ? (
            <ActivityIndicator
              size="small"
              color={COLORS.primary}
              style={{ marginTop: 14 }}
            />
          ) : (
            <>
              <Text style={styles.userName}>{displayName}</Text>
              <Text style={styles.userBio}>"{MOCK_PROFILE.bio}"</Text>
            </>
          )}

          <View style={styles.statsRow}>
            {STATS.map((stat, index) => (
              <React.Fragment key={stat.id}>
                <View style={styles.statItem}>
                  <Text style={styles.statValue}>{stat.value}</Text>
                  <Text style={styles.statLabel}>{stat.label}</Text>
                </View>
                {index < STATS.length - 1 && (
                  <View style={styles.statDivider} />
                )}
              </React.Fragment>
            ))}
          </View>
        </LinearGradient>

        <View style={styles.menuList}>
          {MENU_ITEMS.map((item) => {
            const IconComponent = item.icon;
            return (
              <Card
                key={item.id}
                variant="default"
                style={styles.menuCard}
                onPress={() => {
                  if (item.id === 'routes') {
                    router.push('/profile/rotalarim');
                  } else if (item.id === 'visited') {
                    router.push('/profile/gezip-gorduklerim');
                  } else if (item.id === 'saved') {
                    router.push('/profile/kaydedilenler');
                  }
                }}
                activeOpacity={0.85}
              >
                <View style={styles.menuRow}>
                  <View style={styles.menuIconCircle}>
                    <IconComponent size={20} color={COLORS.primaryDark} />
                  </View>
                  <View style={styles.menuTextWrapper}>
                    <Text style={styles.menuTitle}>{item.title}</Text>
                    <Text style={styles.menuSubtitle}>{item.subtitle}</Text>
                  </View>
                  <ChevronRight size={20} color={COLORS.textMuted} />
                </View>
              </Card>
            );
          })}
        </View>

        <Card variant="default" style={styles.settingsCard}>
          <TouchableOpacity
            style={styles.settingsRow}
            activeOpacity={0.7}
            onPress={() => router.push('/profile/ayarlar')}
          >
            <View style={styles.settingsRowLeft}>
              <Settings size={20} color={COLORS.textDark} />
              <Text style={styles.settingsLabel}>Ayarlar</Text>
            </View>
            <ChevronRight size={20} color={COLORS.textMuted} />
          </TouchableOpacity>

          <View style={styles.settingsDivider} />

          <TouchableOpacity
            style={styles.settingsRow}
            activeOpacity={0.7}
            onPress={handleSignOut}
            disabled={signingOut}
          >
            <View style={styles.settingsRowLeft}>
              <LogOut size={20} color={DANGER_COLOR} />
              <Text style={styles.signOutLabel}>
                {signingOut ? 'Çıkış yapılıyor...' : 'Çıkış Yap'}
              </Text>
            </View>
          </TouchableOpacity>
        </Card>

        <View style={{ height: 100 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.neutral },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  headerIconBtn: {
    width: 36,
    height: 36,
    alignItems: 'flex-start',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.primaryDark,
  },
  headerAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: COLORS.cardBg,
  },
  content: { flex: 1, paddingHorizontal: 20 },
  profileCard: {
    borderRadius: 24,
    alignItems: 'center',
    paddingVertical: 28,
    paddingHorizontal: 20,
    marginTop: 4,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  avatar: {
    width: 96,
    height: 96,
    borderRadius: 48,
    borderWidth: 3,
    borderColor: COLORS.cardBg,
  },
  userName: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.textDark,
    marginTop: 14,
  },
  userBio: {
    fontSize: 13,
    fontStyle: 'italic',
    color: COLORS.textMuted,
    marginTop: 4,
    textAlign: 'center',
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 22,
    width: '100%',
    justifyContent: 'center',
  },
  statItem: {
    alignItems: 'center',
    paddingHorizontal: 22,
  },
  statValue: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.primaryDark,
  },
  statLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textMuted,
    marginTop: 2,
    letterSpacing: 0.3,
  },
  statDivider: {
    width: 1,
    height: 32,
    backgroundColor: COLORS.border,
  },
  menuList: {
    marginTop: 20,
    gap: 14,
  },
  menuCard: {
    paddingVertical: 4,
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 14,
  },
  menuIconCircle: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuTextWrapper: {
    flex: 1,
  },
  menuTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textDark,
  },
  menuSubtitle: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  settingsCard: {
    marginTop: 20,
    paddingHorizontal: 4,
  },
  settingsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  settingsRowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  settingsLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.textDark,
  },
  signOutLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: DANGER_COLOR,
  },
  settingsDivider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginHorizontal: 16,
  },
});