import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Image,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import {
  Compass,
  Map,
  Sparkles,
  BookOpen,
  User,
  Search,
  SlidersHorizontal,
  MapPin,
  Utensils,
  Landmark,
  Building,
  TreePine,
} from 'lucide-react-native';
import { COLORS } from './src/constants/theme';

export default function App() {
  const [activeTab, setActiveTab] = useState('explore');

  const recommendedPlaces = [
    {
      id: '1',
      title: 'Kaş, Antalya',
      country: 'Türkiye',
      tag: 'Plaj',
      image: 'https://images.unsplash.com/photo-1548574505-5e239809ee19?w=500',
    },
    {
      id: '2',
      title: 'Uzungöl, Trabzon',
      country: 'Türkiye',
      tag: 'Doğa',
      image: 'https://images.unsplash.com/photo-1609137144822-77709b11e2f4?w=500',
    },
  ];

  const categories = [
    { id: '1', title: 'Müzeler', icon: Landmark },
    { id: '2', title: 'Restoranlar', icon: Utensils },
    { id: '3', title: 'Tarihi Yerler', icon: Building },
    { id: '4', title: 'Doğa Parkları', icon: TreePine },
  ];

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.container}>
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
            <View style={styles.searchBar}>
              <Search size={18} color={COLORS.textMuted} />
              <TextInput
                placeholder="Şehir veya yer ara..."
                placeholderTextColor={COLORS.textMuted}
                style={styles.searchInput}
              />
            </View>
            <TouchableOpacity style={styles.filterBtn}>
              <SlidersHorizontal size={18} color={COLORS.primaryDark} />
            </TouchableOpacity>
          </View>

          {/* Senin İçin Önerilen Yerler */}
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Senin için önerilen yerler</Text>
            <TouchableOpacity>
              <Text style={styles.seeAllText}>Tümünü gör</Text>
            </TouchableOpacity>
          </View>

          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.horizontalList}>
            {recommendedPlaces.map((item) => (
              <TouchableOpacity key={item.id} style={styles.card} activeOpacity={0.9}>
                <Image source={{ uri: item.image }} style={styles.cardImage} />
                <View style={styles.cardFooter}>
                  <View>
                    <Text style={styles.cardTitle}>{item.title}</Text>
                    <View style={styles.cardLocation}>
                      <MapPin size={12} color={COLORS.textMuted} />
                      <Text style={styles.cardCountry}>{item.country}</Text>
                    </View>
                  </View>
                  <View style={styles.tagBadge}>
                    <Text style={styles.tagText}>{item.tag}</Text>
                  </View>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {/* Popüler Destinasyonlar */}
          <Text style={[styles.sectionTitle, { marginTop: 24, marginBottom: 14 }]}>
            Popüler Destinasyonlar
          </Text>

          <View style={styles.gridContainer}>
            {categories.map((cat) => {
              const IconComponent = cat.icon;
              return (
                <TouchableOpacity key={cat.id} style={styles.categoryCard} activeOpacity={0.8}>
                  <View style={styles.categoryIconCircle}>
                    <IconComponent size={24} color={COLORS.primaryDark} />
                  </View>
                  <Text style={styles.categoryTitle}>{cat.title}</Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <View style={{ height: 100 }} />
        </ScrollView>

        {/* Alt Menü Barı */}
        <View style={styles.bottomNav}>
          <TouchableOpacity style={styles.navItem} onPress={() => setActiveTab('explore')}>
            <View style={[styles.tabIconWrapper, activeTab === 'explore' && styles.activeTabIconWrapper]}>
              <Compass size={22} color={activeTab === 'explore' ? COLORS.primaryDark : COLORS.textMuted} />
            </View>
            <Text style={[styles.navText, activeTab === 'explore' && styles.activeNavText]}>
              Keşfet
            </Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.navItem} onPress={() => setActiveTab('routes')}>
            <Map size={22} color={activeTab === 'routes' ? COLORS.primaryDark : COLORS.textMuted} />
            <Text style={[styles.navText, activeTab === 'routes' && styles.activeNavText]}>
              Rotalar
            </Text>
          </TouchableOpacity>

          {/* Ortadaki Yuvarlak AI Butonu */}
          <TouchableOpacity
            style={styles.fabContainer}
            onPress={() => setActiveTab('ai')}
            activeOpacity={0.9}
          >
            <View style={styles.fabCircle}>
              <Sparkles size={24} color="#FFF" />
            </View>
          </TouchableOpacity>

          <TouchableOpacity style={styles.navItem} onPress={() => setActiveTab('journal')}>
            <BookOpen size={22} color={activeTab === 'journal' ? COLORS.primaryDark : COLORS.textMuted} />
            <Text style={[styles.navText, activeTab === 'journal' && styles.activeNavText]}>
              Günlük
            </Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.navItem} onPress={() => setActiveTab('profile')}>
            <User size={22} color={activeTab === 'profile' ? COLORS.primaryDark : COLORS.textMuted} />
            <Text style={[styles.navText, activeTab === 'profile' && styles.activeNavText]}>
              Profil
            </Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </SafeAreaProvider>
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
  searchBar: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.cardBg,
    borderRadius: 24,
    paddingHorizontal: 14,
    height: 48,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  searchInput: { flex: 1, marginLeft: 8, fontSize: 14, color: COLORS.textDark },
  filterBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: { fontSize: 18, fontWeight: '800', color: COLORS.textDark },
  seeAllText: { fontSize: 13, fontWeight: '700', color: COLORS.primaryDark },
  horizontalList: { marginHorizontal: -20, paddingLeft: 20 },
  card: {
    width: 250,
    backgroundColor: COLORS.cardBg,
    borderRadius: 20,
    marginRight: 14,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  cardImage: { width: '100%', height: 140 },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
  },
  cardTitle: { fontSize: 14, fontWeight: 'bold', color: COLORS.textDark },
  cardLocation: { flexDirection: 'row', alignItems: 'center', gap: 2, marginTop: 2 },
  cardCountry: { fontSize: 11, color: COLORS.textMuted },
  tagBadge: {
    backgroundColor: COLORS.secondary,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  tagText: { fontSize: 11, color: COLORS.textDark, fontWeight: '600' },
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    justifyContent: 'space-between',
  },
  categoryCard: {
    width: '48%',
    backgroundColor: COLORS.cardBg,
    borderRadius: 16,
    paddingVertical: 18,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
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
  bottomNav: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 74,
    backgroundColor: COLORS.cardBg,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingBottom: 8,
  },
  navItem: { alignItems: 'center', justifyContent: 'center' },
  tabIconWrapper: { paddingHorizontal: 12, paddingVertical: 4, borderRadius: 16 },
  activeTabIconWrapper: { backgroundColor: COLORS.primaryLight },
  navText: { fontSize: 11, color: COLORS.textMuted, marginTop: 2, fontWeight: '500' },
  activeNavText: { color: COLORS.primaryDark, fontWeight: '700' },
  fabContainer: { top: -18, alignItems: 'center', justifyContent: 'center' },
  fabCircle: {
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