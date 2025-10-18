/**
 * ThemedText - A Text component that adapts to the current theme
 */

import React from 'react';
import { Text, TextProps, StyleSheet } from 'react-native';
import { useThemeStore } from '../store/themeStore';

interface ThemedTextProps extends TextProps {
  variant?: 'default' | 'secondary' | 'title' | 'heading' | 'caption';
}

export const ThemedText: React.FC<ThemedTextProps> = ({ 
  style, 
  variant = 'default',
  ...props 
}) => {
  const { theme } = useThemeStore();
  
  const getTextStyle = () => {
    switch (variant) {
      case 'title':
        return {
          fontSize: 28,
          fontWeight: '700' as const,
          color: theme.text,
        };
      case 'heading':
        return {
          fontSize: 20,
          fontWeight: '600' as const,
          color: theme.text,
        };
      case 'secondary':
        return {
          fontSize: 14,
          color: theme.textSecondary,
        };
      case 'caption':
        return {
          fontSize: 12,
          color: theme.textSecondary,
        };
      default:
        return {
          fontSize: 16,
          color: theme.text,
        };
    }
  };
  
  return (
    <Text 
      style={[
        getTextStyle(),
        style
      ]} 
      {...props} 
    />
  );
};
