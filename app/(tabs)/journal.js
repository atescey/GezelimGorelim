import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  TextInput,
  Switch,
  Alert,
  Modal,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import MapView, { Marker } from 'react-native-maps';
import DateTimePicker from '@react-native-community/datetimepicker';
import {
  ArrowLeft,
  User,
  Lock,
  Globe,
  MapPin,
  Sun,
  CloudSun,
  Cloud,
  CloudRain,
  Plus,
  ImagePlus,
  X,
  Calendar,
  Smile,
  Info,
  Heart,
  Meh,
  Star,
  Frown,
  Search,
} from 'lucide-react-native';
import { COLORS } from '../../src/constants/theme';
import { Card, Input, Button } from '../../src/components/common';

const INITIAL_JOURNALS = [
  {
    id: '1',
    date: '2023-10-15',
    location: 'Şirince, İzmir',
    title: 'Şirince\'de Şarap Tadımı',
    content: 'Tarihi sokaklarda yürümek ve şarap mahzenlerini gezmek harikaydı. Bugün neler yaşadın sorusunun cevabı kesinlikle keyif ve huzur dolu anlarla dolu. Manzara eşliğinde içilen şarapların tadı damağımda kaldı.',
    isPrivate: true,
    weather: 'sun',
    mood: 'smile',
    images: [
      'https://images.unsplash.com/photo-1601581875309-fafbf2d3ed3a?w=800&q=80',
    ],
  },
  {
    id: '2',
    date: '2023-05-10',
    location: 'Efes Antik Kenti',
    title: 'Tarihte Yolculuk',
    content: "Celsus Kütüphanesi'nin ihtişamı karşısında büyülenmemek elde değil. Antik sokaklarda yürürken geçmişin izlerini hissetmek çok özel bir deneyimdi. Rehberimizin anlattığı hikayelerle taşların dile geldiğini hissettim.",
    isPrivate: false,
    weather: 'cloud-sun',
    mood: 'star',
    images: [],
  },
];

const WEATHER_OPTIONS = [
  { id: 'sun', label: 'Güneşli', icon: Sun },
  { id: 'cloud-sun', label: 'Parçalı Bulutlu', icon: CloudSun },
  { id: 'cloud', label: 'Bulutlu', icon: Cloud },
  { id: 'rain', label: 'Yağmurlu', icon: CloudRain },
];

const MOOD_OPTIONS = [
  { id: 'smile', label: 'Mutlu', icon: Smile },
  { id: 'heart', label: 'Huzurlu', icon: Heart },
  { id: 'star', label: 'Heyecanlı', icon: Star },
  { id: 'meh', label: 'Yorgun', icon: Meh },
  { id: 'frown', label: 'Hüzünlü', icon: Frown },
];

