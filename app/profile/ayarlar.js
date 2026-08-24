import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import {
  ArrowLeft,
  ChevronRight,
  User,
  Shield,
  Bell,
  MapPin,
  Moon,
  HelpCircle,
  FileText,
  Trash2,
} from 'lucide-react-native';
import { COLORS } from '../../src/constants/theme';
import { Card } from '../../src/components/common';

export default function SettingsScreen() {
  const router = useRouter();
  
  // Tercihler için State'ler
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [locationEnabled, setLocationEnabled] = useState(true);
  const [darkModeEnabled, setDarkModeEnabled] = useState(false);

  // Satır (Row) render eden yardımcı fonksiyon
  const renderSettingsRow = (
    icon,
    title,
    type,
    toggleValue,
    onToggle,
    onPress,
    isLast,
    isDanger
  ) => {
    const IconComponent = icon;
    const textColor = isDanger ? '#D64545' : COLORS.textDark;

    return (
      <View key={title}>
        <TouchableOpacity 
          style={styles.rowContainer} 
          activeOpacity={type === 'link' ? 0.7 : 1}
          onPress={type === 'link' ? onPress : undefined}
        >
          <View style={styles.rowLeft}>
            <View style={[styles.iconWrapper, isDanger && { backgroundColor: '#FBDCDC' }]}>
              <IconComponent size={20} color={isDanger ? '#D64545' : COLORS.primaryDark} />
            </View>
            <Text style={[styles.rowTitle, { color: textColor }]}>{title}</Text>
          </View>

          <View style={styles.rowRight}>
            {type === 'link' ? (
              <ChevronRight size={20} color={COLORS.textMuted} />
            ) : (
              <Switch
                trackColor={{ false: COLORS.border, true: COLORS.primaryDark }}
                thumbColor="#FFFFFF"
                ios_backgroundColor={COLORS.border}
                onValueChange={onToggle}
                value={toggleValue}
              />
            )}
          </View>
        </TouchableOpacity>
        
        {/* Son eleman değilse araya çizgi koy */}
        {!isLast && <View style={styles.divider} />}
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      {/* Üst Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => router.back()}
          activeOpacity={0.7}
          style={styles.backBtn}
        >
          <ArrowLeft size={24} color={COLORS.primaryDark} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Ayarlar</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        
        <View style={styles.content}>
          
          {/* 1. HESAP AYARLARI */}
          <Text style={styles.sectionHeader}>Hesap</Text>
          <Card variant="default" style={styles.settingsCard}>
            {renderSettingsRow(User, "Profil Bilgileri", 'link', undefined, undefined, () => {}, false)}
            {renderSettingsRow(Shield, "Şifre ve Güvenlik", 'link', undefined, undefined, () => {}, true)}
          </Card>

          {/* 2. TERCİHLER */}
          <Text style={styles.sectionHeader}>Tercihler</Text>
          <Card variant="default" style={styles.settingsCard}>
            {renderSettingsRow(Bell, "Bildirimler", 'toggle', notificationsEnabled, setNotificationsEnabled, undefined, false)}
            {renderSettingsRow(MapPin, "Konum Servisleri", 'toggle', locationEnabled, setLocationEnabled, undefined, false)}
            {renderSettingsRow(Moon, "Karanlık Mod", 'toggle', darkModeEnabled, setDarkModeEnabled, undefined, true)}
          </Card>

          {/* 3. DESTEK VE HAKKINDA */}
          <Text style={styles.sectionHeader}>Destek & Hakkında</Text>
          <Card variant="default" style={styles.settingsCard}>
            {renderSettingsRow(HelpCircle, "Yardım Merkezi", 'link', undefined, undefined, () => {}, false)}
            {renderSettingsRow(FileText, "Gizlilik Politikası ve Şartlar", 'link', undefined, undefined, () => {}, true)}
          </Card>

          {/* 4. TEHLİKELİ ALAN */}
          <View style={styles.dangerZone}>
            <Card variant="default" style={styles.settingsCard}>
              {renderSettingsRow(Trash2, "Hesabı Sil", 'link', undefined, undefined, () => {}, true, true, true)}
            </Card>
          </View>

        </View>
        <View style={{ height: 60 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.neutral,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: COLORS.neutral,
  },
  backBtn: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.primaryDark,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 10,
  },
  sectionHeader: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textMuted,
    marginTop: 20,
    marginBottom: 10,
    marginLeft: 4,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  settingsCard: {
    padding: 0, 
    overflow: 'hidden',
  },
  rowContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
  rowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconWrapper: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowTitle: {
    fontSize: 15,
    fontWeight: '600',
  },
  rowRight: {
    justifyContent: 'center',
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginLeft: 60,
    marginRight: 16,
  },
  dangerZone: {
    marginTop: 24,
  },
});