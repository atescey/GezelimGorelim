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
  CheckCircle2,
  Globe,
  Building,
  Navigation,
} from 'lucide-react-native';
import { COLORS } from '../../src/constants/theme';
import { Card, Badge } from '../../src/components/common';

const VISITED_PLACES = [
  {
    id: '1',
    title: 'Şirince Şarap Evleri',
    city: 'İzmir',
    country: 'Türkiye',
    date: 'Ekim 2023',
    imageUrl: 'https://images.unsplash.com/photo-1548574505-5e239809ee19?w=800&q=80',
    tag: 'Köy',
    description: "İzmir'in Selçuk ilçesine bağlı, tarihi Rum evleri, taş sokakları ve şaraplarıyla ünlü eski bir köydür. Sokaklarında gezerken zeytin ağaçları ve üzüm bağları arasında kaybolabilir, yöresel lezzetlerin tadını çıkarabilirsiniz."
  },
  {
    id: '2',
    title: 'Kapadokya Balon Turu',
    city: 'Nevşehir',
    country: 'Türkiye',
    date: 'Mayıs 2023',
    imageUrl: 'https://images.unsplash.com/photo-1601581875309-fafbf2d3ed3a?w=800&q=80',
    tag: 'Macera',
    description: "Nevşehir, Niğde, Aksaray üçgeninde yer alan, peri bacaları ve yeraltı şehirleri ile dünya çapında eşsiz bir doğal ve tarihi güzellik merkezidir. Sabahın erken saatlerinde yüzlerce balonun gökyüzüne yükselmesi büyüleyici bir manzara sunar."
  },
  {
    id: '3',
    title: 'Efes Antik Kenti',
    city: 'İzmir',
    country: 'Türkiye',
    date: 'Mayıs 2023',
    imageUrl: 'https://images.unsplash.com/photo-1641472076079-6ea7fd90c9b1?w=800&q=80',
    tag: 'Tarihi',
    description: "İzmir'in Selçuk ilçesinde bulunan antik bir Yunan ve Roma şehridir. Dünyanın yedi harikasından biri olan Artemis Tapınağı, devasa Celsus Kütüphanesi ve büyük antik tiyatrosu ile UNESCO Dünya Mirası listesindedir."
  },
  {
    id: '4',
    title: 'Kaş Sokakları',
    city: 'Antalya',
    country: 'Türkiye',
    date: 'Ağustos 2022',
    imageUrl: 'https://images.unsplash.com/photo-1609137144822-77709b11e2f4?w=800&q=80',
    tag: 'Tatil',
    description: "Antalya'nın en batısında yer alan, turkuaz rengi koyları, antik kentleri, begonvillerle süslü sokakları ve dalış turizmi ile öne çıkan sakin, büyüleyici bir Akdeniz tatil beldesidir."
  },
];

