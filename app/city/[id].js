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

<<<<<<< HEAD
// Şehir ve mekanlar için 2-3 cümlelik net özet çeken fonksiyon
async function fetchWikiSummary(titleQuery, isCity = false) {
  try {
    if (!titleQuery) return null;

    const cleanTitle = titleQuery.split('(')[0].trim();
    // Şehirlerde valilik vb. sayfaları atlamak için 'ili' veya 'şehri' ekliyoruz
    const searchQuery = isCity ? `${cleanTitle} ili` : cleanTitle;

    const searchUrl = `https://tr.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(searchQuery)}&format=json&utf8=1`;
    const searchRes = await fetch(searchUrl, {
      headers: { 'User-Agent': 'GezelimGorelimApp/1.0', Accept: 'application/json' },
    });

    if (!searchRes.ok) return null;
    const searchData = await searchRes.json();
    const results = searchData.query?.search;
    if (!results || results.length === 0) return null;

    // Şehir aramalarında Valilik vb. başlıkları ele, doğrudan şehir maddesini seç
    let targetTitle = results[0].title;
    if (isCity) {
      const bestMatch = results.find(
        (r) =>
          !r.title.toLowerCase().includes('valiliği') &&
          !r.title.toLowerCase().includes('belediyesi') &&
          !r.title.toLowerCase().includes('emniyet')
      );
      if (bestMatch) targetTitle = bestMatch.title;
    }

    const extractUrl = `https://tr.wikipedia.org/w/api.php?action=query&prop=extracts&exintro=1&explaintext=1&titles=${encodeURIComponent(targetTitle)}&format=json&utf8=1`;
    const extractRes = await fetch(extractUrl, {
      headers: { 'User-Agent': 'GezelimGorelimApp/1.0', Accept: 'application/json' },
    });

    if (!extractRes.ok) return null;
    const extractData = await extractRes.json();
    const pages = extractData.query?.pages;
    if (!pages) return null;

    const pageId = Object.keys(pages)[0];
    if (pageId === '-1') return null;

    const rawExtract = pages[pageId].extract?.trim() || '';
    if (!rawExtract) return null;

    // Tam 2-3 cümle olacak şekilde filtreleme
    const sentences = rawExtract.split(/\.\s+/).filter((s) => s.length > 10);
    const shortDesc = sentences.slice(0, 3).join('. ') + '.';

    return {
      title: pages[pageId].title,
      description: shortDesc,
    };
  } catch (error) {
    return null;
  }
}

