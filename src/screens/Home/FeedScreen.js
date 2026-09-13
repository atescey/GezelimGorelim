import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  Modal,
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
  Palmtree,
  Mountain,
  Waves,
  Heart,
  MessageCircle,
  Bookmark,
  X,
  RotateCcw,
  Frown,
} from 'lucide-react-native';
import { COLORS } from '../../constants/theme';
import { Button, Card, Input, Badge } from '../../components/common';
import { supabase } from '../../lib/supabase';

// Türkçe karakterleri normalize etme yardımcısı
function normalizeText(text) {
  // Eğer gelen değer yoksa veya boşsa boş string döndür
  if (text === null || text === undefined) return '';

  // Eğer gelen değer sayı (örn: plaka ID'si) ise stringe çevir
  const str = String(text);

  return str
    .toLocaleLowerCase('tr-TR')
    .replace(/i̇/g, 'i')
    .replace(/ı/g, 'i')
    .replace(/ğ/g, 'g')
    .replace(/ü/g, 'u')
    .replace(/ş/g, 's')
    .replace(/ö/g, 'o')
    .replace(/ç/g, 'c');
}

export default function FeedScreen() {
  const router = useRouter();
  const [searchText, setSearchText] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [cities, setCities] = useState([]);
  const [places, setPlaces] = useState([]);
  const [loadingCities, setLoadingCities] = useState(true);
  const [loadingPlaces, setLoadingPlaces] = useState(true);

  // Filtreleme Modalı State'leri
  const [isFilterModalVisible, setIsFilterModalVisible] = useState(false);
  const [selectedTag, setSelectedTag] = useState(null);
  const [selectedRegion, setSelectedRegion] = useState(null);

  const categories = [
    { id: '1', title: 'Tarihi Yerler', icon: Building, tag: 'Tarihi' },
    { id: '2', title: 'Müzeler', icon: Landmark, tag: 'Kültür & Tarih' },
    { id: '3', title: 'Plajlar & Koylar', icon: Palmtree, tag: 'Plaj' },
    { id: '4', title: 'Doğa & Parklar', icon: TreePine, tag: 'Doğa' },
    { id: '5', title: 'Macera & Kamp', icon: Mountain, tag: 'Macera' },
  ];

  const filterTags = [
    { id: 'tarihi', label: 'Tarihi & Kültür', icon: Landmark },
    { id: 'doga', label: 'Doğa & Yayla', icon: TreePine },
    { id: 'plaj', label: 'Plaj & Deniz', icon: Palmtree },
    { id: 'bogaz', label: 'Boğaz & Sahil', icon: Waves },
    { id: 'gastronomi', label: 'Gastronomi & Lezzet', icon: Utensils },
    { id: 'macera', label: 'Macera & Kamp', icon: Mountain },
  ];

  const filterRegions = [
    'Marmara',
    'Ege',
    'Akdeniz',
    'Karadeniz',
    'İç Anadolu',
    'Güneydoğu Anadolu',
  ];

  const communityPosts = [
    {
      id: 'post-1',
      author: 'Can Demir',
      location: 'Kaş, Antalya',
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150',
      image: 'https://images.unsplash.com/photo-1548574505-5e239809ee19?w=800',
      likes: '1.2B',
      comments: '84',
      description:
        "Kaş'ın gizli koylarını keşfettik! Sabahın erken saatlerinde suların berraklığı ve sessizliği inanılmazdı... 🌊✨",
    },
    {
      id: 'post-2',
      author: 'Elif Yılmaz',
      location: 'Kapadokya, Nevşehir',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150',
      image: 'https://images.unsplash.com/photo-1641128324972-af3212f0f6bd?w=800',
      likes: '2.4B',
      comments: '142',
      description:
        'Gün doğumunda gökyüzünü kaplayan sıcak hava balonlarını izlemek büyüleyici bir deneyimdi. Kesinlikle yapılacaklar listenize ekleyin! 🎈🌄',
    },
    {
      id: 'post-3',
      author: 'Burak Kaya',
      location: 'Ayder Yaylası, Rize',
      avatar: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=150',
      image: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800',
      likes: '956',
      comments: '63',
      description:
        'Bulut denizinin üzerinde tertemiz dağ havası ve yeşilin her tonu... Karadeniz doğası her mevsim ayrı güzel. 🌲☁️',
    },
    {
      id: 'post-4',
      author: 'Zeynep Aksoy',
      location: 'Tarihi Yarımada, İstanbul',
      avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150',
      image: 'https://images.unsplash.com/photo-1524231757912-21f4fe3a7200?w=800',
      likes: '3.1B',
      comments: '210',
      description:
        'Balat sokaklarında kaybolup ara sokaktaki antikacıları ve kahvecileri gezmek hafta sonu için harika bir kaçamak oldu. ☕🏘️',
    },
  ];

  useEffect(() => {
    async function fetchData() {
      try {
        setLoadingCities(true);
        setLoadingPlaces(true);

        const { data: citiesData, error: citiesErr } = await supabase
          .from('provinces')
          .select('*');

        if (citiesErr) {
          console.error('Supabase cities çekilirken hata:', citiesErr);
          setCities([]);
        } else {
          setCities(citiesData || []);
        }

        const { data: placesData, error: placesErr } = await supabase
          .from('places')
          .select('*');

        if (placesErr) {
          console.error('Supabase places çekilirken hata:', placesErr);
          setPlaces([]);
        } else {
          setPlaces(placesData || []);
        }
      } catch (err) {
        console.error('Veriler çekilirken beklenmeyen hata:', err);
        setCities([]);
        setPlaces([]);
      } finally {
        setLoadingCities(false);
        setLoadingPlaces(false);
      }
    }

    fetchData();
  }, []);

  // Normalize edilmiş arama ve kategori filtreleme mantığı
  const filteredCities = cities.filter((city) => {
    const searchNorm = normalizeText(searchText);

    const nameNorm = normalizeText(city.name);
    const countryNorm = normalizeText(city.country);
    const cardTagNorm = normalizeText(city.card_tag);
    const descNorm = normalizeText(city.description);

    const matchesSearch =
      searchNorm === '' ||
      nameNorm.includes(searchNorm) ||
      countryNorm.includes(searchNorm) ||
      cardTagNorm.includes(searchNorm) ||
      descNorm.includes(searchNorm);

    const matchesCategory = selectedCategory
      ? normalizeText(city.card_tag).includes(normalizeText(selectedCategory.tag)) ||
        (Array.isArray(city.tags) &&
          city.tags.some((t) => normalizeText(t).includes(normalizeText(selectedCategory.tag))))
      : true;

    return matchesSearch && matchesCategory;
  });

  const filteredPlaces = places.filter((place) => {
    const searchNorm = normalizeText(searchText);
    const nameNorm = normalizeText(place.name);
    const cityNorm = normalizeText(place.city);
    const categoryNorm = normalizeText(place.category);
    const descNorm = normalizeText(place.description);

    const matchesSearch =
      searchNorm === '' ||
      nameNorm.includes(searchNorm) ||
      cityNorm.includes(searchNorm) ||
      categoryNorm.includes(searchNorm) ||
      descNorm.includes(searchNorm);

    const matchesCategory = selectedCategory
      ? categoryNorm.includes(normalizeText(selectedCategory.tag)) ||
        categoryNorm.includes(normalizeText(selectedCategory.title))
      : true;

    return matchesSearch && matchesCategory;
  });

  const toggleCategory = (category) => {
    if (selectedCategory?.id === category.id) {
      setSelectedCategory(null);
    } else {
      setSelectedCategory(category);
    }
  };

  const handleApplyFilter = () => {
    setIsFilterModalVisible(false);
    router.push({
      pathname: '/filter-results',
      params: {
        tag: selectedTag || '',
        region: selectedRegion || '',
      },
    });
  };

  const handleResetFilter = () => {
    setSelectedTag(null);
    setSelectedRegion(null);
  };

  const isSearching = searchText.trim().length > 0;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Üst Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Compass size={24} color={COLORS.primaryDark} />
          <Text style={styles.headerTitle}>Gezelim Görelim</Text>
        </View>
        <TouchableOpacity style={styles.headerSearchBtn} activeOpacity={0.7}>
          <Search size={22} color={COLORS.textDark} />
        </TouchableOpacity>
      </View>

      {/* Ana Akış */}
      <ScrollView
        style={styles.content}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 110 }}
      >
        {/* Arama Çubuğu & Filtre Butonu */}
        <View style={styles.searchRow}>
          <Input
            style={{ flex: 1 }}
            icon={Search}
            placeholder="Şehir, ülke veya tema ara..."
            value={searchText}
            onChangeText={setSearchText}
          />
          {searchText.length > 0 && (
            <TouchableOpacity
              onPress={() => setSearchText('')}
              style={styles.clearSearchBtn}
            >
              <X size={16} color={COLORS.textDark} />
            </TouchableOpacity>
          )}
          <Button
            variant="icon"
            icon={SlidersHorizontal}
            onPress={() => setIsFilterModalVisible(true)}
            style={styles.filterIconButton}
          />
        </View>

        {/* Yatay Kategori Hapları */}
        {!isSearching && (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.categoryScroll}
            contentContainerStyle={styles.categoryContent}
          >
            {categories.map((cat) => {
              const IconComp = cat.icon;
              const isSelected = selectedCategory?.id === cat.id;
              return (
                <TouchableOpacity
                  key={cat.id}
                  style={[
                    styles.categoryPill,
                    isSelected && styles.categoryPillActive,
                  ]}
                  onPress={() => toggleCategory(cat)}
                  activeOpacity={0.8}
                >
                  <IconComp
                    size={16}
                    color={isSelected ? COLORS.primaryDark : COLORS.textDark}
                  />
                  <Text
                    style={[
                      styles.categoryPillText,
                      isSelected && styles.categoryPillTextActive,
                    ]}
                  >
                    {cat.title}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        )}

        {/* Yükleniyor Durumu */}
        {loadingCities ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="small" color={COLORS.primary} />
          </View>
        ) : isSearching ? (
          /* ================= ARAMA YAPILIRKEN LİSTELEME ================= */
          <View style={styles.searchResultsContainer}>
            <Text style={styles.searchResultCount}>
              "{searchText}" için {filteredCities.length} sonuç bulundu
            </Text>

            {filteredCities.length === 0 ? (
              <View style={styles.emptyContainer}>
                <Frown size={40} color={COLORS.textMuted} />
                <Text style={styles.emptyTitle}>Sonuç Bulunamadı</Text>
                <Text style={styles.emptySubtitle}>
                  Aradığınız kriterlere uygun bir şehir veya mekan bulunamadı.
                </Text>
              </View>
            ) : (
              <View style={styles.searchGrid}>
                {filteredCities.map((item) => (
                  <Card
                    key={item.id}
                    variant="default"
                    style={styles.searchResultCard}
                    onPress={() => router.push(`/city/${item.id}`)}
                    activeOpacity={0.9}
                  >
                    <Image
                      source={{ uri: item.card_image_url || item.hero_image_url }}
                      style={styles.searchResultImage}
                    />
                    <View style={styles.searchResultCardBody}>
                      <View style={styles.placeCardHeader}>
                        <Text style={styles.searchResultTitle}>{item.name}</Text>
                        {item.card_tag ? (
                          <Badge label={item.card_tag} variant="primary" />
                        ) : null}
                      </View>
                      <View style={styles.placeCardLocation}>
                        <MapPin size={12} color={COLORS.textMuted} />
                        <Text style={styles.placeCardCountryMuted}>{item.country}</Text>
                      </View>
                    </View>
                  </Card>
                ))}
              </View>
            )}
          </View>
        ) : (
          /* ================= NORMAL AKIŞ GÖRÜNÜMÜ ================= */
          <>
            {/* Bölüm: Senin İçin Önerilen Yerler */}
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Senin için önerilen yerler</Text>
              <Button
                variant="text"
                label="Tümünü gör"
                onPress={() => {}}
                textStyle={styles.seeAllText}
              />
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.horizontalList}
              contentContainerStyle={{ paddingHorizontal: 20 }}
            >
              {filteredCities.map((item) => (
                <Card
                  key={item.id}
                  variant="default"
                  style={styles.placeCard}
                  onPress={() => router.push(`/city/${item.id}`)}
                  activeOpacity={0.9}
                >
                  <Image
                    source={{ uri: item.card_image_url || item.hero_image_url }}
                    style={styles.placeCardImage}
                  />
                  <View style={styles.placeCardOverlay}>
                    <View>
                      <Text style={styles.placeCardTitle}>{item.name}</Text>
                      <View style={styles.placeCardLocation}>
                        <MapPin size={11} color="rgba(255, 255, 255, 0.9)" />
                        <Text style={styles.placeCardCountry}>{item.country}</Text>
                      </View>
                    </View>
                    {item.card_tag ? (
                      <Badge
                        label={item.card_tag}
                        variant="default"
                        style={styles.cardBadgeStyle}
                      />
                    ) : null}
                  </View>
                </Card>
              ))}
            </ScrollView>

            {/* Bölüm: Keşfedilecek Popüler Mekanlar (Supabase) */}
            <View style={[styles.sectionHeader, { marginTop: 24 }]}>
              <Text style={styles.sectionTitle}>Keşfedilecek Popüler Mekanlar</Text>
              
              <Text style={styles.seeAllText}>{filteredPlaces.length} Mekan Bulundu</Text>
            </View>

            {loadingPlaces ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="small" color={COLORS.primary} />
              </View>
            ) : filteredPlaces.length === 0 ? (
              <Text style={{ paddingHorizontal: 20, color: COLORS.textMuted, fontSize: 13 }}>
                Henüz mekan bulunamadı.
              </Text>
            ) : (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={styles.horizontalList}
                contentContainerStyle={{ paddingHorizontal: 20 }}
              >
                {filteredPlaces.map((place) => (
                  <Card
                    key={place.id}
                    variant="default"
                    style={styles.popPlaceCard}
                    onPress={() =>
                      router.push({
                        pathname: '/(tabs)/map',
                        params: {
                          placeId: place.id,
                          lat: place.latitude,
                          lng: place.longitude,
                        },
                      })
                    }
                    activeOpacity={0.9}
                  >
                    <Image
                      source={{
                        uri:
                          place.image_url ||
                          'https://images.unsplash.com/photo-1488646953014-85cb44e25828?q=80&w=800&auto=format&fit=crop',
                      }}
                      style={styles.popPlaceCardImage}
                      resizeMode="cover"
                    />
                    <View style={styles.popPlaceCardBody}>
                      <View style={{ flex: 1 }}>
                        <Badge
                          label={place.category || 'Mekan'}
                          variant="primary"
                          style={styles.popPlaceBadge}
                        />
                        <Text style={styles.popPlaceTitle} numberOfLines={2}>
                          {place.name}
                        </Text>
                      </View>
                      <View style={styles.popPlaceLocationRow}>
                        <MapPin size={12} color={COLORS.primary} />
                        <Text style={styles.popPlaceCityText}>{place.city}</Text>
                      </View>
                    </View>
                  </Card>
                ))}
              </ScrollView>
            )}

            {/* Bölüm: Topluluktan Keşfet */}
            <Text style={[styles.sectionTitle, { marginTop: 28, marginBottom: 14 }]}>
              Topluluktan Keşfet
            </Text>

            {communityPosts.map((post) => (
              <Card key={post.id} variant="default" style={styles.communityCard}>
                <View style={styles.communityHeader}>
                  <Image source={{ uri: post.avatar }} style={styles.authorAvatar} />
                  <View>
                    <Text style={styles.authorName}>{post.author}</Text>
                    <View style={styles.postLocationRow}>
                      <MapPin size={11} color={COLORS.textMuted} />
                      <Text style={styles.postLocationText}>{post.location}</Text>
                    </View>
                  </View>
                </View>

                <View style={styles.communityImageContainer}>
                  <Image
                    source={{ uri: post.image }}
                    style={styles.communityImage}
                    resizeMode="cover"
                  />
                </View>

                <View style={styles.actionRow}>
                  <View style={styles.actionLeft}>
                    <TouchableOpacity style={styles.actionItem} activeOpacity={0.7}>
                      <Heart size={20} color={COLORS.textDark} />
                      <Text style={styles.actionText}>{post.likes}</Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.actionItem} activeOpacity={0.7}>
                      <MessageCircle size={20} color={COLORS.textDark} />
                      <Text style={styles.actionText}>{post.comments}</Text>
                    </TouchableOpacity>
                  </View>

                  <TouchableOpacity activeOpacity={0.7}>
                    <Bookmark size={20} color={COLORS.textDark} />
                  </TouchableOpacity>
                </View>

                <Text style={styles.postDescription}>{post.description}</Text>
              </Card>
            ))}
          </>
        )}
      </ScrollView>

      {/* Filtreleme Modalı */}
      <Modal
        visible={isFilterModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setIsFilterModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Keşfi Filtrele</Text>
              <TouchableOpacity
                onPress={() => setIsFilterModalVisible(false)}
                style={styles.modalCloseBtn}
              >
                <X size={20} color={COLORS.textDark} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} style={styles.modalBody}>
              <Text style={styles.filterSectionTitle}>Gezilecek Yer Tipi / Tema</Text>
              <View style={styles.filterGrid}>
                {filterTags.map((tag) => {
                  const TagIcon = tag.icon;
                  const isSelected = selectedTag === tag.label;
                  return (
                    <TouchableOpacity
                      key={tag.id}
                      style={[
                        styles.filterChip,
                        isSelected && styles.filterChipSelected,
                      ]}
                      onPress={() =>
                        setSelectedTag(isSelected ? null : tag.label)
                      }
                      activeOpacity={0.7}
                    >
                      <TagIcon
                        size={15}
                        color={isSelected ? COLORS.primaryDark : COLORS.textMuted}
                      />
                      <Text
                        style={[
                          styles.filterChipText,
                          isSelected && styles.filterChipTextSelected,
                        ]}
                      >
                        {tag.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              <Text style={[styles.filterSectionTitle, { marginTop: 22 }]}>
                Bölge Seçimi
              </Text>
              <View style={styles.filterGrid}>
                {filterRegions.map((region) => {
                  const isSelected = selectedRegion === region;
                  return (
                    <TouchableOpacity
                      key={region}
                      style={[
                        styles.filterChip,
                        isSelected && styles.filterChipSelected,
                      ]}
                      onPress={() =>
                        setSelectedRegion(isSelected ? null : region)
                      }
                      activeOpacity={0.7}
                    >
                      <MapPin
                        size={14}
                        color={isSelected ? COLORS.primaryDark : COLORS.textMuted}
                      />
                      <Text
                        style={[
                          styles.filterChipText,
                          isSelected && styles.filterChipTextSelected,
                        ]}
                      >
                        {region}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </ScrollView>

            <View style={styles.modalFooter}>
              <Button
                variant="secondary"
                label="Sıfırla"
                icon={RotateCcw}
                onPress={handleResetFilter}
                style={{ flex: 1 }}
              />
              <Button
                variant="primary"
                label="Sonuçları Göster"
                onPress={handleApplyFilter}
                style={{ flex: 2 }}
              />
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.neutral,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.primaryDark,
  },
  headerSearchBtn: {
    padding: 4,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 6,
    marginBottom: 14,
    position: 'relative',
  },
  clearSearchBtn: {
    position: 'absolute',
    right: 60,
    padding: 6,
    zIndex: 5,
  },
  filterIconButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
  },
  categoryScroll: {
    marginHorizontal: -20,
    marginBottom: 20,
  },
  categoryContent: {
    paddingHorizontal: 20,
    gap: 10,
    flexDirection: 'row',
  },
  categoryPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: '#EBE7D8',
  },
  categoryPillActive: {
    backgroundColor: COLORS.primaryLight,
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  categoryPillText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textDark,
  },
  categoryPillTextActive: {
    color: COLORS.primaryDark,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.textDark,
  },
  seeAllText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.primaryDark,
  },
  horizontalList: {
    marginHorizontal: -20,
  },
  loadingContainer: {
    height: 160,
    alignItems: 'center',
    justifyContent: 'center',
  },
  popPlaceCard: {
    width: 210,
    height: 220,
    marginRight: 14,
    borderRadius: 18,
    backgroundColor: COLORS.cardBg,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
  },
  popPlaceCardImage: {
    width: '100%',
    height: 110,
  },
  popPlaceCardBody: {
    padding: 12,
    flex: 1,
    justifyContent: 'space-between',
  },
  popPlaceBadge: {
    alignSelf: 'flex-start',
    marginBottom: 4,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  popPlaceTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textDark,
    lineHeight: 18,
    marginTop: 2,
  },
  popPlaceLocationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 6,
  },
  popPlaceCityText: {
    fontSize: 12,
    color: COLORS.textMuted,
    fontWeight: '500',
  },
  placeCard: {
    width: 240,
    height: 160,
    marginRight: 14,
    borderRadius: 20,
    position: 'relative',
  },
  placeCardImage: {
    width: '100%',
    height: '100%',
  },
  placeCardOverlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    padding: 12,
    backgroundColor: 'rgba(0,0,0,0.35)',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  placeCardTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  placeCardLocation: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    marginTop: 2,
  },
  placeCardCountry: {
    fontSize: 11,
    color: 'rgba(255, 255, 255, 0.85)',
    fontWeight: '500',
  },
  placeCardCountryMuted: {
    fontSize: 11,
    color: COLORS.textMuted,
  },
  cardBadgeStyle: {
    backgroundColor: 'rgba(245, 245, 220, 0.9)',
  },
  searchResultsContainer: {
    marginTop: 8,
  },
  searchResultCount: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textMuted,
    marginBottom: 14,
  },
  searchGrid: {
    gap: 14,
  },
  searchResultCard: {
    borderRadius: 16,
    overflow: 'hidden',
  },
  searchResultImage: {
    width: '100%',
    height: 140,
  },
  searchResultCardBody: {
    padding: 12,
  },
  placeCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  searchResultTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.textDark,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 50,
    gap: 8,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textDark,
  },
  emptySubtitle: {
    fontSize: 13,
    color: COLORS.textMuted,
    textAlign: 'center',
  },
  communityCard: {
    padding: 16,
    borderRadius: 22,
    marginBottom: 16,
  },
  communityHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 12,
  },
  authorAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  authorName: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textDark,
  },
  postLocationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    marginTop: 2,
  },
  postLocationText: {
    fontSize: 11,
    color: COLORS.textMuted,
  },
  communityImageContainer: {
    width: '100%',
    height: 200,
    borderRadius: 14,
    overflow: 'hidden',
    marginBottom: 12,
    backgroundColor: COLORS.border,
  },
  communityImage: {
    width: '100%',
    height: '100%',
  },
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  actionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  actionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  actionText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textDark,
  },
  postDescription: {
    fontSize: 13,
    color: COLORS.textDark,
    lineHeight: 18,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContainer: {
    backgroundColor: COLORS.cardBg,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingTop: 20,
    paddingHorizontal: 20,
    paddingBottom: 36,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.textDark,
  },
  modalCloseBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalBody: {
    paddingVertical: 16,
  },
  filterSectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textDark,
    marginBottom: 12,
  },
  filterGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 16,
    backgroundColor: COLORS.neutral,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  filterChipSelected: {
    backgroundColor: COLORS.primaryLight,
    borderColor: COLORS.primary,
  },
  filterChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textDark,
  },
  filterChipTextSelected: {
    color: COLORS.primaryDark,
    fontWeight: '700',
  },
  modalFooter: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 16,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
});