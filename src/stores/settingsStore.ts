import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { CurrencyOption } from '../types';

const SETTINGS_STORAGE_KEY = '@katalog_settings_v1';

export const DEFAULT_CURRENCIES: CurrencyOption[] = [
  { id: 'curr-idr', code: 'IDR', symbol: 'Rp', label: 'Rupiah Indonesia' },
  { id: 'curr-usd', code: 'USD', symbol: '$', label: 'US Dollar' },
  { id: 'curr-myr', code: 'MYR', symbol: 'RM', label: 'Ringgit Malaysia' },
  { id: 'curr-sgd', code: 'SGD', symbol: 'S$', label: 'Dollar Singapura' },
  { id: 'curr-eur', code: 'EUR', symbol: '€', label: 'Euro' },
  { id: 'curr-jpy', code: 'JPY', symbol: '¥', label: 'Japanese Yen' },
];

export { CurrencyOption };

interface SettingsState {
  currencies: CurrencyOption[];
  currencyCode: string;
  currencySymbol: string;
  isLoading: boolean;
  loadSettings: () => Promise<void>;
  setCurrency: (code: string, symbol: string) => Promise<void>;
  selectCurrency: (id: string) => Promise<void>;
  addCurrency: (data: { code: string; symbol: string; label: string }) => Promise<CurrencyOption | null>;
  updateCurrency: (id: string, data: { code: string; symbol: string; label: string }) => Promise<boolean>;
  deleteCurrency: (id: string) => Promise<boolean>;
}

export const useSettingsStore = create<SettingsState>((set, get) => ({
  currencies: DEFAULT_CURRENCIES,
  currencyCode: 'IDR',
  currencySymbol: 'Rp',
  isLoading: true,

  loadSettings: async () => {
    try {
      const stored = await AsyncStorage.getItem(SETTINGS_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        let loadedCurrencies = DEFAULT_CURRENCIES;
        if (Array.isArray(parsed.currencies) && parsed.currencies.length > 0) {
          loadedCurrencies = parsed.currencies;
        }

        const activeCode = parsed.currencyCode || 'IDR';
        const activeSymbol = parsed.currencySymbol || 'Rp';

        set({
          currencies: loadedCurrencies,
          currencyCode: activeCode,
          currencySymbol: activeSymbol,
          isLoading: false,
        });
      } else {
        await AsyncStorage.setItem(
          SETTINGS_STORAGE_KEY,
          JSON.stringify({
            currencyCode: 'IDR',
            currencySymbol: 'Rp',
            currencies: DEFAULT_CURRENCIES,
          })
        );
        set({ isLoading: false });
      }
    } catch {
      set({ isLoading: false });
    }
  },

  setCurrency: async (code: string, symbol: string) => {
    set({ currencyCode: code, currencySymbol: symbol });
    try {
      const { currencies } = get();
      await AsyncStorage.setItem(
        SETTINGS_STORAGE_KEY,
        JSON.stringify({ currencyCode: code, currencySymbol: symbol, currencies })
      );
    } catch (e) {
      console.error('Failed to save settings:', e);
    }
  },

  selectCurrency: async (id: string) => {
    const target = get().currencies.find((c) => c.id === id);
    if (!target) return;
    await get().setCurrency(target.code, target.symbol);
  },

  addCurrency: async (data: { code: string; symbol: string; label: string }) => {
    const code = data.code.trim().toUpperCase() || data.symbol.trim();
    const symbol = data.symbol.trim();
    const label = data.label.trim() || code;

    if (!symbol) return null;

    const newCurrency: CurrencyOption = {
      id: `curr-${Date.now()}`,
      code,
      symbol,
      label,
    };

    const nextCurrencies = [...get().currencies, newCurrency];
    set({ currencies: nextCurrencies });

    try {
      await AsyncStorage.setItem(
        SETTINGS_STORAGE_KEY,
        JSON.stringify({
          currencyCode: get().currencyCode,
          currencySymbol: get().currencySymbol,
          currencies: nextCurrencies,
        })
      );
    } catch (e) {
      console.error('Failed to add currency:', e);
    }

    return newCurrency;
  },

  updateCurrency: async (id: string, data: { code: string; symbol: string; label: string }) => {
    const target = get().currencies.find((c) => c.id === id);
    if (!target) return false;

    const code = data.code.trim().toUpperCase() || data.symbol.trim();
    const symbol = data.symbol.trim();
    const label = data.label.trim() || code;

    if (!symbol) return false;

    const isActive = get().currencyCode === target.code && get().currencySymbol === target.symbol;

    const nextCurrencies = get().currencies.map((c) =>
      c.id === id ? { ...c, code, symbol, label } : c
    );

    const nextCode = isActive ? code : get().currencyCode;
    const nextSymbol = isActive ? symbol : get().currencySymbol;

    set({
      currencies: nextCurrencies,
      currencyCode: nextCode,
      currencySymbol: nextSymbol,
    });

    try {
      await AsyncStorage.setItem(
        SETTINGS_STORAGE_KEY,
        JSON.stringify({
          currencyCode: nextCode,
          currencySymbol: nextSymbol,
          currencies: nextCurrencies,
        })
      );
      return true;
    } catch (e) {
      console.error('Failed to update currency:', e);
      return false;
    }
  },

  deleteCurrency: async (id: string) => {
    const { currencies, currencyCode, currencySymbol } = get();
    if (currencies.length <= 1) {
      return false; // Minimal 1 mata uang harus tersisa
    }

    const target = currencies.find((c) => c.id === id);
    if (!target) return false;

    const nextCurrencies = currencies.filter((c) => c.id !== id);
    let nextCode = currencyCode;
    let nextSymbol = currencySymbol;

    // Jika yang dihapus adalah mata uang aktif, alihkan ke mata uang pertama
    if (currencyCode === target.code && currencySymbol === target.symbol) {
      const fallback = nextCurrencies[0];
      nextCode = fallback.code;
      nextSymbol = fallback.symbol;
    }

    set({
      currencies: nextCurrencies,
      currencyCode: nextCode,
      currencySymbol: nextSymbol,
    });

    try {
      await AsyncStorage.setItem(
        SETTINGS_STORAGE_KEY,
        JSON.stringify({
          currencyCode: nextCode,
          currencySymbol: nextSymbol,
          currencies: nextCurrencies,
        })
      );
      return true;
    } catch (e) {
      console.error('Failed to delete currency:', e);
      return false;
    }
  },
}));

