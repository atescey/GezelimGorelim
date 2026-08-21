import React, { useState } from 'react';
import { StyleSheet, View, Text, ScrollView, TouchableOpacity, KeyboardAvoidingView, Platform, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Compass, Mail, Lock, ArrowRight } from 'lucide-react-native';
import { FontAwesome } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { COLORS } from '../../constants/theme';
import { Button, Card, Input } from '../../components/common';
import { supabase } from '../../lib/supabase';

export default function LoginScreen() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleLogin = async () => {
    if (!email || !password) {
      setErrorMessage('Lütfen tüm alanları doldurun.');
      return;
    }

    try {
      setLoading(true);
      setErrorMessage('');

      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        setErrorMessage(error.message.includes('Invalid login credentials') ? 'E-posta veya şifre hatalı.' : error.message);
        return;
      }

      router.replace('/(tabs)');
    } catch (err) {
      setErrorMessage('Beklenmeyen bir hata oluştu.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.keyboardView}>
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <View style={styles.headerContainer}>
            <View style={styles.logoCircle}>
              <Compass size={28} color={COLORS.cardBg} />
            </View>
            <Text style={styles.title}>Gezelim Görelim</Text>
            <Text style={styles.subtitle}>Plan your next peaceful exploration.</Text>
          </View>

          <Card style={styles.cardContainer}>
            {errorMessage ? <View style={styles.errorContainer}><Text style={styles.errorText}>{errorMessage}</Text></View> : null}

            {/* Google Butonu (Orijinal Renkli Logo) */}
            <TouchableOpacity style={styles.socialButton}>
              <Image 
                source={{ uri: 'https://www.gstatic.com/images/branding/product/1x/gsa_512dp.png' }} 
                style={styles.googleIcon} 
                resizeMode="contain"
              />
              <Text style={styles.socialButtonText}>Continue with Google</Text>
            </TouchableOpacity>

            {/* Apple Butonu */}
            <TouchableOpacity style={styles.socialButton}>
              <FontAwesome name="apple" size={20} color="#000" style={styles.socialIcon} />
              <Text style={styles.socialButtonText}>Continue with Apple</Text>
            </TouchableOpacity>

            <View style={styles.dividerContainer}>
              <View style={styles.dividerLine} /><Text style={styles.dividerText}>OR</Text><View style={styles.dividerLine} />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Email</Text>
              <Input placeholder="hello@example.com" value={email} onChangeText={setEmail} icon={Mail} keyboardType="email-address" autoCapitalize="none" style={styles.inputBox} />
            </View>

            <View style={styles.inputGroup}>
              <View style={styles.passwordHeader}><Text style={styles.inputLabel}>Password</Text></View>
              <Input placeholder="••••••••" value={password} onChangeText={setPassword} secureTextEntry icon={Lock} style={styles.inputBox} />
            </View>

            <Button
              variant="primary"
              label={loading ? 'Giriş Yapılıyor...' : 'Giriş Yap'}
              icon={ArrowRight}
              iconPosition="right"
              disabled={loading}
              style={styles.loginButton}
              onPress={handleLogin}
            />

            <View style={styles.footerRow}>
              <Text style={styles.footerText}>Don't have an account? </Text>
              <TouchableOpacity onPress={() => router.push('/register')}>
                <Text style={styles.signupText}>Kayıt Ol</Text>
              </TouchableOpacity>
            </View>
          </Card>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.neutral },
  keyboardView: { flex: 1 },
  content: { padding: 20, justifyContent: 'center', flexGrow: 1 },
  headerContainer: { alignItems: 'center', marginBottom: 24 },
  logoCircle: { width: 56, height: 56, borderRadius: 28, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  title: { fontSize: 22, fontWeight: '800', color: COLORS.primaryDark, marginBottom: 4 },
  subtitle: { fontSize: 13, color: COLORS.textMuted },
  cardContainer: { padding: 20, borderRadius: 24 },
  errorContainer: { backgroundColor: '#FFE6E6', padding: 10, borderRadius: 12, marginBottom: 16 },
  errorText: { color: '#D8000C', fontSize: 12, fontWeight: '600', textAlign: 'center' },
  socialButton: { 
    backgroundColor: COLORS.cardBg, 
    borderWidth: 1, 
    borderColor: COLORS.border, 
    marginBottom: 12, 
    height: 48, 
    borderRadius: 24,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    position: 'relative'
  },
  googleIcon: {
    width: 20,
    height: 20,
    position: 'absolute',
    left: 20,
  },
  socialIcon: {
    position: 'absolute',
    left: 20,
  },
  socialButtonText: { 
    color: COLORS.textDark, 
    fontSize: 14, 
    fontWeight: '600',
    flex: 1,
    textAlign: 'center'
  },
  dividerContainer: { flexDirection: 'row', alignItems: 'center', marginVertical: 16 },
  dividerLine: { flex: 1, height: 1, backgroundColor: COLORS.border },
  dividerText: { marginHorizontal: 12, fontSize: 12, color: COLORS.textMuted, fontWeight: '600' },
  inputGroup: { marginBottom: 16 },
  inputLabel: { fontSize: 13, fontWeight: '600', color: COLORS.textDark, marginBottom: 6 },
  passwordHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  inputBox: { backgroundColor: COLORS.cardBg, borderColor: COLORS.border },
  loginButton: { marginTop: 8, height: 48, borderRadius: 24 },
  footerRow: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginTop: 20 },
  footerText: { fontSize: 13, color: COLORS.textMuted },
  signupText: { fontSize: 13, fontWeight: '700', color: COLORS.primaryDark },
});