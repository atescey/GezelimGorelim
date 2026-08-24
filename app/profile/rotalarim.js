import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import {
  ArrowLeft,
  MapPin,
  Navigation,
  CalendarDays,
  Plus,
  MoreVertical,
  Clock,
  CheckCircle2,
} from 'lucide-react-native';
import { COLORS } from '../../src/constants/theme';
import { Card, Badge, Button } from '../../src/components/common';

const MOCK_ROUTES = [
  {
    id: '1',
    title: 'Bahar Ege Turu',
    startLocation: 'İzmir',
    endLocation: 'Muğla',
    duration: '5 Gün',
    stops: 4,
    status: 'planlaniyor', 
    date: '12 Mayıs - 17 Mayıs',
  },
  {
    id: '2',
    title: 'Karadeniz Yaylaları',
    startLocation: 'Trabzon',
    endLocation: 'Rize',
    duration: '3 Gün',
    stops: 3,
    status: 'tamamlandi',
    date: 'Ağustos 2023',
  },
  {
    id: '3',
    title: 'Hafta Sonu Kaçamağı',
    startLocation: 'Ankara',
    endLocation: 'Yedigöller, Bolu',
    duration: '2 Gün',
    stops: 2,
    status: 'planlaniyor',
    date: 'Tarih Belirsiz',
  }
];

