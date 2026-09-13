import React, { useEffect, useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  Image,
  ActivityIndicator,
  Modal,
  TouchableOpacity,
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
  MapPin,
  X,
  Info,
} from 'lucide-react-native';
import { COLORS } from '../../src/constants/theme';
import { Button, Card, Badge } from '../../src/components/common';
import { supabase } from '../../src/lib/supabase';

// Şehir ve mekanlar için gezgin odaklı 2-3 cümlelik net hap bilgi çeken fonksiyon
async function fetchWikiSummary(titleQuery, isCity = false) {
  try {
    if (!titleQuery) return null;

    const cleanTitle = titleQuery.split('(')[0].trim();

    // Şehirlerde doğrudan ana maddeyi hedefle (Mersin ili, Mersin vb.)
    const targetTitles = isCity
      ? [`${cleanTitle} (il)`, cleanTitle, `${cleanTitle} ili`]
      : [cleanTitle];

    let rawExtract = '';
    let foundTitle = cleanTitle;

    for (const testTitle of targetTitles) {
      const url = `https://tr.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(
        testTitle.replace(/\s+/g, '_')
      )}`;

      const res = await fetch(url, {
        headers: {
          'User-Agent': 'GezelimGorelimApp/1.0 (contact: info@gezelimgorelim.com)',
          Accept: 'application/json',
        },
      });

      if (res.ok) {
        const data = await res.json();
        const lowerDesc = (data.description || '').toLowerCase();
        const lowerTitle = (data.title || '').toLowerCase();

        // Müze, valilik, emniyet, futbol kulübü gibi alakasız alt başlıkları ele
        const isSubEntity =
          lowerTitle.includes('müze') ||
          lowerTitle.includes('valilik') ||
          lowerTitle.includes('belediye') ||
          lowerTitle.includes('emniyet') ||
          lowerTitle.includes('üniversite') ||
          lowerDesc.includes('futbol kulübü');

        if (!isSubEntity && data.extract) {
          rawExtract = data.extract;
          foundTitle = data.title;
          break;
        }
      }
    }

    // Doğrudan bulunamazsa arama API'siyle fallback yap
    if (!rawExtract) {
      const searchUrl = `https://tr.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(
        isCity ? `${cleanTitle} ili` : cleanTitle
      )}&format=json&utf8=1`;

      const searchRes = await fetch(searchUrl, {
        headers: { 'User-Agent': 'GezelimGorelimApp/1.0', Accept: 'application/json' },
      });

      if (searchRes.ok) {
        const searchData = await searchRes.json();
        const results = searchData.query?.search;
        if (results && results.length > 0) {
          const best = isCity
            ? results.find(
                (r) =>
                  !r.title.toLowerCase().includes('müze') &&
                  !r.title.toLowerCase().includes('valilik') &&
                  !r.title.toLowerCase().includes('belediye')
              ) || results[0]
            : results[0];

          const extUrl = `https://tr.wikipedia.org/w/api.php?action=query&prop=extracts&exintro=1&explaintext=1&titles=${encodeURIComponent(
            best.title
          )}&format=json&utf8=1`;
          const extRes = await fetch(extUrl, {
            headers: { 'User-Agent': 'GezelimGorelimApp/1.0', Accept: 'application/json' },
          });

          if (extRes.ok) {
            const extData = await extRes.json();
            const pages = extData.query?.pages;
            const pId = pages ? Object.keys(pages)[0] : '-1';
            if (pId !== '-1') {
              rawExtract = pages[pId].extract || '';
              foundTitle = pages[pId].title;
            }
          }
        }
      }
    }

    if (!rawExtract) return null;

    // Cümleleri ayıkla ve bürokratik/istatistiki kısımları temizle
    const sentences = rawExtract
      .split(/\.\s+/)
      .map((s) => s.trim())
      .filter((s) => {
        const l = s.toLowerCase();
        return (
          s.length > 25 &&
          !l.includes('posta kodu') &&
          !l.includes('nüfusu') &&
          !l.includes('yüzölçümü') &&
          !l.includes('rakımı') &&
          !l.includes('tüik') &&
          !l.includes('ilçesine bağlı bir köy') &&
          !l.includes('telefon alan kodu')
        );
      });

    // En açıklayıcı ilk 2-3 cümleyi birleştirip hap bilgi olarak sun
    const curatedDesc = sentences.slice(0, 3).join('. ') + '.';

    return {
      title: foundTitle,
      description: curatedDesc,
    };
  } catch (error) {
    return null;
  }
}

