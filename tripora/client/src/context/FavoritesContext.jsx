import React, { createContext, useContext, useState, useEffect } from 'react';
import { favoriteService } from '../services/api';
import { useAuth } from './AuthContext';

const FavoritesContext = createContext();

export const FavoritesProvider = ({ children }) => {
  const { user } = useAuth();
  const [favoriteIds, setFavoriteIds] = useState(new Set());
  const [favoritesList, setFavoritesList] = useState({ hotels: [], places: [] });
  const [loading, setLoading] = useState(false);

  const fetchFavorites = async () => {
    if (!user) {
      setFavoriteIds(new Set());
      setFavoritesList({ hotels: [], places: [] });
      return;
    }

    try {
      setLoading(true);
      const res = await favoriteService.getFavorites();
      const ids = new Set();
      if (res.data.data?.hotels) {
        res.data.data.hotels.forEach((h) => ids.add(h._id));
      }
      if (res.data.data?.places) {
        res.data.data.places.forEach((p) => ids.add(p._id));
      }
      setFavoriteIds(ids);
      setFavoritesList({
        hotels: res.data.data?.hotels || [],
        places: res.data.data?.places || [],
      });
    } catch (err) {
      console.error('[FavoritesContext] Fetch error:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFavorites();
  }, [user]);

  const isFavorited = (itemId) => {
    return favoriteIds.has(itemId);
  };

  const toggleFavorite = async (itemType, itemId, itemData = null) => {
    if (!user) {
      return { success: false, requireAuth: true, message: 'Please sign in to save your favorite spots.' };
    }

    // Optimistic toggle
    const currentlyFavorited = favoriteIds.has(itemId);
    const nextIds = new Set(favoriteIds);
    if (currentlyFavorited) {
      nextIds.delete(itemId);
    } else {
      nextIds.add(itemId);
    }
    setFavoriteIds(nextIds);

    try {
      const res = await favoriteService.toggleFavorite(itemType, itemId);
      await fetchFavorites(); // Refresh synchronized data
      return { success: true, isFavorited: res.data.isFavorited, message: res.data.message };
    } catch (err) {
      // Rollback on error
      setFavoriteIds(favoriteIds);
      return { success: false, message: err.message };
    }
  };

  return (
    <FavoritesContext.Provider
      value={{
        favoritesList,
        favoriteCount: favoriteIds.size,
        isFavorited,
        toggleFavorite,
        refreshFavorites: fetchFavorites,
        loading,
      }}
    >
      {children}
    </FavoritesContext.Provider>
  );
};

export const useFavorites = () => useContext(FavoritesContext);