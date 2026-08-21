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
import { ChevronLeft, MapPin, Frown } from 'lucide-react-native';
import { COLORS } from '../src/constants/theme';
import { Button, Card, Badge } from '../src/components/common';
import { supabase } from '../src/lib/supabase';

export default function FilterResultsScreen() {
  const router = useRouter();
  const { tag, region } = useLocalSearchParams();

  const [cities, setCities] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchFilteredCities() {
      try {
        setLoading(true);
        const { data, error } = await supabase
          .from('cities')
          .select('id, name, country, description, card_image_url, card_tag, tags');

        if (error) throw error;

        let filtered = data || [];

        // Tema / Etiket filtresi
        if (tag) {
          filtered = filtered.filter((city) => {
            const matchesCardTag = city.card_tag?.toLowerCase().includes(tag.toLowerCase());
            const matchesTagsArray = Array.isArray(city.tags) && city.tags.some(t => t.toLowerCase().includes(tag.toLowerCase()));
            return matchesCardTag || matchesTagsArray;
          });
        }

        // Bölge filtresi
        if (region) {
          filtered = filtered.filter((city) =>
            city.description?.toLowerCase().includes(region.toLowerCase()) ||
            city.name?.toLowerCase().includes(region.toLowerCase())
          );
        }

        setCities(filtered);
      } catch (err) {
        console.error('Filtrelenmiş şehirler çekilirken hata:', err);
        setCities([]);
      } finally {
        setLoading(false);
      }
    }

    fetchFilteredCities();
  }, [tag, region]);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Üst Header */}
      <View style={styles.header}>
        <Button
          variant="icon"
          icon={ChevronLeft}
          onPress={() => router.back()}
        />
        <Text style={styles.headerTitle}>Filtreleme Sonuçları</Text>
        <View style={{ width: 48 }} />
      </View>

      {/* Aktif Filtre Rozetleri */}
      {(tag || region) ? (
        <View style={styles.activeFiltersRow}>
          {tag ? <Badge label={`Tema: ${tag}`} variant="primary" /> : null}
          {region ? <Badge label={`Bölge: ${region}`} variant="default" /> : null}
        </View>
      ) : null}

      {/* Liste İçeriği */}
      <ScrollView
        style={styles.content}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 40 }}
      >
        {loading ? (
          <View style={styles.centerContainer}>
            <ActivityIndicator size="large" color={COLORS.primary} />
          </View>
        ) : cities.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Frown size={48} color={COLORS.textMuted} />
            <Text style={styles.emptyTitle}>Eşleşen Yer Bulunamadı</Text>
            <Text style={styles.emptySubtitle}>
              Seçtiğiniz filtrelere uygun bir şehir henüz eklenmemiş olabilir. Filtreleri değiştirip tekrar deneyin.
            </Text>
            <Button
              variant="secondary"
              label="Filtreleri Değiştir"
              onPress={() => router.back()}
              style={{ marginTop: 16 }}
            />
          </View>
        ) : (
          <View style={styles.resultsList}>
            <Text style={styles.resultCountText}>
              {cities.length} destinasyon bulundu
            </Text>

            {cities.map((city) => (
              <Card
                key={city.id}
                variant="default"
                style={styles.resultCard}
                onPress={() => router.push(`/city/${city.id}`)}
                activeOpacity={0.85}
              >
                <Image
                  source={{ uri: city.card_image_url }}
                  style={styles.resultImage}
                />
                <View style={styles.resultCardBody}>
                  <View style={styles.cardHeaderRow}>
                    <Text style={styles.cityName}>{city.name}</Text>
                    {city.card_tag ? (
                      <Badge label={city.card_tag} variant="primary" />
                    ) : null}
                  </View>

                  <View style={styles.locationRow}>
                    <MapPin size={13} color={COLORS.textMuted} />
                    <Text style={styles.countryText}>{city.country}</Text>
                  </View>

                  {city.description ? (
                    <Text numberOfLines={2} style={styles.descriptionText}>
                      {city.description}
                    </Text>
                  ) : null}
                </View>
              </Card>
            ))}
          </View>
        )}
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
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  headerTitle: { fontSize: 18, fontWeight: '800', color: COLORS.primaryDark },
  activeFiltersRow: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  content: { flex: 1, paddingHorizontal: 20, paddingTop: 16 },
  centerContainer: { height: 300, alignItems: 'center', justifyContent: 'center' },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    paddingHorizontal: 20,
  },
  emptyTitle: { fontSize: 18, fontWeight: '800', color: COLORS.textDark, marginTop: 14 },
  emptySubtitle: {
    fontSize: 13,
    color: COLORS.textMuted,
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 18,
  },
  resultsList: { gap: 14 },
  resultCountText: { fontSize: 13, fontWeight: '600', color: COLORS.textMuted, marginBottom: 4 },
  resultCard: { overflow: 'hidden', borderRadius: 20 },
  resultImage: { width: '100%', height: 160 },
  resultCardBody: { padding: 16 },
  cardHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cityName: { fontSize: 16, fontWeight: '800', color: COLORS.textDark },
  locationRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4, marginBottom: 8 },
  countryText: { fontSize: 12, color: COLORS.textMuted },
  descriptionText: { fontSize: 13, color: COLORS.textDark, lineHeight: 18 },
});