export default function VisitedPlacesScreen() {
  const router = useRouter();
  const [places, setPlaces] = useState(VISITED_PLACES);
  const [selectedPlace, setSelectedPlace] = useState(null);

  const handleBackPress = () => {
    if (selectedPlace) {
      setSelectedPlace(null);
    } else {
      router.back();
    }
  };

  const renderListView = () => (
    <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
      
      <View style={styles.statsContainer}>
        <Card variant="default" style={styles.statsCard}>
          <View style={styles.statItem}>
            <View style={styles.statIconCircle}>
              <Navigation size={22} color={COLORS.primaryDark} />
            </View>
            <Text style={styles.statValue}>{places.length}</Text>
            <Text style={styles.statLabel}>Farklı Yer</Text>
          </View>

          <View style={styles.statDivider} />

          <View style={styles.statItem}>
            <View style={styles.statIconCircle}>
              <Building size={22} color={COLORS.primaryDark} />
            </View>
            <Text style={styles.statValue}>3</Text> 
            <Text style={styles.statLabel}>Şehir</Text>
          </View>

          <View style={styles.statDivider} />

          <View style={styles.statItem}>
            <View style={styles.statIconCircle}>
              <Globe size={22} color={COLORS.primaryDark} />
            </View>
            <Text style={styles.statValue}>1</Text>
            <Text style={styles.statLabel}>Ülke</Text>
          </View>
        </Card>
      </View>

      <View style={styles.listHeader}>
        <Text style={styles.listTitle}>Keşif Rotan</Text>
        <Badge label={`${places.length} Konum`} variant="primary" />
      </View>

      <View style={styles.gridContainer}>
        {places.map((item) => (
          <Card
            key={item.id}
            variant="compact"
            style={styles.placeCard}
            activeOpacity={0.9}
            onPress={() => setSelectedPlace(item)}
          >
            <View style={styles.imageContainer}>
              <Image source={{ uri: item.imageUrl }} style={styles.cardImage} />
              <View style={styles.checkBadge}>
                <CheckCircle2 size={16} color="#FFFFFF" />
              </View>
            </View>
            
            <View style={styles.cardBody}>
              <Text style={styles.placeTitle} numberOfLines={1}>
                {item.title}
              </Text>
              
              <View style={styles.locationRow}>
                <MapPin size={12} color={COLORS.textMuted} />
                <Text style={styles.locationText} numberOfLines={1}>
                  {item.city}, {item.country}
                </Text>
              </View>
              
              <View style={styles.footerRow}>
                <Text style={styles.dateText}>{item.date}</Text>
                <Text style={styles.tagText}>#{item.tag}</Text>
              </View>
            </View>
          </Card>
        ))}
      </View>

      <View style={{ height: 100 }} />
    </ScrollView>
  );

  const renderDetailView = () => {
    return (
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.detailHeaderImageContainer}>
          <Image source={{ uri: selectedPlace.imageUrl }} style={styles.detailHeaderImage} />
          <View style={styles.detailCheckBadge}>
            <CheckCircle2 size={24} color="#FFFFFF" />
            <Text style={styles.detailCheckText}>Gezildi</Text>
          </View>
        </View>

        <View style={styles.detailContent}>
          <Card variant="default" style={styles.detailInfoCard}>
            
            <View style={styles.detailHeaderRow}>
              <Text style={styles.detailTitle}>{selectedPlace.title}</Text>
              <Badge label={`#${selectedPlace.tag}`} variant="primary" />
            </View>

            <View style={styles.locationRowDetail}>
              <MapPin size={16} color={COLORS.textMuted} />
              <Text style={styles.locationTextDetail}>
                {selectedPlace.city}, {selectedPlace.country}
              </Text>
            </View>

            <View style={styles.detailDivider} />

            <Text style={styles.sectionSubtitle}>Hakkında</Text>
            <Text style={styles.detailDescription}>{selectedPlace.description}</Text>

            <View style={styles.detailDivider} />
            
            <View style={styles.detailFooter}>
              <CheckCircle2 size={18} color={COLORS.primaryDark} />
              <Text style={styles.visitedDateText}>
                Ziyaret Tarihi: {selectedPlace.date}
              </Text>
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
        <Text style={styles.headerTitle}>
          {selectedPlace ? selectedPlace.city : 'Gezip Gördüklerim'}
        </Text>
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
  
  statsContainer: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 24,
  },
  statsCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 22,
    backgroundColor: COLORS.cardBg,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statIconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  statValue: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.textDark,
  },
  statLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textMuted,
    marginTop: 2,
  },
  statDivider: {
    width: 1,
    height: 50,
    backgroundColor: COLORS.border,
  },
  listHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  listTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.textDark,
  },
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 16,
    gap: 12,
    justifyContent: 'space-between', 
  },
  placeCard: {
    width: '48%', 
    padding: 0, 
    overflow: 'hidden',
  },
  imageContainer: {
    width: '100%',
    height: 120,
    position: 'relative',
  },
  cardImage: {
    width: '100%',
    height: '100%',
    backgroundColor: COLORS.secondary,
  },
  checkBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: COLORS.primaryDark,
    borderRadius: 12,
    padding: 4,
  },
  cardBody: {
    padding: 12,
  },
  placeTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textDark,
    marginBottom: 4,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 10,
  },
  locationText: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textMuted,
    flex: 1,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: 8,
  },
  dateText: {
    fontSize: 10,
    color: COLORS.textMuted,
    fontWeight: '500',
  },
  tagText: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.primaryDark,
  },

  detailHeaderImageContainer: {
    width: '100%',
    height: 250,
    position: 'relative',
  },
  detailHeaderImage: {
    width: '100%',
    height: '100%',
    backgroundColor: COLORS.secondary,
  },
  detailCheckBadge: {
    position: 'absolute',
    top: 16,
    right: 16,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primaryDark,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  detailCheckText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 14,
  },
  detailContent: {
    paddingHorizontal: 20,
    marginTop: -30, 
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
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.textDark,
  },
  locationRowDetail: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 8,
  },
  locationTextDetail: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textMuted,
  },
  detailDivider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: 18,
  },
  sectionSubtitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textDark,
    marginBottom: 8,
  },
  detailDescription: {
    fontSize: 14,
    color: COLORS.textMuted,
    lineHeight: 24,
  },
  detailFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primaryLight,
    padding: 12,
    borderRadius: 12,
    gap: 10,
  },
  visitedDateText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.primaryDark,
  },
});