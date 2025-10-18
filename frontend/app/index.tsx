/**
 * HomePage - Main screen displaying list of all activities
 * Features: Pull-to-refresh, empty state, navigation
 */

import React, { useEffect, useState } from 'react';
import {
  View,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { ThemedView } from '../components/ThemedView';
import { ThemedText } from '../components/ThemedText';
import { ActivityCard } from '../components/ActivityCard';
import { EmptyState } from '../components/EmptyState';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { useThemeStore } from '../store/themeStore';
import { useActivityStore } from '../store/activityStore';
import NetInfo from '@react-native-community/netinfo';

export default function HomePage() {
  const router = useRouter();
  const { theme } = useThemeStore();
  const { activities, loading, loadActivities, refreshFromCloud } = useActivityStore();
  const [refreshing, setRefreshing] = useState(false);
  const [isOnline, setIsOnline] = useState(true);
  
  useEffect(() => {
    // Monitor network status
    const unsubscribe = NetInfo.addEventListener(state => {
      setIsOnline(state.isConnected === true);
    });
    
    return () => unsubscribe();
  }, []);
  
  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      if (isOnline) {
        await refreshFromCloud();
      } else {
        await loadActivities();
      }
    } catch (error) {
      console.error('Error refreshing:', error);
    }
    setRefreshing(false);
  };
  
  const handleActivityPress = (activityId: string) => {
    router.push(`/detail/${activityId}`);
  };
  
  const handleAddActivity = () => {
    router.push('/add-activity');
  };
  
  const handleSettings = () => {
    router.push('/settings');
  };
  
  if (loading && activities.length === 0) {
    return (
      <ThemedView style={styles.container}>
        <LoadingSpinner message="Loading activities..." />
      </ThemedView>
    );
  }
  
  return (
    <ThemedView style={styles.container}>
      {/* Header */}
      <View style={[styles.header, { borderBottomColor: theme.border }]}>
        <ThemedText variant="title">My Activities</ThemedText>
        <View style={styles.headerButtons}>
          {/* Network Status Indicator */}
          <View style={styles.networkStatus}>
            <Ionicons 
              name={isOnline ? 'cloud-done' : 'cloud-offline'} 
              size={20} 
              color={isOnline ? theme.success : theme.warning} 
            />
          </View>
          
          {/* Settings Button */}
          <TouchableOpacity 
            onPress={handleSettings}
            style={styles.iconButton}
          >
            <Ionicons name="settings-outline" size={24} color={theme.text} />
          </TouchableOpacity>
        </View>
      </View>
      
      {/* Activity List */}
      {activities.length === 0 ? (
        <EmptyState
          icon="journal-outline"
          title="No Activities Yet"
          message="Start tracking your daily activities by tapping the + button below"
        />
      ) : (
        <FlatList
          data={activities}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <ActivityCard
              activity={item}
              onPress={() => handleActivityPress(item.id)}
            />
          )}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              tintColor={theme.primary}
            />
          }
          contentContainerStyle={styles.listContent}
        />
      )}
      
      {/* Floating Add Button */}
      <TouchableOpacity
        style={[styles.fab, { backgroundColor: theme.primary }]}
        onPress={handleAddActivity}
        activeOpacity={0.8}
      >
        <Ionicons name="add" size={32} color="#fff" />
      </TouchableOpacity>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  headerButtons: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  networkStatus: {
    marginRight: 16,
  },
  iconButton: {
    padding: 4,
  },
  listContent: {
    paddingVertical: 8,
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 20,
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 8,
  },
});