function normalizeText(text) {
  if (text === null || text === undefined) return '';
  const str = String(text);
  return str
    .toLocaleLowerCase('tr-TR')
    .replace(/i̇/g, 'i')
    .replace(/ı/g, 'i')
    .replace(/ğ/g, 'g')
    .replace(/ü/g, 'u')
    .replace(/ş/g, 's')
    .replace(/ö/g, 'o')
    .replace(/ç/g, 'c')
    .trim();
}

const TAG_ICON_MAP = {
  Tarihi: Landmark,
  Gastronomi: Utensils,
  Boğaz: Waves,
  Doğa: TreePine,
  Macera: Compass,
  Plaj: Palmtree,
  Yayla: Mountain,
};

function categorizePlace(place) {
  const name = (place.name || '').toLowerCase();
  const cat = (place.category || '').toLowerCase();

  if (name.includes('müze') || name.includes('museum') || cat.includes('museum')) return 'museum';
  if (name.includes('park') || name.includes('bahçe') || name.includes('koru') || name.includes('orman') || cat.includes('park')) return 'doga';
  if (
    name.includes('saray') ||
    name.includes('palace') ||
    name.includes('kale') ||
    name.includes('cami') ||
    name.includes('sarnıç') ||
    name.includes('kule') ||
    name.includes('tarih') ||
    cat.includes('historic') ||
    cat.includes('monument')
  ) {
    return 'tarihi';
  }
  return 'populer';
}

const CATEGORY_CONFIG = {
  tarihi: { title: 'Tarihi Yapılar & Simgeler', icon: Landmark },
  museum: { title: 'Müzeler & Galeri Alanları', icon: Landmark },
  doga: { title: 'Parklar & Doğa', icon: TreePine },
  populer: { title: 'Popüler Keşif Noktaları', icon: Sparkles },
};

