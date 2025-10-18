/**
 * ActivityCard - Component to display an activity in a card format
 */

import React from 'react';
import { View, TouchableOpacity, StyleSheet, Image } from 'react-native';
import { ThemedText } from './ThemedText';
import { ThemedView } from './ThemedView';
import { useThemeStore } from '../store/themeStore';
import { Activity } from '../types/activity.types';
import { format } from 'date-fns';
import { Ionicons } from '@expo/vector-icons';

interface ActivityCardProps {
  activity: Activity;
  onPress: () => void;
}

export const ActivityCard: React.FC<ActivityCardProps> = ({ activity, onPress }) => {
  const { theme } = useThemeStore();
  
  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.7}>
      <ThemedView 
        variant="card" 
        style={[
          styles.card,
          { 
            borderColor: theme.border,
            shadowColor: theme.shadow,
          }
        ]}
      >
        {/* Image Preview */}
        {activity.imageBase64 && (
          <Image
            source={{ uri: activity.imageBase64 }}
            style={styles.image}
          />
        )}
        
        {/* Content */}
        <View style={styles.content}>
          <View style={styles.header}>
            <ThemedText variant="heading" style={styles.title} numberOfLines={1}>
              {activity.title}
            </ThemedText>
            {!activity.isSynced && (
              <View style={[styles.syncBadge, { backgroundColor: theme.warning }]}>
                <Ionicons name="cloud-offline" size={12} color="#fff" />
              </View>
            )}
          </View>
          
          <ThemedText variant="secondary" numberOfLines={2} style={styles.description}>
            {activity.description}
          </ThemedText>
          
          <View style={styles.footer}>
            <Ionicons name="time-outline" size={14} color={theme.textSecondary} />
            <ThemedText variant="caption" style={styles.timestamp}>
              {format(new Date(activity.timestamp), 'MMM dd, yyyy • h:mm a')}
            </ThemedText>
          </View>
        </View>
      </ThemedView>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 12,
    marginHorizontal: 16,
    marginVertical: 8,
    overflow: 'hidden',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  image: {
    width: '100%',
    height: 200,
    resizeMode: 'cover',
  },
  content: {
    padding: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  title: {
    flex: 1,
  },
  syncBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginLeft: 8,
  },
  description: {
    marginBottom: 12,
    lineHeight: 20,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  timestamp: {
    marginLeft: 4,
  },
});
