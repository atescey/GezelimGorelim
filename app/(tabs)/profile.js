import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { LogIn, LogOut, UserPlus } from 'lucide-react-native';
import { COLORS } from '../../src/constants/theme';
import { Button } from '../../src/components/common';
import { supabase } from '../../src/lib/supabase';

export default function ProfileScreen() {
  const router = useRouter();
  const [user, setUser] = useState(null);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setUser(data.user);
    });

    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user || null);
    });

    return () => {
      authListener?.subscription?.unsubscribe();
    };
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setUser(null);
    router.replace('/login');
  };

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Profil</Text>

      {user ? (
        <View style={styles.userCard}>
          <Text style={styles.userEmail}>{user.email}</Text>
          <Button
            variant="secondary"
            label="Çıkış Yap"
            icon={LogOut}
            onPress={handleLogout}
            style={styles.btn}
          />
        </View>
      ) : (
        <View style={styles.authBox}>
          <Text style={styles.infoText}>Giriş yapılmamış</Text>
          <Button
            variant="primary"
            label="Giriş Yap"
            icon={LogIn}
            onPress={() => router.push('/login')}
            style={styles.btn}
          />
          <Button
            variant="secondary"
            label="Kaydol"
            icon={UserPlus}
            onPress={() => router.push('/register')}
            style={styles.btn}
          />
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.neutral,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: COLORS.primaryDark,
    marginBottom: 20,
  },
  userCard: {
    alignItems: 'center',
    gap: 16,
  },
  userEmail: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textDark,
  },
  authBox: {
    alignItems: 'center',
    gap: 12,
    width: '100%',
  },
  infoText: {
    fontSize: 14,
    color: COLORS.textMuted,
    marginBottom: 8,
  },
  btn: {
    width: 220,
  },
});
