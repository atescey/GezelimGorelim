import React, { useEffect, useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  Image,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import {
  ChevronLeft,
  Search,
  Landmark,
  Utensils,
  TreePine,
  Compass,
  Sparkles,
  Waves,
  Palmtree,
  Mountain,
} from 'lucide-react-native';
import { COLORS } from '../../src/constants/theme';
import { Button, Card, Badge } from '../../src/components/common';
import { supabase } from '../../src/lib/supabase';

const TAG_ICON_MAP = {
  Tarihi: Landmark,
  Gastronomi: Utensils,
  Boğaz: Waves,
  Doğa: TreePine,
  Macera: Compass,
  Plaj: Palmtree,
  Yayla: Mountain,
};

function getTagIcon(tag) {
  if (!tag) return null;
  return TAG_ICON_MAP[tag] || null;
}

const CATEGORY_CONFIG = {
  tarihi: { title: 'Tarihi Yerler', icon: Landmark },
  yemek: { title: 'Yemek Önerileri', icon: Utensils },
  doga: { title: 'Doğa & Parklar', icon: TreePine },
  plaj: { title: 'Plajlar & Koylar', icon: Compass },
};

export default function CityDetailScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();

  const [city, setCity] = useState(null);
  const [places, setPlaces] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchCityDetails() {
      if (!id) return;
      try {
        setLoading(true);
        setError(null);

        // Şehir detaylarını çek
        const { data: cityData, error: cityErr } = await supabase
          .from('cities')
          .select('*')
          .eq('id', id)
          .single();

        if (cityErr) throw cityErr;

        // Şehre ait mekanları çek
        const { data: placesData, error: placesErr } = await supabase
          .from('places')
          .select('*')
          .eq('city_id', id);

        if (placesErr) throw placesErr;

        setCity(cityData);
        setPlaces(placesData || []);
      } catch (err) {
        console.error('Şehir detayları çekilirken hata oluştu:', err);
        setError(err.message || 'Şehir detayları yüklenemedi.');
      } finally {
        setLoading(false);
      }
    }

    fetchCityDetails();
  }, [id]);

  if (loading) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </SafeAreaView>
    );
  }

  if (error || !city) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <Text style={styles.errorText}>
          {error || 'Şehir bulunamadı.'}
        </Text>
        <Button
          variant="secondary"
          label="Geri Dön"
          icon={ChevronLeft}
          onPress={() => router.back()}
          style={{ marginTop: 16 }}
        />
      </SafeAreaView>
    );
  }

  // Kategorilere göre mekanları grupla
  const groupedPlaces = places.reduce((acc, place) => {
    const cat = place.category || 'diger';
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(place);
    return acc;
  }, {});

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      {/* Şeffaf Üst Header */}
      <View style={styles.header}>
        <Button
          variant="icon"
          icon={ChevronLeft}
          onPress={() => router.back()}
        />
        <Text style={styles.headerTitle}>Gezelim Görelim</Text>
        <Button
          variant="icon"
          icon={Search}
          onPress={() => {}}
        />
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Hero Görseli & Gradient Overlay */}
        <View style={styles.heroContainer}>
          <Image
            source={{ uri: city.hero_image_url || city.card_image_url }}
            style={styles.heroImage}
          />
          <LinearGradient
            colors={['transparent', 'rgba(0,0,0,0.8)']}
            style={styles.heroGradient}
          >
            <Text style={styles.cityName}>{city.name}</Text>
            {city.tagline ? (
              <Text style={styles.cityTagline}>{city.tagline}</Text>
            ) : null}
          </LinearGradient>
        </View>

        {/* Açıklama & Etiketler */}
        <View style={styles.infoSection}>
          {city.description ? (
            <Text style={styles.descriptionText}>{city.description}</Text>
          ) : null}

          {Array.isArray(city.tags) && city.tags.length > 0 && (
            <View style={styles.badgeRow}>
              {city.tags.map((tag, idx) => (
                <Badge
                  key={idx}
                  label={tag}
                  variant="primary"
                  icon={getTagIcon(tag)}
                />
              ))}
            </View>
          )}
        </View>

        {/* Kategorilere Göre Mekan Listeleri */}
        <View style={styles.placesContainer}>
          {Object.entries(CATEGORY_CONFIG).map(([categoryKey, config]) => {
            const categoryPlaces = groupedPlaces[categoryKey] || [];
            if (categoryPlaces.length === 0) return null;

            const IconComponent = config.icon;

            return (
              <View key={categoryKey} style={styles.categorySection}>
                {/* Section Header */}
                <View style={styles.sectionHeader}>
                  <View style={styles.sectionTitleRow}>
                    <IconComponent size={20} color={COLORS.primaryDark} />
                    <Text style={styles.sectionTitle}>{config.title}</Text>
                  </View>
                </View>

                {/* Yatay Mekan Kartları Listesi */}
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  style={styles.horizontalList}
                >
                  {categoryPlaces.map((place) => (
                    <Card
                      key={place.id}
                      variant="default"
                      style={styles.placeCard}
                    >
                      {place.image_url ? (
                        <Image
                          source={{ uri: place.image_url }}
                          style={styles.placeImage}
                        />
                      ) : null}
                      <View style={styles.placeCardBody}>
                        <Text style={styles.placeName}>{place.name}</Text>
                        {place.description ? (
                          <Text
                            style={styles.placeDescription}
                            numberOfLines={2}
                          >
                            {place.description}
                          </Text>
                        ) : null}
                      </View>
                    </Card>
                  ))}
                </ScrollView>
              </View>
            );
          })}
        </View>

        {/* Alt Buton Yüksekliği Kadar Boşluk */}
        <View style={{ height: 110 }} />
      </ScrollView>

      {/* Sabit Alt AI Rota Butonu */}
      <View style={styles.fixedBottomContainer}>
        <Button
          variant="primary"
          icon={Sparkles}
          label={`${city.name} için AI Rota Oluştur`}
          onPress={() => console.log(`${city.name} AI Rota Oluştur tıklandı.`)}
          style={styles.fullWidthButton}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.neutral,
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: COLORS.neutral,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  errorText: {
    fontSize: 15,
    color: COLORS.textDark,
    textAlign: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: COLORS.neutral,
    zIndex: 10,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.primaryDark,
  },
  scrollView: {
    flex: 1,
  },
  heroContainer: {
    width: '100%',
    height: 280,
    position: 'relative',
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  heroGradient: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 160,
    padding: 20,
    justifyContent: 'flex-end',
  },
  cityName: {
    fontSize: 28,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  cityTagline: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.9)',
    marginTop: 4,
    fontWeight: '500',
  },
  infoSection: {
    padding: 20,
  },
  descriptionText: {
    fontSize: 14,
    color: COLORS.textDark,
    lineHeight: 22,
  },
  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 14,
  },
  placesContainer: {
    paddingHorizontal: 20,
  },
  categorySection: {
    marginBottom: 24,
  },
  sectionHeader: {
    marginBottom: 12,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.textDark,
  },
  horizontalList: {
    marginHorizontal: -20,
    paddingLeft: 20,
  },
  placeCard: {
    width: 220,
    marginRight: 14,
  },
  placeImage: {
    width: '100%',
    height: 120,
  },
  placeCardBody: {
    padding: 12,
  },
  placeName: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textDark,
  },
  placeDescription: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 4,
    lineHeight: 16,
  },
  fixedBottomContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: COLORS.cardBg,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 24,
  },
  fullWidthButton: {
    width: '100%',
  },
});
