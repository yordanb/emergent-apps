/**
 * ThemedView - A View component that adapts to the current theme
 */

import React from 'react';
import { View, ViewProps, StyleSheet } from 'react-native';
import { useThemeStore } from '../store/themeStore';

interface ThemedViewProps extends ViewProps {
  variant?: 'default' | 'surface' | 'card';
}

export const ThemedView: React.FC<ThemedViewProps> = ({ 
  style, 
  variant = 'default',
  ...props 
}) => {
  const { theme } = useThemeStore();
  
  const backgroundColor = variant === 'surface' 
    ? theme.surface 
    : variant === 'card'
    ? theme.card
    : theme.background;
  
  return (
    <View 
      style={[
        { backgroundColor },
        style
      ]} 
      {...props} 
    />
  );
};

const styles = StyleSheet.create({});
