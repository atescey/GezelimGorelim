import React, { useState } from 'react';
import { StyleSheet, View, Text, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Compass, Mail, Lock, User, UserPlus } from 'lucide-react-native';
import { COLORS } from '../../constants/theme';
import { Button, Input } from '../../components/common';
import { supabase } from '../../lib/supabase';

export default function RegisterScreen() {
  const router = useRouter();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const handleRegister = async () => {
    if (!fullName.trim() || !email.trim() || !password.trim() || !confirmPassword.trim()) {
      setErrorMessage('Lütfen tüm alanları doldurun.');
      return;
    }

    if (password !== confirmPassword) {
      setErrorMessage('Şifreler birbiriyle eşleşmiyor.');
      return;
    }

    if (password.length < 6) {
      setErrorMessage('Şifre en az 6 karakter olmalıdır.');
      return;
    }

    try {
      setLoading(true);
      setErrorMessage('');
      setSuccessMessage('');

      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password: password,
        options: {
          data: { full_name: fullName.trim() },
        },
      });

      if (error) {
        setErrorMessage(error.message || 'Kayıt olunamadı.');
      } else {
        setSuccessMessage('Kayıt başarılı! Lütfen giriş yapın.');
        setTimeout(() => {
          router.replace('/login');
        }, 2000);
      }
    } catch (err) {
      setErrorMessage('Kayıt olunurken beklenmeyen bir hata oluştu.');
      console.error('Register error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Logo & Başlık */}
        <View style={styles.headerContainer}>
          <View style={styles.iconCircle}>
            <Compass size={40} color={COLORS.primaryDark} />
          </View>
          <Text style={styles.title}>Hesap Oluşturun</Text>
          <Text style={styles.subtitle}>Gezelim Görelim ile keşfetmeye başlayın</Text>
        </View>

        {/* Form Alanı */}
        <View style={styles.form}>
          {errorMessage ? (
            <View style={styles.errorContainer}>
              <Text style={styles.errorText}>{errorMessage}</Text>
            </View>
          ) : null}

          {successMessage ? (
            <View style={styles.successContainer}>
              <Text style={styles.successText}>{successMessage}</Text>
            </View>
          ) : null}

          {/* Ad Soyad Alanı E-postanın Üstüne Eklendi */}
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Ad Soyad</Text>
            <Input
              icon={User}
              placeholder="Adınız Soyadınız"
              value={fullName}
              onChangeText={setFullName}
              autoCapitalize="words"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>E-posta</Text>
            <Input
              icon={Mail}
              placeholder="ornek@email.com"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Şifre</Text>
            <Input
              icon={Lock}
              placeholder="En az 6 karakter"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Şifre Tekrarı</Text>
            <Input
              icon={Lock}
              placeholder="Şifrenizi tekrar girin"
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              secureTextEntry
            />
          </View>

          <Button
            variant="primary"
            label={loading ? 'Kayıt Yapılıyor...' : 'Kaydol'}
            icon={UserPlus}
            onPress={handleRegister}
            disabled={loading}
            style={styles.submitButton}
          />

          <View style={styles.footerRow}>
            <Text style={styles.footerText}>Zaten hesabınız var mı?</Text>
            <Button
              variant="text"
              label="Giriş yapın"
              onPress={() => router.push('/login')}
            />
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.neutral,
  },
  content: {
    paddingHorizontal: 24,
    paddingVertical: 30,
    justifyContent: 'center',
  },
  headerContainer: {
    alignItems: 'center',
    marginBottom: 28,
  },
  iconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    color: COLORS.primaryDark,
  },
  subtitle: {
    fontSize: 14,
    color: COLORS.textMuted,
    marginTop: 6,
  },
  form: {
    gap: 14,
  },
  inputGroup: {
    gap: 6,
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textDark,
  },
  errorContainer: {
    backgroundColor: '#FFEBEB',
    borderColor: '#FFC1C1',
    borderWidth: 1,
    padding: 12,
    borderRadius: 12,
  },
  errorText: {
    color: '#D32F2F',
    fontSize: 13,
    textAlign: 'center',
  },
  successContainer: {
    backgroundColor: '#E8F8F5',
    borderColor: '#A3E4D7',
    borderWidth: 1,
    padding: 12,
    borderRadius: 12,
  },
  successText: {
    color: '#117A65',
    fontSize: 13,
    textAlign: 'center',
  },
  submitButton: {
    marginTop: 10,
    width: '100%',
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: 12,
  },
  footerText: {
    fontSize: 13,
    color: COLORS.textMuted,
  },
});