export default function RoutesScreen() {
  const router = useRouter();
  const [routes, setRoutes] = useState(MOCK_ROUTES);
  const [activeFilter, setActiveFilter] = useState('all'); 

  const filteredRoutes = routes.filter(route => {
    if (activeFilter === 'all') return true;
    return route.status === activeFilter;
  });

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
        <Text style={styles.headerTitle}>Rotalarım</Text>
        <View style={{ width: 40 }} />
      </View>

      {/* Filtreler */}
      <View style={styles.filterRow}>
        <TouchableOpacity
          style={[styles.filterPill, activeFilter === 'all' ? styles.filterPillActive : styles.filterPillInactive]}
          onPress={() => setActiveFilter('all')}
          activeOpacity={0.8}
        >
          <Text style={[styles.filterText, activeFilter === 'all' && styles.filterTextActive]}>Tümü</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.filterPill, activeFilter === 'planlaniyor' ? styles.filterPillActive : styles.filterPillInactive]}
          onPress={() => setActiveFilter('planlaniyor')}
          activeOpacity={0.8}
        >
          <Clock size={14} color={activeFilter === 'planlaniyor' ? COLORS.primaryDark : COLORS.textMuted} />
          <Text style={[styles.filterText, activeFilter === 'planlaniyor' && styles.filterTextActive]}>Planlananlar</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.filterPill, activeFilter === 'tamamlandi' ? styles.filterPillActive : styles.filterPillInactive]}
          onPress={() => setActiveFilter('tamamlandi')}
          activeOpacity={0.8}
        >
          <CheckCircle2 size={14} color={activeFilter === 'tamamlandi' ? COLORS.primaryDark : COLORS.textMuted} />
          <Text style={[styles.filterText, activeFilter === 'tamamlandi' && styles.filterTextActive]}>Tamamlananlar</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        
        <View style={styles.listContainer}>
          {filteredRoutes.map((item) => (
            <Card
              key={item.id}
              variant="default"
              style={styles.routeCard}
              activeOpacity={0.9}
            >
              {/* Kart Başlığı */}
              <View style={styles.cardHeader}>
                <View style={styles.titleWrapper}>
                  <Text style={styles.routeTitle}>{item.title}</Text>
                  <Badge 
                    label={item.status === 'planlaniyor' ? 'Planlanıyor' : 'Tamamlandı'} 
                    variant={item.status === 'planlaniyor' ? 'primary' : 'default'} 
                  />
                </View>
                <TouchableOpacity style={styles.moreBtn}>
                  <MoreVertical size={20} color={COLORS.textMuted} />
                </TouchableOpacity>
              </View>

              {/* Rota Çizgisi ve Konumlar (Bilet Tasarımı) */}
              <View style={styles.routePathContainer}>
                
                {/* Sol Taraf İkonlar ve Çizgi */}
                <View style={styles.pathGraphic}>
                  <View style={styles.dotOrigin} />
                  <View style={styles.lineVertical} />
                  <View style={styles.dotDestination}>
                    <MapPin size={12} color="#FFFFFF" />
                  </View>
                </View>

                {/* Sağ Taraf Metinler */}
                <View style={styles.pathTexts}>
                  <View style={styles.locationBox}>
                    <Text style={styles.locationLabel}>Başlangıç</Text>
                    <Text style={styles.locationValue}>{item.startLocation}</Text>
                  </View>
                  
                  <View style={styles.locationBox}>
                    <Text style={styles.locationLabel}>Varış Noktası</Text>
                    <Text style={styles.locationValue}>{item.endLocation}</Text>
                  </View>
                </View>

              </View>

              <View style={styles.divider} />

              {/* Alt Bilgiler */}
              <View style={styles.cardFooter}>
                <View style={styles.footerItem}>
                  <CalendarDays size={16} color={COLORS.textMuted} />
                  <Text style={styles.footerText}>{item.date}</Text>
                </View>
                
                <View style={styles.footerRight}>
                  <Text style={styles.stopsText}>{item.stops} Durak</Text>
                  <View style={styles.dotSeparator} />
                  <Text style={styles.durationText}>{item.duration}</Text>
                </View>
              </View>

            </Card>
          ))}

          {filteredRoutes.length === 0 && (
            <View style={styles.emptyState}>
              <Navigation size={40} color={COLORS.border} />
              <Text style={styles.emptyStateText}>Bu kategoride rota bulunamadı.</Text>
            </View>
          )}
        </View>
        
        <View style={{ height: 120 }} />
      </ScrollView>

      {/* Yeni Rota Ekleme Butonu (FAB) */}
      <TouchableOpacity 
        style={styles.fab} 
        activeOpacity={0.9}
        onPress={() => {}}
      >
        <Plus size={26} color="#FFFFFF" />
      </TouchableOpacity>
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
  
  filterRow: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingVertical: 10,
    gap: 10,
  },
  filterPill: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 6,
    borderWidth: 1,
  },
  filterPillActive: {
    backgroundColor: COLORS.primaryLight, 
    borderColor: COLORS.primary,
  },
  filterPillInactive: {
    backgroundColor: COLORS.cardBg,
    borderColor: COLORS.border,
  },
  filterText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textMuted,
  },
  filterTextActive: {
    color: COLORS.primaryDark,
  },

  scrollView: {
    flex: 1,
  },
  listContainer: {
    paddingHorizontal: 20,
    paddingTop: 10,
    gap: 16,
  },
  routeCard: {
    padding: 16,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  titleWrapper: {
    flex: 1,
    alignItems: 'flex-start',
    gap: 6,
  },
  routeTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.textDark,
  },
  moreBtn: {
    padding: 4,
    marginLeft: 8,
  },

  routePathContainer: {
    flexDirection: 'row',
    alignItems: 'stretch',
  },
  pathGraphic: {
    width: 24,
    alignItems: 'center',
    marginRight: 12,
  },
  dotOrigin: {
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 3,
    borderColor: COLORS.primary,
    backgroundColor: COLORS.cardBg,
    zIndex: 2,
  },
  lineVertical: {
    width: 2,
    flex: 1,
    backgroundColor: COLORS.border,
    marginVertical: -2,
    borderStyle: 'dashed',
  },
  dotDestination: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: COLORS.primaryDark,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  pathTexts: {
    flex: 1,
    justifyContent: 'space-between',
  },
  locationBox: {
    marginBottom: 16,
  },
  locationLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textMuted,
    marginBottom: 2,
    textTransform: 'uppercase',
  },
  locationValue: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textDark,
  },

  divider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: 14,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  footerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  footerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  footerText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textMuted,
  },
  dotSeparator: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: COLORS.border,
  },
  stopsText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textMuted,
  },
  durationText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primaryDark,
  },

  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 60,
  },
  emptyStateText: {
    marginTop: 12,
    fontSize: 14,
    color: COLORS.textMuted,
    fontWeight: '600',
  },

  fab: {
    position: 'absolute',
    bottom: 40,
    right: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
    elevation: 8,
  },
});
