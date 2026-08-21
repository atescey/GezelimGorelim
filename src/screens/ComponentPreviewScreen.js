import React, { useState } from 'react';
import { StyleSheet, View, Text, ScrollView, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Search, MapPin, Landmark } from 'lucide-react-native';
import { COLORS } from '../constants/theme';
import { Button, Card, Input, Badge } from '../components/common';

/**
 * Ortak UI Bileşenlerini Görsel Olarak Test Etmek İçin Geçici Önizleme Ekranı
 */
export default function ComponentPreviewScreen() {
  const [searchText, setSearchText] = useState('');

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
        {/* Başlık */}
        <Text style={styles.headerTitle}>Bileşen Önizleme</Text>

        {/* 1. Button Örnekleri */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>1. Butonlar (Button)</Text>
          <View style={styles.buttonList}>
            <Button
              variant="primary"
              label="Primary Buton"
              icon={Search}
              onPress={() => {}}
            />
            <Button
              variant="secondary"
              label="Secondary Buton"
              icon={Search}
              onPress={() => {}}
            />
            <View style={styles.row}>
              <Text style={styles.subLabel}>Icon & Text Variants:</Text>
              <Button
                variant="icon"
                icon={Search}
                onPress={() => {}}
              />
              <Button
                variant="text"
                label="Tümünü gör"
                onPress={() => {}}
              />
            </View>
          </View>
        </View>

        {/* 2. Input Örneği */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>2. Girdi Alani (Input)</Text>
          <Input
            placeholder="Şehir veya yer ara..."
            icon={Search}
            value={searchText}
            onChangeText={setSearchText}
          />
        </View>

        {/* 3. Card Örnekleri */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>3. Kartlar (Card)</Text>
          
          {/* Yer Kartı Örneği */}
          <Text style={styles.subTitle}>Yer Kartı (Default Variant)</Text>
          <Card style={styles.placeCard} onPress={() => {}}>
            <Image
              source={{ uri: 'https://images.unsplash.com/photo-1548574505-5e239809ee19?w=500' }}
              style={styles.cardImage}
            />
            <View style={styles.cardFooter}>
              <View>
                <Text style={styles.cardTitle}>Kaş, Antalya</Text>
                <View style={styles.cardLocation}>
                  <MapPin size={12} color={COLORS.textMuted} />
                  <Text style={styles.cardCountry}>Türkiye</Text>
                </View>
              </View>
              <Badge label="Plaj" variant="default" />
            </View>
          </Card>

          {/* Kategori Kartı Örneği */}
          <Text style={[styles.subTitle, { marginTop: 14 }]}>Kategori Kartı (Compact Variant)</Text>
          <Card variant="compact" style={styles.categoryCard} onPress={() => {}}>
            <View style={styles.categoryIconCircle}>
              <Landmark size={24} color={COLORS.primaryDark} />
            </View>
            <Text style={styles.categoryTitle}>Müzeler</Text>
          </Card>
        </View>

        {/* 4. Badge Örnekleri */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>4. Rozetler (Badge)</Text>
          <View style={styles.badgeRow}>
            <Badge label="Default Badge" variant="default" />
            <Badge label="Primary Badge" variant="primary" />
          </View>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.neutral,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 20,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: COLORS.primaryDark,
    marginBottom: 20,
    textAlign: 'center',
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textDark,
    marginBottom: 12,
  },
  subTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textMuted,
    marginBottom: 8,
  },
  buttonList: {
    gap: 12,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  subLabel: {
    fontSize: 13,
    color: COLORS.textMuted,
  },
  placeCard: {
    width: '100%',
  },
  cardImage: {
    width: '100%',
    height: 150,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textDark,
  },
  cardLocation: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  cardCountry: {
    fontSize: 12,
    color: COLORS.textMuted,
  },
  categoryCard: {
    width: 140,
    paddingVertical: 18,
    alignItems: 'center',
  },
  categoryIconCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  categoryTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textDark,
  },
  badgeRow: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'center',
  },
});
