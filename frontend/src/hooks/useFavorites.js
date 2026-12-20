import { useState, useCallback, useEffect } from 'react';

const STORAGE_KEY = 'ethiosign_favorites';

export function getSignKey(sign) {
  return sign?._id || sign?.id || sign?.gloss || '';
}

function readStoredFavorites() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function useFavorites() {
  const [favoriteKeys, setFavoriteKeys] = useState(readStoredFavorites);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(favoriteKeys));
    } catch {
      // ignore storage quota errors
    }
  }, [favoriteKeys]);

  const isFavorite = useCallback(
    (sign) => favoriteKeys.includes(getSignKey(sign)),
    [favoriteKeys]
  );

  const toggleFavorite = useCallback((sign) => {
    const key = getSignKey(sign);
    if (!key) return;
    setFavoriteKeys((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  }, []);

  return {
    favoriteKeys,
    favoritesCount: favoriteKeys.length,
    isFavorite,
    toggleFavorite,
  };
}