export default function CityDetailScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();

  const [city, setCity] = useState(null);
  const [places, setPlaces] = useState([]);
  const [citySummary, setCitySummary] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedPlace, setSelectedPlace] = useState(null);

  const [wikiData, setWikiData] = useState(null);
  const [loadingWiki, setLoadingWiki] = useState(false);

  useEffect(() => {
    async function fetchCityDetails() {
      if (!id) return;
      try {
        setLoading(true);
        setError(null);

        // 1. Şehir bilgilerini çek (provinces veya cities)
        let cityData = null;
        let cityErr = null;

        const resProvinces = await supabase.from('provinces').select('*').eq('id', id).single();
        if (!resProvinces.error && resProvinces.data) {
          cityData = resProvinces.data;
        } else {
          const resCities = await supabase.from('cities').select('*').eq('id', id).single();
          cityData = resCities.data;
          cityErr = resCities.error;
        }

        if (cityErr && !cityData) throw cityErr;
        setCity(cityData);

        const cityName = cityData.name;

        // Şehir için Wikipedia seyahat özetini çek
        fetchWikiSummary(cityName, true).then((res) => {
          if (res?.description) setCitySummary(res.description);
        });

        // 2. Mekanları çek (integer vs string tip uyumsuzluğunu önlemek için)
        const { data: allPlaces, error: placesErr } = await supabase
          .from('places')
          .select('*');

        if (placesErr) throw placesErr;

        const filteredPlaces = (allPlaces || []).filter((p) => {
          const matchesId =
            String(p.city) === String(id) ||
            String(p.province_id) === String(id);

          const matchesName =
            normalizeText(p.city).includes(normalizeText(cityName)) ||
            normalizeText(cityName).includes(normalizeText(p.city));

          return matchesId || matchesName;
        });

        setPlaces(filteredPlaces);
      } catch (err) {
        setError(err.message || 'Şehir detayları yüklenemedi.');
      } finally {
        setLoading(false);
      }
    }

    fetchCityDetails();
  }, [id]);

  const handleOpenPlaceDetail = async (place) => {
    setSelectedPlace(place);
    setWikiData(null);
    setLoadingWiki(true);

    let data = await fetchWikiSummary(place.name, false);

    if (!data?.description && city?.name) {
      data = await fetchWikiSummary(`${place.name} ${city.name}`, false);
    }

    setWikiData(data);
    setLoadingWiki(false);
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.loadingText}>Şehir detayları yükleniyor...</Text>
      </SafeAreaView>
    );
  }

  if (error || !city) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <Text style={styles.errorText}>{error || 'Şehir bulunamadı.'}</Text>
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

  const groupedPlaces = places.reduce((acc, place) => {
    const key = categorizePlace(place);
    if (!acc[key]) acc[key] = [];
    acc[key].push(place);
    return acc;
  }, {});

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      {/* Üst Header */}
      <View style={styles.header}>
        <Button variant="icon" icon={ChevronLeft} onPress={() => router.back()} />
        <Text style={styles.headerTitle}>{city.name}</Text>
        <Button variant="icon" icon={Search} onPress={() => {}} />
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Hero Görseli */}
        <View style={styles.heroContainer}>
          <Image source={{ uri: city.hero_image_url || city.card_image_url }} style={styles.heroImage} />
          <LinearGradient colors={['transparent', 'rgba(0,0,0,0.85)']} style={styles.heroGradient}>
            <Text style={styles.cityName}>{city.name}</Text>
            {city.country && (
              <Text style={styles.cityTagline}>{city.country} • {places.length} Kayıtlı Gerçek Mekan</Text>
            )}
          </LinearGradient>
        </View>

        {/* 2-3 Cümlelik Şehir Açıklaması (Orijinal Tasarım Stili Korundu) */}
        <View style={styles.infoSection}>
          <Text style={styles.descriptionText}>
            {citySummary || city.description || `${city.name}, zengin tarihi ve kültürel dokusuyla keşfedilmeyi bekleyen eşsiz bir duraktır.`}
          </Text>

          {Array.isArray(city.tags) && city.tags.length > 0 && (
            <View style={styles.badgeRow}>
              {city.tags.map((tag, idx) => (
                <Badge key={idx} label={tag} variant="primary" icon={TAG_ICON_MAP[tag] || null} />
              ))}
            </View>
          )}
        </View>

        {/* Kategorilere Göre Mekan Listeleri */}
        <View style={styles.placesContainer}>
          {places.length === 0 ? (
            <View style={styles.emptyPlacesBox}>
              <Info size={32} color={COLORS.textMuted} />
              <Text style={styles.emptyPlacesTitle}>Bu Şehre Ait Mekan Bulunamadı</Text>
            </View>
          ) : (
            Object.entries(CATEGORY_CONFIG).map(([categoryKey, config]) => {
              const categoryPlaces = groupedPlaces[categoryKey] || [];
              if (categoryPlaces.length === 0) return null;

              const IconComponent = config.icon;

              return (
                <View key={categoryKey} style={styles.categorySection}>
                  <View style={styles.sectionHeader}>
                    <View style={styles.sectionTitleRow}>
                      <IconComponent size={20} color={COLORS.primaryDark} />
                      <Text style={styles.sectionTitle}>{config.title}</Text>
                    </View>
                    <Text style={styles.placeCountBadge}>{categoryPlaces.length} Mekan</Text>
                  </View>

                  <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.horizontalList}>
                    {categoryPlaces.map((place) => (
                      <Card
                        key={place.id}
                        variant="default"
                        style={styles.placeCard}
                        onPress={() => handleOpenPlaceDetail(place)}
                        activeOpacity={0.85}
                      >
                        <Image
                          source={{
                            uri: place.image_url || 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?q=80&w=800&auto=format&fit=crop',
                          }}
                          style={styles.placeCardImage}
                          resizeMode="cover"
                        />
                        <View style={styles.placeCardBody}>
                          <Badge label={place.category || 'Mekan'} variant="primary" style={{ alignSelf: 'flex-start', marginBottom: 6 }} />
                          <Text style={styles.placeName} numberOfLines={2}>{place.name}</Text>
                          <View style={styles.locationRow}>
                            <MapPin size={12} color={COLORS.primary} />
                            <Text style={styles.locationCityText}>{place.city}</Text>
                          </View>
                        </View>
                      </Card>
                    ))}
                  </ScrollView>
                </View>
              );
            })
          )}
        </View>

        <View style={{ height: 110 }} />
      </ScrollView>

      {/* Sabit Alt AI Rota Butonu */}
      <View style={styles.fixedBottomContainer}>
        <Button
          variant="primary"
          icon={Sparkles}
          label={`${city.name} İçin AI Rota Oluştur`}
          onPress={() => console.log(`${city.name} AI Rota Oluştur tıklandı.`)}
          style={styles.fullWidthButton}
        />
      </View>

      {/* Mekan Detay Modalı */}
      {selectedPlace && (
        <Modal animationType="slide" transparent={true} visible={!!selectedPlace} onRequestClose={() => setSelectedPlace(null)}>
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <Image
                source={{
                  uri: selectedPlace.image_url || 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?q=80&w=800&auto=format&fit=crop',
                }}
                style={styles.modalPlaceImage}
                resizeMode="cover"
              />

              <View style={styles.modalHeader}>
                <View style={{ flex: 1 }}>
                  <Badge label={selectedPlace.category || 'Mekan'} variant="primary" style={{ alignSelf: 'flex-start', marginBottom: 6 }} />
                  <Text style={styles.modalTitle}>{selectedPlace.name}</Text>
                </View>
                <TouchableOpacity onPress={() => setSelectedPlace(null)} style={styles.modalCloseBtn}>
                  <X size={20} color={COLORS.textDark} />
                </TouchableOpacity>
              </View>

              <View style={styles.modalLocationRow}>
                <MapPin size={15} color={COLORS.primary} />
                <Text style={styles.modalCityText}>{selectedPlace.city || city?.name}</Text>
              </View>

              <ScrollView style={styles.modalDescScroll} showsVerticalScrollIndicator={false}>
                {loadingWiki ? (
                  <View style={styles.wikiLoadingBox}>
                    <ActivityIndicator size="small" color={COLORS.primary} />
                    <Text style={styles.wikiLoadingText}>Wikipedia'dan bilgiler yükleniyor...</Text>
                  </View>
                ) : (
                  <View style={styles.wikiCard}>
                    <Text style={styles.wikiCardTitle}>{wikiData?.title || selectedPlace.name}</Text>
                    <Text style={styles.wikiCardText}>
                      {wikiData?.description || selectedPlace.description || 'Bu mekan hakkında henüz detaylı açıklama eklenmemiş.'}
                    </Text>
                  </View>
                )}

                {selectedPlace.description && wikiData?.description ? (
                  <View style={styles.outsideAddressRow}>
                    <MapPin size={14} color={COLORS.textMuted} style={{ marginTop: 2 }} />
                    <Text style={styles.outsideAddressText}>{selectedPlace.description}</Text>
                  </View>
                ) : null}
              </ScrollView>

              <View style={styles.modalActionRow}>
                <Button variant="secondary" label="Kapat" onPress={() => setSelectedPlace(null)} style={{ flex: 1 }} />
                <Button
                  variant="primary"
                  label="Haritada Gör"
                  icon={Compass}
                  onPress={() => {
                    const target = selectedPlace;
                    setSelectedPlace(null);
                    router.push({
                      pathname: '/(tabs)/map',
                      params: { placeId: target.id, lat: target.latitude, lng: target.longitude },
                    });
                  }}
                  style={{ flex: 1.2 }}
                />
              </View>
            </View>
          </View>
        </Modal>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.neutral },
  loadingContainer: { flex: 1, backgroundColor: COLORS.neutral, alignItems: 'center', justifyContent: 'center', padding: 20 },
  loadingText: { marginTop: 12, fontSize: 14, color: COLORS.textMuted },
  errorText: { fontSize: 15, color: COLORS.textDark, textAlign: 'center' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: COLORS.neutral,
    zIndex: 10,
  },
  headerTitle: { fontSize: 18, fontWeight: '800', color: COLORS.primaryDark },
  scrollView: { flex: 1 },
  heroContainer: { width: '100%', height: 280, position: 'relative' },
  heroImage: { width: '100%', height: '100%' },
  heroGradient: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 160, padding: 20, justifyContent: 'flex-end' },
  cityName: { fontSize: 28, fontWeight: '800', color: '#FFFFFF' },
  cityTagline: { fontSize: 13, color: 'rgba(255, 255, 255, 0.9)', marginTop: 4, fontWeight: '500' },
  infoSection: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 8 },
  descriptionText: { fontSize: 14, color: COLORS.textDark, lineHeight: 22 },
  badgeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 14 },
  placesContainer: { paddingHorizontal: 20 },
  emptyPlacesBox: { alignItems: 'center', justifyContent: 'center', paddingVertical: 40, paddingHorizontal: 20 },
  emptyPlacesTitle: { fontSize: 16, fontWeight: '700', color: COLORS.textDark, marginTop: 10 },
  categorySection: { marginBottom: 24 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  sectionTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  sectionTitle: { fontSize: 17, fontWeight: '800', color: COLORS.textDark },
  placeCountBadge: { fontSize: 12, fontWeight: '600', color: COLORS.textMuted },
  horizontalList: { marginHorizontal: -20, paddingLeft: 20 },
  placeCard: {
    width: 250,
    marginRight: 14,
    backgroundColor: COLORS.cardBg,
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
  },
  placeCardImage: { width: '100%', height: 140 },
  placeCardBody: { padding: 14, minHeight: 110, justifyContent: 'space-between' },
  placeName: { fontSize: 15, fontWeight: '800', color: COLORS.textDark, lineHeight: 20, marginTop: 4 },
  locationRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 8 },
  locationCityText: { fontSize: 12, color: COLORS.textMuted },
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
  fullWidthButton: { width: '100%' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: COLORS.cardBg, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, maxHeight: '85%' },
  modalPlaceImage: { width: '100%', height: 170, borderRadius: 16, marginBottom: 16 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  modalTitle: { fontSize: 20, fontWeight: '800', color: COLORS.textDark },
  modalCloseBtn: { padding: 6, backgroundColor: COLORS.neutral, borderRadius: 20 },
  modalLocationRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 6, marginBottom: 14 },
  modalCityText: { fontSize: 14, fontWeight: '600', color: COLORS.textMuted },
  modalDescScroll: { marginBottom: 16 },
  wikiLoadingBox: { paddingVertical: 24, alignItems: 'center', justifyContent: 'center' },
  wikiLoadingText: { fontSize: 12, color: COLORS.textMuted, marginTop: 6 },
  wikiCard: { backgroundColor: COLORS.neutral, padding: 16, borderRadius: 16, borderWidth: 1, borderColor: COLORS.border },
  wikiCardTitle: { fontSize: 14, fontWeight: '700', color: COLORS.primaryDark, marginBottom: 6 },
  wikiCardText: { fontSize: 13, color: COLORS.textDark, lineHeight: 20 },
  outsideAddressRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 6, marginTop: 12, paddingHorizontal: 4 },
  outsideAddressText: { flex: 1, fontSize: 12, color: COLORS.textMuted, lineHeight: 18 },
  modalActionRow: { flexDirection: 'row', gap: 12 },
});