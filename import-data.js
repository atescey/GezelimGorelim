const { createClient } = require('@supabase/supabase-js');
const axios = require('axios');
const WebSocket = require('ws');
require('dotenv').config();

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;
const googleApiKey = process.env.EXPO_PUBLIC_GOOGLE_PLACES_API_KEY;

if (!supabaseUrl || !supabaseKey || !googleApiKey) {
  console.error("Supabase URL, Key veya Google Places API Key eksik! .env dosyanızı kontrol edin.");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: { persistSession: false },
  realtime: { transport: WebSocket },
});

// 20 Büyük Şehir ve Detaylı Bilgileri (Cities Tablosu İçin)
const CITIES_MASTER_DATA = [
  { name: 'İstanbul', card_tag: 'Tarihi & Kültür', card_image_url: 'https://images.unsplash.com/photo-1524231757912-21f4fe3a7200?q=80&w=800&auto=format&fit=crop', tags: ['tarihi', 'kültür', 'boğaz', 'sahil'] },
  { name: 'Ankara', card_tag: 'Tarihi & Kültür', card_image_url: 'https://www.instagram.com/p/DWA_cI-Aj31/media/?size=l', tags: ['tarihi', 'kültür', 'başkent'] },
  { name: 'İzmir', card_tag: 'Plaj & Deniz', card_image_url: 'https://images.unsplash.com/photo-1548574505-5e239809ee19?q=80&w=800&auto=format&fit=crop', tags: ['plaj', 'deniz', 'ege'] },
  { name: 'Antalya', card_tag: 'Plaj & Deniz', card_image_url: 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?q=80&w=800&auto=format&fit=crop', tags: ['plaj', 'deniz', 'akdeniz'] },
  { name: 'Bursa', card_tag: 'Tarihi & Doğa', card_image_url: 'https://images.unsplash.com/photo-1585543805890-6051f7829f98?q=80&w=800&auto=format&fit=crop', tags: ['tarihi', 'doğa', 'uludağ'] },
  { name: 'Nevşehir', card_tag: 'Tarihi & Doğa', card_image_url: 'https://images.unsplash.com/photo-1641128324972-af3212f0f6bd?q=80&w=800&auto=format&fit=crop', tags: ['kapadokya', 'balon', 'tarihi'] },
  { name: 'Trabzon', card_tag: 'Doğa & Yayla', card_image_url: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?q=80&w=800&auto=format&fit=crop', tags: ['doğa', 'yayla', 'karadeniz'] },
  { name: 'Muğla', card_tag: 'Plaj & Deniz', card_image_url: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?q=80&w=800&auto=format&fit=crop', tags: ['fethiye', 'bodrum', 'plaj'] },
  { name: 'Çanakkale', card_tag: 'Tarihi & Kültür', card_image_url: 'https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?q=80&w=800&auto=format&fit=crop', tags: ['tarihi', 'truva', 'şehitlik'] },
  { name: 'Konya', card_tag: 'Tarihi & Kültür', card_image_url: 'https://images.unsplash.com/photo-1541432901042-2d8bd64b4a9b?q=80&w=800&auto=format&fit=crop', tags: ['mevlana', 'tarihi', 'kültür'] },
  { name: 'Gaziantep', card_tag: 'Gastronomi & Lezzet', card_image_url: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?q=80&w=800&auto=format&fit=crop', tags: ['gastronomi', 'lezzet', 'tarihi'] },
  { name: 'Mardin', card_tag: 'Tarihi & Kültür', card_image_url: 'https://images.unsplash.com/photo-1572949645841-094f3a9c4c94?q=80&w=800&auto=format&fit=crop', tags: ['taş evler', 'tarihi', 'kültür'] },
  { name: 'Şanlıurfa', card_tag: 'Tarihi & Kültür', card_image_url: 'https://images.unsplash.com/photo-1552832230-c0197dd311b5?q=80&w=800&auto=format&fit=crop', tags: ['göbeklitepe', 'balıklıgöl', 'tarihi'] },
  { name: 'Denizli', card_tag: 'Doğa & Termal', card_image_url: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?q=80&w=800&auto=format&fit=crop', tags: ['pamukkale', 'traverten', 'doğa'] },
  { name: 'Hatay', card_tag: 'Gastronomi & Kültür', card_image_url: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?q=80&w=800&auto=format&fit=crop', tags: ['gastronomi', 'kültür', 'tarihi'] },
  { name: 'Aydın', card_tag: 'Plaj & Deniz', card_image_url: 'https://images.unsplash.com/photo-1510414842594-a61c69b5ae57?q=80&w=800&auto=format&fit=crop', tags: ['kuşadası', 'didim', 'plaj'] },
  { name: 'Eskişehir', card_tag: 'Tarihi & Kültür', card_image_url: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?q=80&w=800&auto=format&fit=crop', tags: ['tarihi', 'kültür', 'öğrenci'] },
  { name: 'Sakarya', card_tag: 'Doğa & Göl', card_image_url: 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?q=80&w=800&auto=format&fit=crop', tags: ['sapanca', 'göl', 'doğa'] },
  { name: 'Rize', card_tag: 'Doğa & Yayla', card_image_url: 'https://images.unsplash.com/photo-1519331379826-f10be5486c6f?q=80&w=800&auto=format&fit=crop', tags: ['ayder', 'yayla', 'yeşil'] },
  { name: 'Adana', card_tag: 'Gastronomi & Kültür', card_image_url: 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?q=80&w=800&auto=format&fit=crop', tags: ['gastronomi', 'kebap', 'taşköprü'] }
];

function getTurkishCategory(typesArr, name) {
  const typesStr = Array.isArray(typesArr) ? typesArr.join(' ').toLowerCase() : (typesArr || '').toLowerCase();
  const nam = (name || '').toLowerCase();

  if (nam.includes('müze') || nam.includes('museum') || typesStr.includes('museum')) return 'Müze';
  if (nam.includes('cami') || nam.includes('kilise') || nam.includes('manastır') || nam.includes('sarnıç') || nam.includes('türbe') || nam.includes('synagogue') || typesStr.includes('church') || typesStr.includes('worship')) return 'Tarihi İbadethane';
  if (nam.includes('kale') || nam.includes('saray') || nam.includes('kule') || nam.includes('köprü') || nam.includes('han') || nam.includes('kervansaray') || nam.includes('sur') || nam.includes('antik') || nam.includes('ören')) return 'Tarihi Yapı';
  if (nam.includes('park') || nam.includes('bahçe') || nam.includes('göl') || nam.includes('vadisi') || nam.includes('kanyon') || nam.includes('yayla') || nam.includes('şelale') || nam.includes('mağara') || typesStr.includes('park')) return 'Doğa & Park';
  if (nam.includes('plaj') || nam.includes('koy') || nam.includes('sahil') || nam.includes('deniz')) return 'Plaj & Sahil';
  if (nam.includes('çarşı') || nam.includes('pazar') || nam.includes('konak') || nam.includes('sokak')) return 'Kültür & Gezi';
  if (typesStr.includes('art_gallery') || nam.includes('sanat') || nam.includes('galeri')) return 'Sanat Galerisi';
  if (typesStr.includes('aquarium') || nam.includes('akvaryum')) return 'Akvaryum';
  if (typesStr.includes('amusement_park') || nam.includes('lunapark')) return 'Eğlence Parkı';
  if (typesStr.includes('cafe') || typesStr.includes('restaurant') || nam.includes('lokanta') || nam.includes('restoran')) return 'Lezzet Durakları';

  return 'Turistik Mekan';
}

function getFallbackImage(category, name) {
  const cat = (category || '').toLowerCase();
  const nam = (name || '').toLowerCase();

  if (cat.includes('museum') || nam.includes('müze')) {
    return 'https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?q=80&w=800&auto=format&fit=crop';
  } else if (cat.includes('park') || nam.includes('park') || nam.includes('bahçe')) {
    return 'https://images.unsplash.com/photo-1519331379826-f10be5486c6f?q=80&w=800&auto=format&fit=crop';
  } else if (nam.includes('kalesi') || nam.includes('saray') || nam.includes('cami') || nam.includes('antika')) {
    return 'https://images.unsplash.com/photo-1541432901042-2d8bd64b4a9b?q=80&w=800&auto=format&fit=crop';
  } else {
    const defaults = [
      'https://images.unsplash.com/photo-1488646953014-85cb44e25828',
      'https://images.unsplash.com/photo-1503899036084-c55cdd92da26',
      'https://images.unsplash.com/photo-1467269204594-9661b134dd2b',
      'https://images.unsplash.com/photo-1527631746610-bca00a040d60'
    ];
    return `${defaults[Math.floor(Math.random() * defaults.length)]}?q=80&w=800&auto=format&fit=crop`;
  }
}

async function fetchAndSave20Cities() {
  try {
    // 1. CITIES Tablosunu 20 Şehir İle Güncelle
    console.log('20 Büyük Şehir "cities" tablosuna aktarılıyor...');
    await supabase.from('cities').delete().neq('id', 0);

    const citiesPayload = CITIES_MASTER_DATA.map(item => ({
      name: item.name,
      country: 'Türkiye',
      card_image_url: item.card_image_url,
      card_tag: item.card_tag,
      description: `${item.name} şehri, zengin tarihi ve keşfedilmeyi bekleyen doğal güzellikleriyle eşsiz bir durak.`,
      tags: Array.isArray(item.tags) ? item.tags.join(', ') : item.tags
    }));

    const { error: cityErr } = await supabase.from('cities').insert(citiesPayload);
    if (cityErr) {
      console.error('Cities tablosuna ekleme hatası:', cityErr.message);
    } else {
      console.log('BAŞARILI! 20 Şehir "cities" tablosuna eklendi.');
    }

    // 2. PLACES Tablosunu Google Places İle Güncelle
    let allPlaces = [];

    for (const cityObj of CITIES_MASTER_DATA) {
      const cityName = cityObj.name;
      console.log(`${cityName} için Google Places API'den mekanlar çekiliyor...`);

      const queryText = `historic places and tourist attractions in ${cityName}`;
      const url = `https://maps.googleapis.com/maps/api/place/textsearch/json?query=${encodeURIComponent(queryText)}&key=${googleApiKey}&language=tr`;

      try {
        const response = await axios.get(url);

        if (response.data && response.data.results) {
          const results = response.data.results;
          console.log(`${cityName} için ${results.length} mekan bulundu.`);

          for (const place of results) {
            const name = place.name;
            const lat = place.geometry.location.lat;
            const lon = place.geometry.location.lng;
            const address = place.formatted_address || `${cityName} - ${name}`;
            const rating = place.rating ? `Puan: ${place.rating}` : '';

            let imageUrl = '';
            if (place.photos && place.photos.length > 0 && place.photos[0].photo_reference) {
              const photoReference = place.photos[0].photo_reference;
              imageUrl = `https://maps.googleapis.com/maps/api/place/photo?maxwidth=800&photo_reference=${photoReference}&key=${googleApiKey}`;
            } else {
              imageUrl = getFallbackImage(place.types ? place.types[0] : '', name);
            }

            allPlaces.push({
              name: name,
              city: cityName,
              category: getTurkishCategory(place.types, name),
              latitude: lat,
              longitude: lon,
              description: `${address}. ${rating}`,
              image_url: imageUrl
            });
          }
        }
      } catch (err) {
        console.log(`${cityName} verileri çekilirken hata oluştu, atlanıyor...`, err.message);
      }

      await new Promise(resolve => setTimeout(resolve, 200));
    }

    if (allPlaces.length === 0) {
      console.log('Hiç mekan bulunamadı.');
      return;
    }

    console.log(`Toplam ${allPlaces.length} mekan Supabase veritabanına kaydediliyor...`);
    await supabase.from('places').delete().neq('id', 0);

    const { data, error } = await supabase.from('places').insert(allPlaces);

    if (error) {
      console.error('Places kayıt hatası:', error.message);
    } else {
      console.log('BAŞARILI! 20 farklı şehre ait binlerce gerçek mekan ve fotoğrafları yüklendi.');
    }

  } catch (err) {
    console.error('Genel bir hata oluştu:', err.message);
  }
}

fetchAndSave20Cities();