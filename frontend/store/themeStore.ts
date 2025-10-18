/**
 * Theme Store - Manages app theme (light/dark mode)
 * Uses Zustand for state management
 */

import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { lightTheme, darkTheme, Theme } from '../constants/theme';

interface ThemeState {
  isDark: boolean;
  theme: Theme;
  toggleTheme: () => void;
  loadTheme: () => Promise<void>;
}

const THEME_STORAGE_KEY = '@dailysync_theme';

export const useThemeStore = create<ThemeState>((set) => ({
  isDark: false,
  theme: lightTheme,
  
  toggleTheme: async () => {
    set((state) => {
      const newIsDark = !state.isDark;
      AsyncStorage.setItem(THEME_STORAGE_KEY, JSON.stringify(newIsDark));
      return {
        isDark: newIsDark,
        theme: newIsDark ? darkTheme : lightTheme,
      };
    });
  },
  
  loadTheme: async () => {
    try {
      const stored = await AsyncStorage.getItem(THEME_STORAGE_KEY);
      if (stored !== null) {
        const isDark = JSON.parse(stored);
        set({
          isDark,
          theme: isDark ? darkTheme : lightTheme,
        });
      }
    } catch (error) {
      console.error('Error loading theme:', error);
    }
  },
}));
