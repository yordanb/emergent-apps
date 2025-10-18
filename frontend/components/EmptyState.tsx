/**
 * EmptyState - Component for showing empty state
 */

import React from 'react';
import { View, StyleSheet } from 'react-native';
import { ThemedText } from './ThemedText';
import { Ionicons } from '@expo/vector-icons';
import { useThemeStore } from '../store/themeStore';

interface EmptyStateProps {
  icon?: keyof typeof Ionicons.glyphMap;
  title: string;
  message: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({ 
  icon = 'document-text-outline',
  title,
  message
}) => {
  const { theme } = useThemeStore();
  
  return (
    <View style={styles.container}>
      <Ionicons name={icon} size={64} color={theme.textSecondary} />
      <ThemedText variant="heading" style={styles.title}>
        {title}
      </ThemedText>
      <ThemedText variant="secondary" style={styles.message}>
        {message}
      </ThemedText>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  title: {
    marginTop: 16,
    marginBottom: 8,
    textAlign: 'center',
  },
  message: {
    textAlign: 'center',
    lineHeight: 22,
  },
});
