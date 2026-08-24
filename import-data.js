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

const queriesToFetch = [
  { city: 'İstanbul', query: 'historic places and museums in Istanbul' },
  { city: 'Ankara', query: 'historic places and museums in Ankara' }
];

async function fetchAndSaveGooglePlaces() {
  try {
    let allPlaces = [];

    for (const item of queriesToFetch) {
      console.log(`${item.city} için Google Places API'den gerçek mekanlar aranıyor...`);

      // Google Places Text Search (New) veya eski Text Search uç noktası
      const url = `https://maps.googleapis.com/maps/api/place/textsearch/json?query=${encodeURIComponent(item.query)}&key=${googleApiKey}&language=tr`;

      const response = await axios.get(url);

      if (response.data && response.data.results) {
        const results = response.data.results;
        console.log(`${item.city} için ${results.length} gerçek mekan bulundu.`);

        for (const place of results) {
          const name = place.name;
          const lat = place.geometry.location.lat;
          const lon = place.geometry.location.lng;
          const address = place.formatted_address || `${item.city} - ${name}`;
          const rating = place.rating ? `Puan: ${place.rating}` : '';

          // Google'dan gelen fotoğraf referansı varsa doğrudan Google fotoğraf URL'si oluşturuyoruz
          let imageUrl = 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?q=80&w=800&auto=format&fit=crop'; // Yedek

          if (place.photos && place.photos.length > 0) {
            const photoReference = place.photos[0].photo_reference;
            // Google Places Photo API URL'si
            imageUrl = `https://maps.googleapis.com/maps/api/place/photo?maxwidth=800&photo_reference=${photoReference}&key=${googleApiKey}`;
          }

          allPlaces.push({
            name: name,
            city: item.city,
            category: place.types ? place.types[0] : 'Turistik Nokta',
            latitude: lat,
            longitude: lon,
            description: `${address}. ${rating}`,
            image_url: imageUrl
          });
        }
      }
    }

    if (allPlaces.length === 0) {
      console.log('Hiç mekan bulunamadı.');
      return;
    }

    console.log(`Toplam ${allPlaces.length} gerçek mekan ve fotoğrafı Supabase'e kaydediliyor...`);

    // Tablodaki eski verileri temizle
    await supabase.from('places').delete().neq('id', 0);

    const { data, error } = await supabase
      .from('places')
      .insert(allPlaces);

    if (error) {
      console.error('Supabase kayıt hatası:', error.message);
    } else {
      console.log('Başarılı! Google Places API üzerinden çekilen tüm gerçek mekanlar ve fotoğrafları kaydedildi.');
    }

  } catch (err) {
    console.error('Bir hata oluştu:', err.message);
  }
}

fetchAndSaveGooglePlaces();