function normalizeText(text) {
  if (!text) return '';
  return text
=======
// Türkçe karakter normalize etme fonksiyonu
function normalizeText(text) {
  // Gelen değer null, undefined veya boş ise hata vermemesi için kontrol ekleyelim
  if (text === null || text === undefined) return '';

  // Eğer gelen değer sayı (örn: ID veya plaka) ise stringe çevirelim
  const str = String(text);

  return str
>>>>>>> origin/main
    .toLocaleLowerCase('tr-TR')
    .replace(/i̇/g, 'i')
    .replace(/ı/g, 'i')
    .replace(/ğ/g, 'g')
    .replace(/ü/g, 'u')
    .replace(/ş/g, 's')
    .replace(/ö/g, 'o')
<<<<<<< HEAD
    .replace(/ç/g, 'c')
    .trim();
=======
    .replace(/ç/g, 'c');
>>>>>>> origin/main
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

// Mekanın adına ve kategorisine göre akıllı gruplama fonksiyonu
function categorizePlace(place) {
  const name = (place.name || '').toLowerCase();
  const cat = (place.category || '').toLowerCase();

  if (name.includes('müze') || name.includes('museum') || cat.includes('museum')) {
    return 'museum';
  }
  if (name.includes('park') || name.includes('bahçe') || name.includes('koru') || name.includes('orman') || cat.includes('park')) {
    return 'doga';
  }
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
<<<<<<< HEAD

  const [wikiData, setWikiData] = useState(null);
  const [loadingWiki, setLoadingWiki] = useState(false);
=======
>>>>>>> origin/main

  useEffect(() => {
    async function fetchCityDetails() {
      if (!id) return;
      try {
        setLoading(true);
        setError(null);

<<<<<<< HEAD
=======
        // 1. Şehir detaylarını çek
>>>>>>> origin/main
        const { data: cityData, error: cityErr } = await supabase
          .from('provinces')
          .select('*')
          .eq('id', id)
          .single();

        if (cityErr) throw cityErr;
        setCity(cityData);

        const cityName = cityData.name;

<<<<<<< HEAD
        // Şehir için 2-3 cümlelik kısa Wikipedia özeti çek
        fetchWikiSummary(cityName, true).then((res) => {
          if (res?.description) setCitySummary(res.description);
        });

        let { data: placesData, error: placesErr } = await supabase
          .from('places')
          .select('*')
          .ilike('city', `%${cityName}%`);

        if (placesErr) throw placesErr;

=======
        // 2. Supabase'den o şehre ait mekanları ID eşleşmesiyle çek
        let { data: placesData, error: placesErr } = await supabase
          .from('places')
          .select('*')
          .eq('city', id);

        if (placesErr) throw placesErr;

        // Eğer boş geldiyse esnek karşılaştırma yap
>>>>>>> origin/main
        if (!placesData || placesData.length === 0) {
          const { data: allPlaces } = await supabase.from('places').select('*');
          placesData = (allPlaces || []).filter(
            (p) =>
<<<<<<< HEAD
=======
              String(p.city) === String(id) ||
              String(p.province_id) === String(id) ||
>>>>>>> origin/main
              normalizeText(p.city).includes(normalizeText(cityName)) ||
              normalizeText(cityName).includes(normalizeText(p.city))
          );
        }

        setPlaces(placesData || []);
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

    const data = await fetchWikiSummary(place.name, false);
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

<<<<<<< HEAD
=======
  // Kategorilere göre tüm mekanları dinamik grupla
>>>>>>> origin/main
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
<<<<<<< HEAD
        <Button variant="icon" icon={ChevronLeft} onPress={() => router.back()} />
        <Text style={styles.headerTitle}>{city.name}</Text>
        <Button variant="icon" icon={Search} onPress={() => {}} />
=======
        <Button
          variant="icon"
          icon={ChevronLeft}
          onPress={() => router.back()}
        />
        <Text style={styles.headerTitle}>{city.name}</Text>
        <Button
          variant="icon"
          icon={Search}
          onPress={() => {}}
        />
>>>>>>> origin/main
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Hero Görseli */}
        <View style={styles.heroContainer}>
<<<<<<< HEAD
          <Image source={{ uri: city.hero_image_url || city.card_image_url }} style={styles.heroImage} />
          <LinearGradient colors={['transparent', 'rgba(0,0,0,0.85)']} style={styles.heroGradient}>
=======
          <Image
            source={{ uri: city.hero_image_url || city.card_image_url }}
            style={styles.heroImage}
          />
          <LinearGradient
            colors={['transparent', 'rgba(0,0,0,0.85)']}
            style={styles.heroGradient}
          >
>>>>>>> origin/main
            <Text style={styles.cityName}>{city.name}</Text>
            {city.country && (
              <Text style={styles.cityTagline}>{city.country} • {places.length} Kayıtlı Gerçek Mekan</Text>
            )}
          </LinearGradient>
        </View>

        {/* 2-3 Cümlelik Şehir Açıklaması */}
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
<<<<<<< HEAD
=======
              <Text style={styles.emptyPlacesSubtitle}>
                Supabase veritabanında {city.name} şehrine kayıtlı henüz mekan bulunmuyor.
              </Text>
>>>>>>> origin/main
            </View>
          ) : (
            Object.entries(CATEGORY_CONFIG).map(([categoryKey, config]) => {
              const categoryPlaces = groupedPlaces[categoryKey] || [];
              if (categoryPlaces.length === 0) return null;

              const IconComponent = config.icon;

              return (
                <View key={categoryKey} style={styles.categorySection}>
<<<<<<< HEAD
=======
                  {/* Section Header */}
>>>>>>> origin/main
                  <View style={styles.sectionHeader}>
                    <View style={styles.sectionTitleRow}>
                      <IconComponent size={20} color={COLORS.primaryDark} />
                      <Text style={styles.sectionTitle}>{config.title}</Text>
                    </View>
                    <Text style={styles.placeCountBadge}>{categoryPlaces.length} Mekan</Text>
                  </View>

<<<<<<< HEAD
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.horizontalList}>
=======
                  {/* Yatay Mekan Kartları Listesi */}
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    style={styles.horizontalList}
                  >
>>>>>>> origin/main
                    {categoryPlaces.map((place) => (
                      <Card
                        key={place.id}
                        variant="default"
                        style={styles.placeCard}
<<<<<<< HEAD
                        onPress={() => handleOpenPlaceDetail(place)}
=======
                        onPress={() => setSelectedPlace(place)}
>>>>>>> origin/main
                        activeOpacity={0.85}
                      >
                        <Image
                          source={{
<<<<<<< HEAD
                            uri: place.image_url || 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?q=80&w=800&auto=format&fit=crop',
=======
                            uri:
                              place.image_url ||
                              'https://images.unsplash.com/photo-1488646953014-85cb44e25828?q=80&w=800&auto=format&fit=crop',
>>>>>>> origin/main
                          }}
                          style={styles.placeCardImage}
                          resizeMode="cover"
                        />
                        <View style={styles.placeCardBody}>
<<<<<<< HEAD
                          <Badge label={place.category || 'Mekan'} variant="primary" style={{ alignSelf: 'flex-start', marginBottom: 6 }} />
                          <Text style={styles.placeName} numberOfLines={2}>{place.name}</Text>
=======
                          <View>
                            <Badge
                              label={place.category || 'Mekan'}
                              variant="primary"
                              style={{ alignSelf: 'flex-start', marginBottom: 6 }}
                            />
                            <Text style={styles.placeName} numberOfLines={2}>
                              {place.name}
                            </Text>
                          </View>
>>>>>>> origin/main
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

<<<<<<< HEAD
      {/* Mekan Detay Modalı */}
      {selectedPlace && (
        <Modal animationType="slide" transparent={true} visible={!!selectedPlace} onRequestClose={() => setSelectedPlace(null)}>
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <Image
                source={{
                  uri: selectedPlace.image_url || 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?q=80&w=800&auto=format&fit=crop',
=======
      {/* Mekan Detay Pop-up Modalı */}
      {selectedPlace && (
        <Modal
          animationType="slide"
          transparent={true}
          visible={!!selectedPlace}
          onRequestClose={() => setSelectedPlace(null)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              {/* Modal Görseli */}
              <Image
                source={{
                  uri:
                    selectedPlace.image_url ||
                    'https://images.unsplash.com/photo-1488646953014-85cb44e25828?q=80&w=800&auto=format&fit=crop',
>>>>>>> origin/main
                }}
                style={styles.modalPlaceImage}
                resizeMode="cover"
              />

<<<<<<< HEAD
              <View style={styles.modalHeader}>
                <View style={{ flex: 1 }}>
                  <Badge label={selectedPlace.category || 'Mekan'} variant="primary" style={{ alignSelf: 'flex-start', marginBottom: 6 }} />
                  <Text style={styles.modalTitle}>{selectedPlace.name}</Text>
                </View>
                <TouchableOpacity onPress={() => setSelectedPlace(null)} style={styles.modalCloseBtn}>
=======
              {/* Modal Üst Başlık & Kapat Butonu */}
              <View style={styles.modalHeader}>
                <View style={{ flex: 1 }}>
                  <Badge
                    label={selectedPlace.category || 'Mekan'}
                    variant="primary"
                    style={{ alignSelf: 'flex-start', marginBottom: 6 }}
                  />
                  <Text style={styles.modalTitle}>{selectedPlace.name}</Text>
                </View>
                <TouchableOpacity
                  onPress={() => setSelectedPlace(null)}
                  style={styles.modalCloseBtn}
                >
>>>>>>> origin/main
                  <X size={20} color={COLORS.textDark} />
                </TouchableOpacity>
              </View>

<<<<<<< HEAD
=======
              {/* Şehir & Konum Satırı */}
>>>>>>> origin/main
              <View style={styles.modalLocationRow}>
                <MapPin size={15} color={COLORS.primary} />
                <Text style={styles.modalCityText}>{selectedPlace.city || city?.name}</Text>
              </View>

<<<<<<< HEAD
              <ScrollView style={styles.modalDescScroll} showsVerticalScrollIndicator={false}>
                {loadingWiki ? (
                  <View style={styles.wikiLoadingBox}>
                    <ActivityIndicator size="small" color={COLORS.primary} />
                    <Text style={styles.wikiLoadingText}>Bilgiler yükleniyor...</Text>
                  </View>
                ) : (
                  <View style={styles.wikiCard}>
                    <Text style={styles.wikiCardTitle}>{wikiData?.title || selectedPlace.name}</Text>
                    <Text style={styles.wikiCardText}>
                      {wikiData?.description || 'Bu mekan hakkında henüz detaylı açıklama eklenmemiş.'}
                    </Text>
                  </View>
                )}

                {selectedPlace.description ? (
                  <View style={styles.outsideAddressRow}>
                    <MapPin size={14} color={COLORS.textMuted} style={{ marginTop: 2 }} />
                    <Text style={styles.outsideAddressText}>{selectedPlace.description}</Text>
=======
              {/* Açıklama & Koordinatlar */}
              <ScrollView style={styles.modalDescScroll} showsVerticalScrollIndicator={false}>
                <Text style={styles.modalDescTitle}>Açıklama & Detaylar</Text>
                <Text style={styles.modalDescText}>
                  {selectedPlace.description || 'Bu mekan hakkında henüz detaylı açıklama eklenmemiş.'}
                </Text>

                {selectedPlace.latitude && selectedPlace.longitude ? (
                  <View style={styles.coordsBox}>
                    <Text style={styles.coordsBoxTitle}>📍 Konum Koordinatları</Text>
                    <Text style={styles.coordsBoxText}>
                      Enlem: {selectedPlace.latitude} | Boylam: {selectedPlace.longitude}
                    </Text>
>>>>>>> origin/main
                  </View>
                ) : null}
              </ScrollView>

<<<<<<< HEAD
              <View style={styles.modalActionRow}>
                <Button variant="secondary" label="Kapat" onPress={() => setSelectedPlace(null)} style={{ flex: 1 }} />
=======
              {/* Modal Alt Butonlar */}
              <View style={styles.modalActionRow}>
                <Button
                  variant="secondary"
                  label="Kapat"
                  onPress={() => setSelectedPlace(null)}
                  style={{ flex: 1 }}
                />
>>>>>>> origin/main
                <Button
                  variant="primary"
                  label="Haritada Gör"
                  icon={Compass}
                  onPress={() => {
                    const target = selectedPlace;
                    setSelectedPlace(null);
                    router.push({
                      pathname: '/(tabs)/map',
<<<<<<< HEAD
                      params: { placeId: target.id, lat: target.latitude, lng: target.longitude },
=======
                      params: {
                        placeId: target.id,
                        lat: target.latitude,
                        lng: target.longitude,
                      },
>>>>>>> origin/main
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
<<<<<<< HEAD
  container: { flex: 1, backgroundColor: COLORS.neutral },
  loadingContainer: { flex: 1, backgroundColor: COLORS.neutral, alignItems: 'center', justifyContent: 'center', padding: 20 },
  loadingText: { marginTop: 12, fontSize: 14, color: COLORS.textMuted },
  errorText: { fontSize: 15, color: COLORS.textDark, textAlign: 'center' },
=======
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
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: COLORS.textMuted,
  },
  errorText: {
    fontSize: 15,
    color: COLORS.textDark,
    textAlign: 'center',
  },
>>>>>>> origin/main
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: COLORS.neutral,
    zIndex: 10,
  },
<<<<<<< HEAD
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
=======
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
    fontSize: 13,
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
  emptyPlacesBox: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
    paddingHorizontal: 20,
  },
  emptyPlacesTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textDark,
    marginTop: 10,
  },
  emptyPlacesSubtitle: {
    fontSize: 13,
    color: COLORS.textMuted,
    textAlign: 'center',
    marginTop: 4,
  },
  categorySection: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.textDark,
  },
  placeCountBadge: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textMuted,
  },
  horizontalList: {
    marginHorizontal: -20,
    paddingLeft: 20,
  },
>>>>>>> origin/main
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
<<<<<<< HEAD
  placeCardImage: { width: '100%', height: 140 },
  placeCardBody: { padding: 14, minHeight: 110, justifyContent: 'space-between' },
  placeName: { fontSize: 15, fontWeight: '800', color: COLORS.textDark, lineHeight: 20, marginTop: 4 },
  locationRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 8 },
  locationCityText: { fontSize: 12, color: COLORS.textMuted },
=======
  placeCardImage: {
    width: '100%',
    height: 140,
  },
  placeCardBody: {
    padding: 14,
    minHeight: 110,
    justifyContent: 'space-between',
  },
  placeName: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.textDark,
    lineHeight: 20,
    marginTop: 4,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 8,
  },
  locationCityText: {
    fontSize: 12,
    color: COLORS.textMuted,
  },
  placeDescription: {
    fontSize: 12,
    color: COLORS.textMuted,
    lineHeight: 16,
  },
>>>>>>> origin/main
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
<<<<<<< HEAD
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
=======
  fullWidthButton: {
    width: '100%',
  },
  /* Modal Stilleri */
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: COLORS.cardBg,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    maxHeight: '85%',
  },
  modalPlaceImage: {
    width: '100%',
    height: 160,
    borderRadius: 16,
    marginBottom: 16,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.textDark,
  },
  modalCloseBtn: {
    padding: 6,
    backgroundColor: COLORS.neutral,
    borderRadius: 20,
  },
  modalLocationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 8,
    marginBottom: 16,
  },
  modalCityText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textMuted,
  },
  modalDescScroll: {
    marginBottom: 20,
  },
  modalDescTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.primaryDark,
    marginBottom: 6,
  },
  modalDescText: {
    fontSize: 14,
    color: COLORS.textDark,
    lineHeight: 20,
  },
  coordsBox: {
    marginTop: 16,
    padding: 12,
    backgroundColor: COLORS.neutral,
    borderRadius: 12,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: COLORS.border,
  },
  coordsBoxTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textDark,
    marginBottom: 2,
  },
  coordsBoxText: {
    fontSize: 12,
    color: COLORS.textMuted,
  },
  modalActionRow: {
    flexDirection: 'row',
    gap: 12,
  },
});
>>>>>>> origin/main
