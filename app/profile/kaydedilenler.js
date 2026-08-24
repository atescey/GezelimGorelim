import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import {
  ArrowLeft,
  MapPin,
  Bookmark,
  Navigation,
  CalendarDays,
  Info,
} from 'lucide-react-native';
import { COLORS } from '../../src/constants/theme';
import { Card, Badge, Button } from '../../src/components/common';

const SAVED_PLACES = [
  {
    id: '1',
    title: 'Salda Gölü',
    city: 'Burdur',
    country: 'Türkiye',
    imageUrl: 'https://images.unsplash.com/photo-1579899478440-6901844b62db?w=800&q=80',
    tag: 'Doğa',
    description: "Türkiye'nin Maldivleri olarak bilinen, beyaz kumsalları ve turkuaz rengi suyuyla büyüleyici bir krater gölü. Gün batımında fotoğraf çekilmek ve doğa yürüyüşleri yapmak için harika bir destinasyon."
  },
  {
    id: '2',
    title: 'Göbeklitepe',
    city: 'Şanlıurfa',
    country: 'Türkiye',
    imageUrl: 'https://images.unsplash.com/photo-1628157973722-6b9983944de3?w=800&q=80',
    tag: 'Tarihi',
    description: "Tarihin sıfır noktası. Dünyanın bilinen en eski kült yapılar topluluğu olan Göbeklitepe, insanlık tarihine dair bildiğimiz tüm ezberleri bozan, gizemli ve devasa T biçimli dikilitaşlara ev sahipliği yapar."
  },
  {
    id: '3',
    title: 'Olympos Antik Kenti & Plajı',
    city: 'Antalya',
    country: 'Türkiye',
    imageUrl: 'https://images.unsplash.com/photo-1596701046187-573511eb9e86?w=800&q=80',
    tag: 'Antik & Deniz',
    description: "Çam ormanlarının arasından süzülen bir derenin Akdeniz'e döküldüğü noktada yer alan, hem Likya kalıntıları arasında tarihi bir yolculuk sunan hem de harika bir plaja sahip olan bohem tatil rotası."
  },
];

