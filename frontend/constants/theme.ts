/**
 * Theme constants for DailySync Journal
 * Provides color schemes for light and dark modes
 */

export const lightTheme = {
  background: '#FFFFFF',
  surface: '#F5F5F5',
  card: '#FFFFFF',
  text: '#000000',
  textSecondary: '#666666',
  primary: '#007AFF',
  primaryDark: '#0056B3',
  success: '#34C759',
  error: '#FF3B30',
  warning: '#FF9500',
  border: '#E0E0E0',
  shadow: '#000000',
  placeholder: '#C7C7CC',
};

export const darkTheme = {
  background: '#000000',
  surface: '#1C1C1E',
  card: '#2C2C2E',
  text: '#FFFFFF',
  textSecondary: '#ABABAB',
  primary: '#0A84FF',
  primaryDark: '#0A7AEE',
  success: '#32D74B',
  error: '#FF453A',
  warning: '#FF9F0A',
  border: '#38383A',
  shadow: '#000000',
  placeholder: '#636366',
};

export type Theme = typeof lightTheme;
