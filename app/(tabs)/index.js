import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import {
  Compass,
  Search,
  SlidersHorizontal,
  MapPin,
  Utensils,
  Landmark,
  Building,
  TreePine,
} from 'lucide-react-native';
import { COLORS } from '../../src/constants/theme';
import { Button, Card, Input, Badge } from '../../src/components/common';
import { supabase } from '../../src/lib/supabase';

export default function ExploreScreen() {
  const router = useRouter();
  const [searchText, setSearchText] = useState('');
  const [cities, setCities] = useState([]);
  const [loadingCities, setLoadingCities] = useState(true);

  useEffect(() => {
    async function fetchCities() {
      try {
        setLoadingCities(true);
        const { data, error } = await supabase
          .from('cities')
          .select('id, name, country, card_image_url, card_tag');

        if (error) {
          console.error('Şehirler çekilirken hata oluştu:', error);
          setCities([]);
        } else {
          setCities(data || []);
        }
      } catch (err) {
        console.error('Şehirler çekilirken beklenmeyen hata:', err);
        setCities([]);
      } finally {
        setLoadingCities(false);
      }
    }

    fetchCities();
  }, []);

  const categories = [
    { id: '1', title: 'Müzeler', icon: Landmark },
    { id: '2', title: 'Restoranlar', icon: Utensils },
    { id: '3', title: 'Tarihi Yerler', icon: Building },
    { id: '4', title: 'Doğa Parkları', icon: TreePine },
  ];

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Üst Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Compass size={24} color={COLORS.primaryDark} />
          <Text style={styles.headerTitle}>Gezelim Görelim</Text>
        </View>
        <TouchableOpacity style={styles.headerSearchBtn}>
          <Search size={22} color={COLORS.textDark} />
        </TouchableOpacity>
      </View>

      {/* Ana İçerik */}
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Arama & Filtreleme */}
        <View style={styles.searchContainer}>
          <Input
            style={{ flex: 1 }}
            icon={Search}
            placeholder="Şehir veya yer ara..."
            value={searchText}
            onChangeText={setSearchText}
          />
          <Button
            variant="icon"
            icon={SlidersHorizontal}
            onPress={() => {}}
          />
        </View>

        {/* Senin İçin Önerilen Yerler */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Senin için önerilen yerler</Text>
          <Button
            variant="text"
            label="Tümünü gör"
            onPress={() => {}}
          />
        </View>

        {loadingCities ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="small" color={COLORS.primary} />
          </View>
        ) : (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.horizontalList}>
            {cities.map((item) => (
              <Card
                key={item.id}
                variant="default"
                style={styles.placeCard}
                onPress={() => router.push(`/city/${item.id}`)}
                activeOpacity={0.9}
              >
                <Image source={{ uri: item.card_image_url }} style={styles.placeCardImage} />
                <View style={styles.placeCardFooter}>
                  <View>
                    <Text style={styles.placeCardTitle}>{item.name}</Text>
                    <View style={styles.placeCardLocation}>
                      <MapPin size={12} color={COLORS.textMuted} />
                      <Text style={styles.placeCardCountry}>{item.country}</Text>
                    </View>
                  </View>
                  {item.card_tag ? (
                    <Badge label={item.card_tag} variant="default" />
                  ) : null}
                </View>
              </Card>
            ))}
          </ScrollView>
        )}

        {/* Popüler Destinasyonlar */}
        <Text style={[styles.sectionTitle, { marginTop: 24, marginBottom: 14 }]}>
          Popüler Destinasyonlar
        </Text>

        <View style={styles.gridContainer}>
          {categories.map((cat) => {
            const IconComponent = cat.icon;
            return (
              <Card
                key={cat.id}
                variant="compact"
                style={styles.categoryCard}
                onPress={() => {}}
                activeOpacity={0.8}
              >
                <View style={styles.categoryIconCircle}>
                  <IconComponent size={24} color={COLORS.primaryDark} />
                </View>
                <Text style={styles.categoryTitle}>{cat.title}</Text>
              </Card>
            );
          })}
        </View>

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
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  headerTitle: { fontSize: 22, fontWeight: '800', color: COLORS.primaryDark },
  headerSearchBtn: { padding: 4 },
  content: { flex: 1, paddingHorizontal: 20 },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 8,
    marginBottom: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: { fontSize: 18, fontWeight: '800', color: COLORS.textDark },
  horizontalList: { marginHorizontal: -20, paddingLeft: 20 },
  loadingContainer: {
    height: 160,
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeCard: {
    width: 250,
    marginRight: 14,
  },
  placeCardImage: { width: '100%', height: 140 },
  placeCardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
  },
  placeCardTitle: { fontSize: 14, fontWeight: 'bold', color: COLORS.textDark },
  placeCardLocation: { flexDirection: 'row', alignItems: 'center', gap: 2, marginTop: 2 },
  placeCardCountry: { fontSize: 11, color: COLORS.textMuted },
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    justifyContent: 'space-between',
  },
  categoryCard: {
    width: '48%',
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
  categoryTitle: { fontSize: 13, fontWeight: '700', color: COLORS.textDark },
});