export default function SavedPlacesScreen() {
  const router = useRouter();
  const [places, setPlaces] = useState(SAVED_PLACES);
  const [selectedPlace, setSelectedPlace] = useState(null);

  const handleBackPress = () => {
    if (selectedPlace) {
      setSelectedPlace(null); 
    } else {
      router.back(); 
    }
  };

  const toggleBookmark = (id) => {
    setPlaces(places.filter(place => place.id !== id));
    if (selectedPlace && selectedPlace.id === id) {
      setSelectedPlace(null);
    }
  };

  const renderListView = () => (
    <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
      
      <View style={styles.listHeader}>
        <View>
          <Text style={styles.listTitle}>İlham Panosu</Text>
          <Text style={styles.listSubtitle}>Bir sonraki maceran için sakladıkların</Text>
        </View>
        <Badge label={`${places.length} Kayıt`} variant="primary" />
      </View>

      {places.length === 0 ? (
        <View style={styles.emptyStateContainer}>
          <Bookmark size={48} color={COLORS.border} />
          <Text style={styles.emptyStateText}>Henüz kaydedilmiş bir yer yok.</Text>
        </View>
      ) : (
        <View style={styles.listContainer}>
          {places.map((item) => (
            <Card
              key={item.id}
              variant="default"
              style={styles.placeCard}
              activeOpacity={0.9}
              onPress={() => setSelectedPlace(item)}
            >
              <View style={styles.imageContainer}>
                <Image source={{ uri: item.imageUrl }} style={styles.cardImage} />
                
                <TouchableOpacity 
                  style={styles.bookmarkBtn}
                  onPress={() => toggleBookmark(item.id)}
                  activeOpacity={0.7}
                >
                  <Bookmark size={20} color={COLORS.primaryDark} fill={COLORS.primaryDark} />
                </TouchableOpacity>

                <View style={styles.imageTagContainer}>
                  <Text style={styles.imageTagText}>{item.tag}</Text>
                </View>
              </View>
              
              <View style={styles.cardBody}>
                <View style={styles.titleRow}>
                  <Text style={styles.placeTitle} numberOfLines={1}>{item.title}</Text>
                </View>
                
                <View style={styles.locationRow}>
                  <MapPin size={14} color={COLORS.textMuted} />
                  <Text style={styles.locationText} numberOfLines={1}>
                    {item.city}, {item.country}
                  </Text>
                </View>
              </View>
            </Card>
          ))}
        </View>
      )}

      <View style={{ height: 100 }} />
    </ScrollView>
  );

  const renderDetailView = () => {
    return (
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        
        <View style={styles.detailHeaderImageContainer}>
          <Image source={{ uri: selectedPlace.imageUrl }} style={styles.detailHeaderImage} />
          <TouchableOpacity 
            style={styles.detailBookmarkBadge}
            onPress={() => toggleBookmark(selectedPlace.id)}
            activeOpacity={0.8}
          >
            <Bookmark size={22} color={COLORS.primaryDark} fill={COLORS.primaryDark} />
          </TouchableOpacity>
        </View>

        <View style={styles.detailContent}>
          <Card variant="default" style={styles.detailInfoCard}>
            
            <View style={styles.detailHeaderRow}>
              <Text style={styles.detailTitle}>{selectedPlace.title}</Text>
              <Badge label={selectedPlace.tag} variant="primary" />
            </View>

            <View style={styles.locationRowDetail}>
              <MapPin size={16} color={COLORS.textMuted} />
              <Text style={styles.locationTextDetail}>
                {selectedPlace.city}, {selectedPlace.country}
              </Text>
            </View>

            <View style={styles.detailDivider} />

            <View style={styles.sectionHeaderRow}>
              <Info size={18} color={COLORS.textDark} />
              <Text style={styles.sectionSubtitle}>Keşif Rehberi</Text>
            </View>
            <Text style={styles.detailDescription}>{selectedPlace.description}</Text>

            <View style={styles.detailDivider} />
            
            <View style={styles.actionButtonsRow}>
              <Button 
                variant="secondary"
                label="Tarih Planla"
                icon={CalendarDays}
                style={styles.actionBtn}
                onPress={() => {}}
              />
              <Button 
                variant="primary"
                label="Rotaya Ekle"
                icon={Navigation}
                style={styles.actionBtn}
                onPress={() => {}}
              />
            </View>

          </Card>
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity
          onPress={handleBackPress}
          activeOpacity={0.7}
          style={styles.backBtn}
        >
          <ArrowLeft size={24} color={COLORS.primaryDark} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Kaydedilenler</Text>
        <View style={{ width: 40 }} />
      </View>

      {selectedPlace ? renderDetailView() : renderListView()}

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
  
  listHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 10,
    marginBottom: 20,
  },
  listTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.textDark,
  },
  listSubtitle: {
    fontSize: 13,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  listContainer: {
    paddingHorizontal: 20,
    gap: 16, 
  },
  placeCard: {
    padding: 0, 
    overflow: 'hidden',
  },
  imageContainer: {
    width: '100%',
    height: 180, 
    position: 'relative',
  },
  cardImage: {
    width: '100%',
    height: '100%',
    backgroundColor: COLORS.secondary,
  },
  bookmarkBtn: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: 20,
    padding: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  imageTagContainer: {
    position: 'absolute',
    bottom: 12,
    left: 12,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  imageTagText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
  cardBody: {
    padding: 16,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  placeTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.textDark,
    flex: 1,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  locationText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textMuted,
    flex: 1,
  },
  emptyStateContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 80,
  },
  emptyStateText: {
    marginTop: 16,
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.textMuted,
  },

  detailHeaderImageContainer: {
    width: '100%',
    height: 280,
    position: 'relative',
  },
  detailHeaderImage: {
    width: '100%',
    height: '100%',
    backgroundColor: COLORS.secondary,
  },
  detailBookmarkBadge: {
    position: 'absolute',
    top: 16,
    right: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    padding: 12,
    borderRadius: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  detailContent: {
    paddingHorizontal: 20,
    marginTop: -40, 
  },
  detailInfoCard: {
    padding: 20,
    backgroundColor: COLORS.cardBg,
    borderRadius: 24, 
    shadowColor: COLORS.textDark,
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 5,
  },
  detailHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 12,
  },
  detailTitle: {
    flex: 1,
    fontSize: 24,
    fontWeight: '800',
    color: COLORS.textDark,
  },
  locationRowDetail: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 10,
  },
  locationTextDetail: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textMuted,
  },
  detailDivider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: 20,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 10,
  },
  sectionSubtitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textDark,
  },
  detailDescription: {
    fontSize: 14,
    color: COLORS.textMuted,
    lineHeight: 24,
  },
  actionButtonsRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 10,
  },
  actionBtn: {
    flex: 1,
  },
});