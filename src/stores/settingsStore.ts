import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

const SETTINGS_STORAGE_KEY = '@katalog_settings_v1';

export interface CurrencyOption {
  code: string;
  symbol: string;
  label: string;
}

export const PRESET_CURRENCIES: CurrencyOption[] = [
  { code: 'IDR', symbol: 'Rp', label: 'Rupiah Indonesia (Rp)' },
  { code: 'USD', symbol: '$', label: 'US Dollar ($)' },
  { code: 'MYR', symbol: 'RM', label: 'Ringgit Malaysia (RM)' },
  { code: 'SGD', symbol: 'S$', label: 'Dollar Singapura (S$)' },
  { code: 'EUR', symbol: '€', label: 'Euro (€)' },
  { code: 'JPY', symbol: '¥', label: 'Japanese Yen (¥)' },
];

interface SettingsState {
  currencyCode: string;
  currencySymbol: string;
  isLoading: boolean;
  loadSettings: () => Promise<void>;
  setCurrency: (code: string, symbol: string) => Promise<void>;
}

export const useSettingsStore = create<SettingsState>((set, get) => ({
  currencyCode: 'IDR',
  currencySymbol: 'Rp',
  isLoading: true,

  loadSettings: async () => {
    try {
      const stored = await AsyncStorage.getItem(SETTINGS_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        set({
          currencyCode: parsed.currencyCode || 'IDR',
          currencySymbol: parsed.currencySymbol || 'Rp',
          isLoading: false,
        });
      } else {
        set({ isLoading: false });
      }
    } catch {
      set({ isLoading: false });
    }
  },

  setCurrency: async (code: string, symbol: string) => {
    set({ currencyCode: code, currencySymbol: symbol });
    try {
      await AsyncStorage.setItem(
        SETTINGS_STORAGE_KEY,
        JSON.stringify({ currencyCode: code, currencySymbol: symbol })
      );
    } catch (e) {
      console.error('Failed to save settings:', e);
    }
  },
}));
