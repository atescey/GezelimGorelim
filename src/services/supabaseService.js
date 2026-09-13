import { supabase } from '../lib/supabase';

// 1. İlleri (Cities/Provinces) Getir
export const fetchProvinces = async () => {
  const { data, error } = await supabase.from('provinces').select('*').order('name');
  if (error) throw error;
  return data;
};

// 2. Belirli Bir İle Ait Mekanları Getir
export const fetchPlacesByProvince = async (provinceId) => {
  const { data, error } = await supabase
    .from('places')
    .select('*')
    .eq('province_id', provinceId);
  if (error) throw error;
  return data;
};

// 3. Kullanıcının Favorilerini Getir
export const fetchUserFavorites = async (userId) => {
  const { data, error } = await supabase
    .from('favorites')
    .select('place_id, places(*)')
    .eq('user_id', userId);
  if (error) throw error;
  return data;
};

// 4. Favori Ekle / Kaldır (Toggle)
export const toggleFavorite = async (userId, placeId, isFavorite) => {
  if (isFavorite) {
    // Favorilerden sil
    const { error } = await supabase
      .from('favorites')
      .delete()
      .match({ user_id: userId, place_id: placeId });
    if (error) throw error;
    return false;
  } else {
    // Favorilere ekle
    const { error } = await supabase
      .from('favorites')
      .insert({ user_id: userId, place_id: placeId });
    if (error) throw error;
    return true;
  }
};

// 5. Keşfet Gönderilerini (Posts) Getir
export const fetchExplorePosts = async () => {
  const { data, error } = await supabase
    .from('posts')
    .select('*, users(full_name, avatar_url), places(name)')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data;
};
