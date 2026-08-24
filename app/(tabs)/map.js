import React, { useEffect, useState, useRef } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ActivityIndicator,
  TouchableOpacity,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams } from 'expo-router';
import MapView, { Marker } from 'react-native-maps';
import { MapPin, Compass, X, Plus, Minus, Navigation } from 'lucide-react-native';
import { COLORS } from '../../src/constants/theme';
import { Card, Badge } from '../../src/components/common';
import { supabase } from '../../src/lib/supabase';

export default function MapScreen() {
  const mapRef = useRef(null);
  const params = useLocalSearchParams();
  const { placeId, lat, lng } = params;

  const [places, setPlaces] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedPlace, setSelectedPlace] = useState(null);
  const [error, setError] = useState(null);

  const [currentRegion, setCurrentRegion] = useState({
    latitude: 41.0082,
    longitude: 28.9784,
    latitudeDelta: 0.03,
    longitudeDelta: 0.03,
  });

  // Haritayı verilen koordinata odaklama fonksiyonu
  const animateToCoordinates = (latitude, longitude, delta = 0.01) => {
    if (!latitude || !longitude) return;
    const targetLat = Number(latitude);
    const targetLng = Number(longitude);

    const newRegion = {
      latitude: targetLat,
      longitude: targetLng,
      latitudeDelta: delta,
      longitudeDelta: delta,
    };

    setCurrentRegion(newRegion);
    if (mapRef.current) {
      mapRef.current.animateToRegion(newRegion, 600);
    }
  };

  // Supabase'den mekanları yükle
  useEffect(() => {
    async function fetchPlaces() {
      try {
        setLoading(true);
        setError(null);

        const { data, error: err } = await supabase
          .from('places')
          .select('*');

        if (err) throw err;
        setPlaces(data || []);
      } catch (err) {
        console.error('Harita mekanları çekilirken hata oluştu:', err);
        setError(err.message || 'Mekanlar yüklenemedi.');
      } finally {
        setLoading(false);
      }
    }

    fetchPlaces();
  }, []);

  // Route parametresi geldikçe veya mekanlar yüklendikçe dinamik odaklanma
  useEffect(() => {
    if (loading || places.length === 0) return;

    if (lat && lng) {
      const numLat = Number(lat);
      const numLng = Number(lng);

      const matchedPlace = places.find(
        (p) =>
          (placeId && String(p.id) === String(placeId)) ||
          (Math.abs(Number(p.latitude) - numLat) < 0.001 &&
            Math.abs(Number(p.longitude) - numLng) < 0.001)
      );

      if (matchedPlace) {
        setSelectedPlace(matchedPlace);
      }

      // Odaklanma animasyonunu biraz gecikmeyle tetikle (map mount garantisi için)
      setTimeout(() => {
        animateToCoordinates(numLat, numLng, 0.01);
      }, 300);
    } else if (!selectedPlace && places.length > 0) {
      setSelectedPlace(places[0]);
      if (places[0].latitude && places[0].longitude) {
        setTimeout(() => {
          animateToCoordinates(places[0].latitude, places[0].longitude, 0.03);
        }, 300);
      }
    }
  }, [lat, lng, placeId, loading, places]);

  // Bir mekana veya iğneye tıklandığında dinamik odaklanma
  const handleSelectPlace = (place) => {
    setSelectedPlace(place);
    if (place.latitude && place.longitude) {
      animateToCoordinates(place.latitude, place.longitude, 0.01);
    }
  };

  // Haritada Yakınlaştır (+) Fonksiyonu
  const handleZoomIn = () => {
    if (!mapRef.current || !currentRegion) return;
    const newRegion = {
      ...currentRegion,
      latitudeDelta: Math.max(currentRegion.latitudeDelta / 2, 0.002),
      longitudeDelta: Math.max(currentRegion.longitudeDelta / 2, 0.002),
    };
    setCurrentRegion(newRegion);
    mapRef.current.animateToRegion(newRegion, 300);
  };

  // Haritada Uzaklaştır (-) Fonksiyonu
  const handleZoomOut = () => {
    if (!mapRef.current || !currentRegion) return;
    const newRegion = {
      ...currentRegion,
      latitudeDelta: Math.min(currentRegion.latitudeDelta * 2, 40),
      longitudeDelta: Math.min(currentRegion.longitudeDelta * 2, 40),
    };
    setCurrentRegion(newRegion);
    mapRef.current.animateToRegion(newRegion, 300);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Üst Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Compass size={22} color={COLORS.primaryDark} />
          <Text style={styles.headerTitle}>Keşif Haritası</Text>
        </View>
        <Badge label={`${places.length} Mekan`} variant="primary" />
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.loadingText}>Mekanlar haritada yükleniyor...</Text>
        </View>
      ) : error ? (
        <View style={styles.loadingContainer}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      ) : (
        <View style={styles.mapContainer}>
          <MapView
            ref={mapRef}
            style={styles.map}
            initialRegion={currentRegion}
            onRegionChangeComplete={(region) => setCurrentRegion(region)}
            showsUserLocation
            showsMyLocationButton
          >
            {places.map((place) => {
              if (!place.latitude || !place.longitude) return null;
              const isSelected = selectedPlace?.id === place.id;

              return (
                <Marker
                  key={place.id}
                  coordinate={{
                    latitude: Number(place.latitude),
                    longitude: Number(place.longitude),
                  }}
                  title={place.name}
                  description={place.description}
                  onPress={() => handleSelectPlace(place)}
                  pinColor={isSelected ? COLORS.primary : COLORS.secondary}
                />
              );
            })}
          </MapView>

          {/* Sağ Alt Köşe Zoom Controls (+ ve - Butonları) */}
          <View
            style={[
              styles.zoomControlsContainer,
              { bottom: selectedPlace ? 180 : 32 },
            ]}
          >
            <TouchableOpacity
              style={styles.zoomButton}
              onPress={handleZoomIn}
              activeOpacity={0.7}
            >
              <Plus size={20} color={COLORS.textDark} />
            </TouchableOpacity>
            <View style={styles.zoomDivider} />
            <TouchableOpacity
              style={styles.zoomButton}
              onPress={handleZoomOut}
              activeOpacity={0.7}
            >
              <Minus size={20} color={COLORS.textDark} />
            </TouchableOpacity>
          </View>

          {/* Seçili Mekan Kartı Overlay */}
          {selectedPlace && (
            <View style={styles.overlayContainer}>
              <Card variant="default" style={styles.selectedCard}>
                <View style={{ flexDirection: 'row', gap: 12 }}>
                  <Image
                    source={{
                      uri:
                        selectedPlace.image_url ||
                        'https://images.unsplash.com/photo-1488646953014-85cb44e25828?q=80&w=800&auto=format&fit=crop',
                    }}
                    style={{ width: 80, height: 80, borderRadius: 12 }}
                    resizeMode="cover"
                  />
                  <View style={{ flex: 1 }}>
                    <View style={styles.cardHeader}>
                      <View style={{ flex: 1 }}>
                        <Badge
                          label={selectedPlace.category || 'Mekan'}
                          variant="primary"
                          style={{ alignSelf: 'flex-start', marginBottom: 4 }}
                        />
                        <Text style={styles.cardTitle} numberOfLines={1}>
                          {selectedPlace.name}
                        </Text>
                      </View>
                      <TouchableOpacity
                        onPress={() => setSelectedPlace(null)}
                        style={styles.closeBtn}
                      >
                        <X size={16} color={COLORS.textDark} />
                      </TouchableOpacity>
                    </View>

                    <View style={styles.locationRow}>
                      <MapPin size={12} color={COLORS.primary} />
                      <Text style={styles.cityText}>{selectedPlace.city || 'İstanbul'}</Text>
                    </View>
                  </View>
                </View>

                {selectedPlace.description ? (
                  <Text numberOfLines={2} style={[styles.descText, { marginTop: 8 }]}>
                    {selectedPlace.description}
                  </Text>
                ) : null}

                <View style={styles.coordsRow}>
                  <Text style={styles.coordsText}>
                    📍 {Number(selectedPlace.latitude)?.toFixed(4)}, {Number(selectedPlace.longitude)?.toFixed(4)}
                  </Text>
                </View>
              </Card>
            </View>
          )}
        </View>
      )}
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
    backgroundColor: COLORS.neutral,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    zIndex: 10,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.primaryDark,
  },
  loadingContainer: {
    flex: 1,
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
    fontSize: 14,
    color: COLORS.danger || '#E53935',
  },
  mapContainer: {
    flex: 1,
    position: 'relative',
  },
  map: {
    width: '100%',
    height: '100%',
  },
  zoomControlsContainer: {
    position: 'absolute',
    right: 16,
    backgroundColor: COLORS.cardBg,
    borderRadius: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.18,
    shadowRadius: 8,
    elevation: 6,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: 'hidden',
    zIndex: 20,
  },
  zoomButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.cardBg,
  },
  zoomDivider: {
    height: 1,
    backgroundColor: COLORS.border,
    width: '100%',
  },
  overlayContainer: {
    position: 'absolute',
    bottom: 24,
    left: 16,
    right: 16,
  },
  selectedCard: {
    padding: 16,
    borderRadius: 16,
    backgroundColor: COLORS.cardBg,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 5,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.textDark,
  },
  closeBtn: {
    padding: 4,
    backgroundColor: COLORS.neutral,
    borderRadius: 12,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 4,
    marginBottom: 6,
  },
  cityText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textMuted,
  },
  descText: {
    fontSize: 12,
    color: COLORS.textDark,
    lineHeight: 16,
    marginBottom: 8,
  },
  coordsRow: {
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: 8,
    marginTop: 4,
  },
  coordsText: {
    fontSize: 11,
    color: COLORS.textMuted,
  },
});
