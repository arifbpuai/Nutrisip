import AsyncStorage from '@react-native-async-storage/async-storage';
import { calculateNutriGrade } from './nutritionCalculator';

const USER_PROFILE_KEY = '@nutrisip_user_profile';
const SCAN_HISTORY_KEY = '@nutrisip_scan_history';

// Contoh data awal sampel minuman (dari database Excel per 100 ml)
const INITIAL_BEVERAGE_HISTORY = [
  {
    id: 'sample-1',
    productName: 'Teh Melati Kemasan Botol (Rendah Gula)',
    timestamp: new Date(Date.now() - 3600000 * 2).toISOString(),
    imageUri: null,
    servingSize: 100,
    sugar: 0.3,
    sodium: 17.0,
    fat: 0.2,
  },
  {
    id: 'sample-2',
    productName: 'Susu Kedelai UHT Murni',
    timestamp: new Date(Date.now() - 86400000).toISOString(),
    imageUri: null,
    servingSize: 100,
    sugar: 3.0,
    sodium: 3.0,
    fat: 0.7,
  },
  {
    id: 'sample-3',
    productName: 'Kopi Susu Gula Aren Kaleng',
    timestamp: new Date(Date.now() - 86400000 * 2).toISOString(),
    imageUri: null,
    servingSize: 100,
    sugar: 8.0,
    sodium: 100.0,
    fat: 2.0,
  }
].map(item => {
  const result = calculateNutriGrade({
    sugar: item.sugar,
    sodium: item.sodium,
    fat: item.fat,
    servingSize: 100,
  });

  return {
    ...item,
    sugar: result.sugar,
    sodium: result.sodium,
    fat: result.fat,
    sugarLevel: result.sugarLevel,
    sodiumLevel: result.sodiumLevel,
    fatLevel: result.fatLevel,
    overallGrade: result.overallGrade,
    overallColor: result.colorInfo.hex,
    score: result.score,
    statusText: result.summary,
  };
});

export const storageService = {
  // --- Profile Methods ---
  async getUserProfile() {
    try {
      const data = await AsyncStorage.getItem(USER_PROFILE_KEY);
      return data ? JSON.parse(data) : null;
    } catch (e) {
      console.error('Error fetching user profile:', e);
      return null;
    }
  },

  async saveUserProfile(profile) {
    try {
      await AsyncStorage.setItem(USER_PROFILE_KEY, JSON.stringify(profile));
      return true;
    } catch (e) {
      console.error('Error saving user profile:', e);
      return false;
    }
  },

  async clearUserProfile() {
    try {
      await AsyncStorage.removeItem(USER_PROFILE_KEY);
      return true;
    } catch (e) {
      console.error('Error clearing profile:', e);
      return false;
    }
  },

  // --- Scan History Methods ---
  async getScanHistory() {
    try {
      const data = await AsyncStorage.getItem(SCAN_HISTORY_KEY);
      if (!data) {
        // Inisialisasi awal dengan sampel minuman dari database Excel
        await AsyncStorage.setItem(SCAN_HISTORY_KEY, JSON.stringify(INITIAL_BEVERAGE_HISTORY));
        return INITIAL_BEVERAGE_HISTORY;
      }

      const history = JSON.parse(data);
      if (!Array.isArray(history)) {
        throw new TypeError('Scan history must be an array.');
      }

      const normalizedHistory = history.map(item => {
        const result = calculateNutriGrade({
          sugar: item.sugar,
          sodium: item.sodium,
          fat: item.fat,
          servingSize: 100,
        });

        return {
          ...item,
          sugar: result.sugar,
          sodium: result.sodium,
          fat: result.fat,
          sugarLevel: result.sugarLevel,
          sodiumLevel: result.sodiumLevel,
          fatLevel: result.fatLevel,
          overallGrade: result.overallGrade,
          overallColor: result.colorInfo.hex,
          score: result.score,
          statusText: result.summary,
        };
      });

      if (JSON.stringify(normalizedHistory) !== JSON.stringify(history)) {
        await AsyncStorage.setItem(SCAN_HISTORY_KEY, JSON.stringify(normalizedHistory));
      }

      return normalizedHistory;
    } catch (e) {
      console.error('Error fetching scan history:', e);
      return [];
    }
  },

  async addScanItem(item) {
    try {
      const current = await this.getScanHistory();
      const updated = [item, ...current];
      await AsyncStorage.setItem(SCAN_HISTORY_KEY, JSON.stringify(updated));
      return updated;
    } catch (e) {
      console.error('Error adding scan item:', e);
      return [];
    }
  },

  async deleteScanItem(id) {
    try {
      const current = await this.getScanHistory();
      const updated = current.filter(item => item.id !== id);
      await AsyncStorage.setItem(SCAN_HISTORY_KEY, JSON.stringify(updated));
      return updated;
    } catch (e) {
      console.error('Error deleting scan item:', e);
      return [];
    }
  },

  async clearScanHistory() {
    try {
      await AsyncStorage.removeItem(SCAN_HISTORY_KEY);
      return [];
    } catch (e) {
      console.error('Error clearing scan history:', e);
      return [];
    }
  }
};