export default function JournalScreen() {
  const router = useRouter();
  
  const [journals, setJournals] = useState(INITIAL_JOURNALS);
  const [activeFilter, setActiveFilter] = useState('all');
  
  const [isAddingMode, setIsAddingMode] = useState(false);
  const [selectedJournal, setSelectedJournal] = useState(null); 

  const [searchQuery, setSearchQuery] = useState('');
  const [filterStartDate, setFilterStartDate] = useState(null);
  const [filterEndDate, setFilterEndDate] = useState(null);
  const [activeDatePicker, setActiveDatePicker] = useState(null); 

  const [title, setTitle] = useState("");
  const [location, setLocation] = useState("");
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [dateObj, setDateObj] = useState(new Date()); 
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [notes, setNotes] = useState("");
  const [isPrivate, setIsPrivate] = useState(true);
  const [images, setImages] = useState([]);
  const [selectedWeather, setSelectedWeather] = useState('sun');
  const [selectedMood, setSelectedMood] = useState('smile');

  const [isMapModalVisible, setIsMapModalVisible] = useState(false);
  const [mapRegion, setMapRegion] = useState({
    latitude: 39.92077,
    longitude: 32.85411,
    latitudeDelta: 5.0,
    longitudeDelta: 5.0,
  });
  const [markerCoordinate, setMarkerCoordinate] = useState(null);

  const handleBackPress = () => {
    if (selectedJournal) {
      setSelectedJournal(null); 
    } else if (isAddingMode) {
      setIsAddingMode(false); 
    } else {
      router.back(); 
    }
  };

  const pickImage = async () => {
    if (images.length >= 10) {
      Alert.alert('Sınır Aşıldı', 'En fazla 10 fotoğraf ekleyebilirsiniz.');
      return;
    }
    
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.8,
    });

    if (!result.canceled) {
      setImages([...images, result.assets[0].uri]);
    }
  };

  const removeImage = (indexToRemove) => {
    setImages(images.filter((_, index) => index !== indexToRemove));
  };

  const onChangeDate = (event, selectedDate) => {
    if (Platform.OS === 'android') {
      setShowDatePicker(false);
    }
    if (selectedDate) {
      setDateObj(selectedDate);
      setDate(selectedDate.toISOString().split('T')[0]);
    }
  };

  const onChangeFilterDate = (event, selectedDate) => {
    if (Platform.OS === 'android') {
      const currentPicker = activeDatePicker;
      setActiveDatePicker(null);
      if (selectedDate) {
        if (currentPicker === 'start') setFilterStartDate(selectedDate);
        if (currentPicker === 'end') setFilterEndDate(selectedDate);
      }
    } else {
      if (selectedDate) {
        if (activeDatePicker === 'start') setFilterStartDate(selectedDate);
        if (activeDatePicker === 'end') setFilterEndDate(selectedDate);
      }
    }
  };

  const handleSaveJournal = () => {
    if (!title.trim() || !location.trim()) {
      Alert.alert('Eksik Bilgi', 'Lütfen başlık ve konum alanlarını doldurun.');
      return;
    }

    const newJournal = {
      id: Date.now().toString(),
      date,
      location,
      title,
      content: notes,
      isPrivate,
      weather: selectedWeather,
      mood: selectedMood,
      images,
    };

    setJournals([newJournal, ...journals]);
    setTitle("");
    setLocation("");
    setDateObj(new Date());
    setDate(new Date().toISOString().split('T')[0]);
    setNotes("");
    setImages([]);
    setSelectedWeather('sun');
    setSelectedMood('smile');
    setMarkerCoordinate(null);
    setIsAddingMode(false);
  };

  const handleConfirmLocation = () => {
    if (markerCoordinate) {
      setLocation(`Seçilen Konum (${markerCoordinate.latitude.toFixed(2)}, ${markerCoordinate.longitude.toFixed(2)})`);
    }
    setIsMapModalVisible(false);
  };

  const getLocalYMD = (d) => {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  };

  const filteredJournals = journals.filter(item => {
    if (activeFilter === 'private' && !item.isPrivate) return false;
    if (activeFilter === 'public' && item.isPrivate) return false;

    if (searchQuery.trim() !== '') {
      const query = searchQuery.toLowerCase();
      const matchesTitle = item.title.toLowerCase().includes(query);
      const matchesLocation = item.location.toLowerCase().includes(query);
      const matchesContent = item.content.toLowerCase().includes(query);
      if (!matchesTitle && !matchesLocation && !matchesContent) return false;
    }

    if (filterStartDate) {
      if (item.date < getLocalYMD(filterStartDate)) return false;
    }
    if (filterEndDate) {
      if (item.date > getLocalYMD(filterEndDate)) return false;
    }

    return true; 
  });

  const renderListView = () => (
    <>
      <View style={styles.searchContainer}>
        <Input 
          icon={Search}
          placeholder="Günlüklerde ara..."
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      <View style={styles.dateFilterContainer}>
        <TouchableOpacity onPress={() => setActiveDatePicker('start')} style={styles.dateFilterBtn} activeOpacity={0.7}>
          <Calendar size={16} color={COLORS.primaryDark} />
          <Text style={styles.dateFilterText}>
            {filterStartDate ? filterStartDate.toLocaleDateString('tr-TR') : 'Başlangıç Tarihi'}
          </Text>
        </TouchableOpacity>
        
        <Text style={{ color: COLORS.textMuted }}>-</Text>
        
        <TouchableOpacity onPress={() => setActiveDatePicker('end')} style={styles.dateFilterBtn} activeOpacity={0.7}>
          <Calendar size={16} color={COLORS.primaryDark} />
          <Text style={styles.dateFilterText}>
            {filterEndDate ? filterEndDate.toLocaleDateString('tr-TR') : 'Bitiş Tarihi'}
          </Text>
        </TouchableOpacity>

        {(filterStartDate || filterEndDate) && (
          <TouchableOpacity 
            onPress={() => { setFilterStartDate(null); setFilterEndDate(null); }}
            style={styles.clearDateBtn}
          >
            <X size={18} color={COLORS.textDark} />
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.filterRow}>
        <TouchableOpacity
          style={[styles.filterPill, activeFilter === 'all' ? styles.filterPillActive : styles.filterPillInactive]}
          onPress={() => setActiveFilter('all')}
          activeOpacity={0.8}
        >
          <Text style={[styles.filterText, activeFilter === 'all' && styles.filterTextActive]}>Tümü</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.filterPill, activeFilter === 'private' ? styles.filterPillActive : styles.filterPillInactive]}
          onPress={() => setActiveFilter('private')}
          activeOpacity={0.8}
        >
          <Lock size={14} color={activeFilter === 'private' ? COLORS.primaryDark : COLORS.textMuted} />
          <Text style={[styles.filterText, activeFilter === 'private' && styles.filterTextActive]}>Gizli</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.filterPill, activeFilter === 'public' ? styles.filterPillActive : styles.filterPillInactive]}
          onPress={() => setActiveFilter('public')}
          activeOpacity={0.8}
        >
          <Globe size={14} color={activeFilter === 'public' ? COLORS.primaryDark : COLORS.textMuted} />
          <Text style={[styles.filterText, activeFilter === 'public' && styles.filterTextActive]}>Herkese Açık</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {filteredJournals.length === 0 ? (
          <View style={styles.emptyStateContainer}>
            <Search size={40} color={COLORS.border} />
            <Text style={styles.emptyStateText}>Sonuç bulunamadı.</Text>
          </View>
        ) : (
          <View style={styles.timelineContainer}>
            <View style={styles.timelineLine} />

            {filteredJournals.map((item, index) => {
              const WeatherIcon = WEATHER_OPTIONS.find(w => w.id === item.weather)?.icon || Sun;
              
              return (
                <View key={item.id} style={styles.timelineRow}>
                  <View style={styles.timelineDotContainer}>
                    <View style={index === 0 ? styles.activeDot : styles.inactiveDot}>
                      {index === 0 && <View style={styles.activeDotInner} />}
                    </View>
                  </View>

                  <View style={styles.cardContainer}>
                    <Card 
                      variant="default" 
                      style={styles.journalCard}
                      onPress={() => setSelectedJournal(item)} 
                      activeOpacity={0.9}
                    >
                      <View style={styles.cardHeaderTop}>
                        <Text style={styles.dateText}>{item.date}</Text>
                        <View style={styles.locationPill}>
                          <MapPin size={12} color={COLORS.textDark} />
                          <Text style={styles.locationText}>{item.location}</Text>
                        </View>
                      </View>

                      <View style={styles.titleRow}>
                        <Text style={styles.titleText}>{item.title}</Text>
                        <View style={styles.iconGroup}>
                          <WeatherIcon size={18} color={COLORS.textMuted} />
                          {item.isPrivate ? (
                            <Lock size={18} color={COLORS.textMuted} />
                          ) : (
                            <Globe size={18} color={COLORS.textMuted} />
                          )}
                        </View>
                      </View>

                      <Text style={styles.contentText} numberOfLines={3}>{item.content}</Text>

                      {item.images && item.images.length > 0 && (
                        <View style={styles.imageRow}>
                          {item.images.map((img, idx) => (
                            <Image key={idx} source={{ uri: img }} style={styles.journalImagePreview} />
                          ))}
                        </View>
                      )}
                    </Card>
                  </View>
                </View>
              );
            })}
          </View>
        )}
        <View style={{ height: 120 }} />
      </ScrollView>

      <TouchableOpacity 
        style={styles.fab} 
        activeOpacity={0.9}
        onPress={() => setIsAddingMode(true)}
      >
        <Plus size={26} color="#FFFFFF" />
      </TouchableOpacity>
    </>
  );

  const renderAddEntryView = () => (
    <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false} contentContainerStyle={styles.addEntryContent}>
      
      <Card variant="default" style={styles.addCard}>
        <View style={styles.addCardHeaderRow}>
          <Text style={styles.sectionLabel}>Fotoğraf Ekle</Text>
          <Text style={styles.photoCountText}>{images.length} / 10</Text>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.photoGridRow}>
          <TouchableOpacity style={styles.addPhotoBox} activeOpacity={0.7} onPress={pickImage}>
            <ImagePlus size={24} color={COLORS.textMuted} style={{ marginBottom: 4 }} />
            <Text style={styles.addPhotoText}>Ekle</Text>
          </TouchableOpacity>
          {images.map((imgUri, idx) => (
            <View key={idx} style={styles.photoPreviewBox}>
              <Image source={{ uri: imgUri }} style={styles.previewImage} />
              <TouchableOpacity style={styles.removePhotoBtn} onPress={() => removeImage(idx)}>
                <X size={14} color="#D64545" />
              </TouchableOpacity>
            </View>
          ))}
        </ScrollView>
      </Card>

      <Card variant="default" style={styles.addCard}>
        <View style={styles.inputGroup}>
          <Text style={styles.inputLabel}>Başlık</Text>
          <Input value={title} onChangeText={setTitle} placeholder="Örn: Şirince'de Şarap Tadımı" />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.inputLabel}>Konum</Text>
          <View style={styles.locationInputRow}>
            <View style={{ flex: 1 }}>
              <Input icon={MapPin} value={location} onChangeText={setLocation} placeholder="Örn: İzmir, Şirince" />
            </View>
            <TouchableOpacity style={styles.mapBtn} onPress={() => setIsMapModalVisible(true)}>
              <MapPin size={20} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.inputLabel}>Tarih</Text>
          <TouchableOpacity onPress={() => setShowDatePicker(true)} activeOpacity={0.7}>
            <View pointerEvents="none">
              <Input 
                icon={Calendar} 
                value={date} 
                placeholder="YYYY-MM-DD" 
                editable={false}
              />
            </View>
          </TouchableOpacity>
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.inputLabel}>Günlük Notları</Text>
          <View style={styles.textAreaContainer}>
            <TextInput
              style={styles.textArea}
              placeholder="Bugün neler yaşadın?..."
              placeholderTextColor={COLORS.textMuted}
              multiline
              numberOfLines={4}
              value={notes}
              onChangeText={setNotes}
            />
          </View>
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.inputLabel}>Hava Durumu</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.moodPillsRow}>
            {WEATHER_OPTIONS.map((item) => {
              const IconComp = item.icon;
              const isActive = selectedWeather === item.id;
              return (
                <TouchableOpacity 
                  key={item.id}
                  style={[styles.moodPill, isActive && styles.moodPillActive]}
                  onPress={() => setSelectedWeather(item.id)}
                >
                  <IconComp size={16} color={isActive ? COLORS.primaryDark : COLORS.textMuted} />
                  <Text style={isActive ? styles.moodPillTextActive : styles.moodPillText}>{item.label}</Text>
                </TouchableOpacity>
              )
            })}
          </ScrollView>
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.inputLabel}>Ruh Hali</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.moodPillsRow}>
            {MOOD_OPTIONS.map((item) => {
              const IconComp = item.icon;
              const isActive = selectedMood === item.id;
              return (
                <TouchableOpacity 
                  key={item.id}
                  style={[styles.moodPill, isActive && styles.moodPillActive]}
                  onPress={() => setSelectedMood(item.id)}
                >
                  <IconComp size={16} color={isActive ? COLORS.primaryDark : COLORS.textMuted} />
                  <Text style={isActive ? styles.moodPillTextActive : styles.moodPillText}>{item.label}</Text>
                </TouchableOpacity>
              )
            })}
          </ScrollView>
        </View>
      </Card>

      <Card variant="default" style={styles.addCard}>
        <View style={styles.privacyRow}>
          <View>
            <Text style={styles.sectionLabel}>Gizlilik</Text>
            <Text style={styles.privacySubText}>Sadece Ben / Herkese Açık</Text>
          </View>
          <Switch
            trackColor={{ false: COLORS.border, true: COLORS.primaryDark }}
            thumbColor="#FFFFFF"
            ios_backgroundColor={COLORS.border}
            onValueChange={() => setIsPrivate(!isPrivate)}
            value={isPrivate}
          />
        </View>
        {!isPrivate && (
          <View style={styles.infoBox}>
            <Info size={18} color={COLORS.textMuted} style={{ marginTop: 2 }} />
            <Text style={styles.infoText}>Bu günlük, Günlük Keşfet sayfasında paylaşılacak.</Text>
          </View>
        )}
        <Button 
          variant="primary"
          label="Kaydet"
          onPress={handleSaveJournal}
          style={{ marginTop: 16 }}
        />
      </Card>
      
      <View style={{ height: 100 }} />
    </ScrollView>
  );

  const renderDetailView = () => {
    const item = selectedJournal;
    const WeatherIcon = WEATHER_OPTIONS.find(w => w.id === item.weather)?.icon || Sun;
    const MoodIcon = MOOD_OPTIONS.find(m => m.id === item.mood)?.icon || Smile;

    return (
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {item.images && item.images.length > 0 && (
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false} 
            contentContainerStyle={styles.detailImageScrollContainer}
          >
            {item.images.map((img, idx) => (
              <Image key={idx} source={{ uri: img }} style={styles.detailImage} />
            ))}
          </ScrollView>
        )}

        <View style={styles.detailContent}>
          <Card variant="default" style={styles.detailCard}>
            <View style={styles.detailHeader}>
              <Text style={styles.detailTitle}>{item.title}</Text>
              <View style={styles.locationPill}>
                <MapPin size={12} color={COLORS.textDark} />
                <Text style={styles.locationText}>{item.location}</Text>
              </View>
            </View>

            <View style={styles.detailMetaRow}>
              <Text style={styles.detailDate}>{item.date}</Text>
              <View style={styles.detailIcons}>
                <WeatherIcon size={18} color={COLORS.textMuted} />
                <MoodIcon size={18} color={COLORS.textMuted} />
                {item.isPrivate ? (
                  <Lock size={18} color={COLORS.textMuted} />
                ) : (
                  <Globe size={18} color={COLORS.textMuted} />
                )}
              </View>
            </View>

            <View style={styles.divider} />

            <Text style={styles.detailText}>{item.content}</Text>
          </Card>
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>
    );
  };

  const getHeaderTitle = () => {
    if (selectedJournal) return "Günlük Detayı";
    if (isAddingMode) return "Yeni Günlük Ekle";
    return "Seyahat Günlüğüm";
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={handleBackPress} activeOpacity={0.7}>
          <ArrowLeft size={24} color={COLORS.primaryDark} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{getHeaderTitle()}</Text>
        <TouchableOpacity style={styles.profileBtn} activeOpacity={0.7}>
          <User size={20} color={COLORS.primaryDark} />
        </TouchableOpacity>
      </View>

      <View style={styles.mainContainer}>
        {selectedJournal 
          ? renderDetailView() 
          : isAddingMode 
          ? renderAddEntryView() 
          : renderListView()}
      </View>

      {(showDatePicker || activeDatePicker) && (
        Platform.OS === 'ios' ? (
          <Modal transparent={true} animationType="slide">
            <View style={styles.datePickerOverlay}>
              <View style={styles.datePickerContent}>
                <View style={styles.datePickerHeader}>
                  <TouchableOpacity onPress={() => {
                    setShowDatePicker(false);
                    setActiveDatePicker(null);
                  }}>
                    <Text style={styles.datePickerDoneText}>Tamam</Text>
                  </TouchableOpacity>
                </View>
                <DateTimePicker
                  value={
                    showDatePicker 
                      ? dateObj 
                      : (activeDatePicker === 'start' ? (filterStartDate || new Date()) : (filterEndDate || new Date()))
                  }
                  mode="date"
                  display="spinner"
                  onChange={showDatePicker ? onChangeDate : onChangeFilterDate}
                />
              </View>
            </View>
          </Modal>
        ) : (
          <DateTimePicker
            value={
              showDatePicker 
                ? dateObj 
                : (activeDatePicker === 'start' ? (filterStartDate || new Date()) : (filterEndDate || new Date()))
            }
            mode="date"
            display="default"
            onChange={showDatePicker ? onChangeDate : onChangeFilterDate}
          />
        )
      )}

      <Modal visible={isMapModalVisible} animationType="slide" transparent={false}>
        <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.neutral }}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setIsMapModalVisible(false)} style={styles.modalCloseBtn}>
              <X size={24} color={COLORS.textDark} />
            </TouchableOpacity>
            <Text style={styles.modalTitle}>Haritadan Konum Seç</Text>
            <View style={{ width: 40 }} />
          </View>
          <MapView 
            style={{ flex: 1 }}
            initialRegion={mapRegion}
            onPress={(e) => setMarkerCoordinate(e.nativeEvent.coordinate)}
          >
            {markerCoordinate && <Marker coordinate={markerCoordinate} />}
          </MapView>
          <View style={styles.modalFooter}>
            <Button 
              variant="primary" 
              label={markerCoordinate ? "Bu Konumu Seç" : "Lütfen Haritaya Dokunun"} 
              onPress={handleConfirmLocation}
              disabled={!markerCoordinate}
              style={{ width: '100%' }}
            />
          </View>
        </SafeAreaView>
      </Modal>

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
    paddingHorizontal: 20,
    paddingVertical: 14,
    backgroundColor: COLORS.neutral,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.primaryDark,
  },
  profileBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mainContainer: {
    flex: 1,
    backgroundColor: COLORS.neutral,
  },
  
  searchContainer: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 4,
  },
  dateFilterContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 10,
    gap: 8,
  },
  dateFilterBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.cardBg,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
    gap: 8,
  },
  dateFilterText: {
    fontSize: 13,
    color: COLORS.textDark,
  },
  clearDateBtn: {
    padding: 8,
    backgroundColor: COLORS.primaryLight,
    borderRadius: 12,
  },
  emptyStateContainer: {
    paddingTop: 60,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyStateText: {
    marginTop: 12,
    fontSize: 15,
    color: COLORS.textMuted,
    fontWeight: '600',
  },
  filterRow: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingVertical: 10,
    gap: 12,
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
  timelineContainer: {
    position: 'relative',
    paddingTop: 10,
  },
  timelineLine: {
    position: 'absolute',
    left: 35,
    top: 0,
    bottom: 0,
    width: 2,
    backgroundColor: COLORS.border,
  },
  timelineRow: {
    flexDirection: 'row',
    marginBottom: 24,
    paddingRight: 20,
  },
  timelineDotContainer: {
    width: 72,
    alignItems: 'center',
    paddingTop: 24, 
  },
  activeDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: COLORS.cardBg,
    borderWidth: 2,
    borderColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activeDotInner: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.primary,
  },
  inactiveDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: COLORS.border,
  },
  cardContainer: {
    flex: 1,
  },
  journalCard: {
    padding: 16,
  },
  cardHeaderTop: {
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  dateText: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.primaryDark,
    marginBottom: 8,
  },
  locationPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.secondary,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
    alignSelf: 'flex-start',
  },
  locationText: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textDark,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  titleText: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.textDark,
  },
  iconGroup: {
    flexDirection: 'row',
    gap: 8,
  },
  contentText: {
    fontSize: 14,
    color: COLORS.textMuted,
    lineHeight: 22,
  },
  imageRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 14,
  },
  journalImagePreview: {
    flex: 1,
    height: 100,
    borderRadius: 12,
  },
  fab: {
    position: 'absolute',
    bottom: 90, 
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

  addEntryContent: {
    paddingHorizontal: 20,
    paddingTop: 16,
    gap: 16,
  },
  addCard: {
    padding: 16,
  },
  addCardHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionLabel: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textDark,
  },
  photoCountText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.primaryDark,
  },
  photoGridRow: {
    flexDirection: 'row',
    gap: 10,
  },
  addPhotoBox: {
    width: 80,
    height: 80,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.neutral,
  },
  addPhotoText: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textMuted,
  },
  photoPreviewBox: {
    width: 80,
    height: 80,
    borderRadius: 12,
    overflow: 'hidden',
    position: 'relative',
  },
  previewImage: {
    width: '100%',
    height: '100%',
    backgroundColor: COLORS.secondary,
  },
  removePhotoBtn: {
    position: 'absolute',
    top: 4,
    right: 4,
    backgroundColor: 'rgba(255,255,255,0.85)',
    borderRadius: 10,
    padding: 2,
  },
  inputGroup: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textDark,
    marginBottom: 8,
  },
  locationInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  mapBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: COLORS.primaryDark,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textAreaContainer: {
    backgroundColor: COLORS.cardBg,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 14,
    paddingVertical: 12,
    minHeight: 100,
  },
  textArea: {
    flex: 1,
    fontSize: 14,
    color: COLORS.textDark,
    textAlignVertical: 'top',
  },
  moodPillsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  moodPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: COLORS.neutral,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 6,
  },
  moodPillActive: {
    backgroundColor: COLORS.primaryLight,
    borderColor: COLORS.primary,
  },
  moodPillText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textMuted,
  },
  moodPillTextActive: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.primaryDark,
  },
  privacyRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  privacySubText: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  infoBox: {
    flexDirection: 'row',
    backgroundColor: COLORS.secondary,
    padding: 12,
    borderRadius: 12,
    marginTop: 14,
    gap: 8,
    alignItems: 'flex-start',
  },
  infoText: {
    flex: 1,
    fontSize: 12,
    color: COLORS.textDark,
    lineHeight: 18,
  },

  datePickerOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  datePickerContent: {
    backgroundColor: COLORS.cardBg,
    paddingBottom: 20,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  datePickerHeader: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  datePickerDoneText: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.primaryDark,
  },

  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: COLORS.neutral,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  modalCloseBtn: {
    padding: 8,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.textDark,
  },
  modalFooter: {
    padding: 20,
    backgroundColor: COLORS.cardBg,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },

  detailImageScrollContainer: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 8,
    gap: 12,
  },
  detailImage: {
    width: 280,
    height: 200,
    borderRadius: 16,
    backgroundColor: COLORS.secondary,
  },
  detailContent: {
    paddingHorizontal: 20,
    paddingTop: 8,
  },
  detailCard: {
    padding: 20,
  },
  detailHeader: {
    alignItems: 'flex-start',
  },
  detailTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.textDark,
    marginBottom: 10,
  },
  detailMetaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 16,
  },
  detailDate: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.primaryDark,
  },
  detailIcons: {
    flexDirection: 'row',
    gap: 10,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: 16,
  },
  detailText: {
    fontSize: 15,
    color: COLORS.textDark,
    lineHeight: 24,
  },
});