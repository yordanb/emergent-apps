/**
 * Settings Page - App configuration and preferences
 * Features: Theme toggle, sync settings, app info
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Switch,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ThemedView } from '../components/ThemedView';
import { ThemedText } from '../components/ThemedText';
import { useThemeStore } from '../store/themeStore';
import { useActivityStore } from '../store/activityStore';
import { storageService } from '../services/storage.service';
import { syncService } from '../services/sync.service';
import NetInfo from '@react-native-community/netinfo';

export default function SettingsPage() {
  const { theme, isDark, toggleTheme } = useThemeStore();
  const { activities, syncActivities } = useActivityStore();
  const [isOnline, setIsOnline] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [autoSync, setAutoSync] = useState(true);
  
  useEffect(() => {
    // Monitor network status
    const unsubscribe = NetInfo.addEventListener(state => {
      setIsOnline(state.isConnected === true);
    });
    
    // Load settings
    loadSettings();
    
    return () => unsubscribe();
  }, []);
  
  const loadSettings = async () => {
    const settings = await storageService.getSettings();
    setAutoSync(settings.autoSync);
  };
  
  const handleAutoSyncToggle = async (value: boolean) => {
    setAutoSync(value);
    const settings = await storageService.getSettings();
    await storageService.saveSettings({ ...settings, autoSync: value });
  };
  
  const handleManualSync = async () => {
    if (!isOnline) {
      Alert.alert('Offline', 'Please connect to the internet to sync');
      return;
    }
    
    setSyncing(true);
    try {
      await syncActivities();
      Alert.alert('Success', 'Activities synced successfully');
    } catch (error) {
      console.error('Sync error:', error);
      Alert.alert('Error', 'Failed to sync activities');
    } finally {
      setSyncing(false);
    }
  };
  
  const handleClearLocalData = () => {
    Alert.alert(
      'Clear Local Data',
      'This will delete all locally stored activities. Are you sure?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear',
          style: 'destructive',
          onPress: async () => {
            try {
              await storageService.clearAllActivities();
              Alert.alert('Success', 'Local data cleared');
            } catch (error) {
              Alert.alert('Error', 'Failed to clear local data');
            }
          },
        },
      ]
    );
  };
  
  const unsyncedCount = activities.filter(a => !a.isSynced).length;
  
  return (
    <ThemedView style={styles.container}>
      <ScrollView style={styles.scrollView}>
        {/* Appearance Section */}
        <View style={styles.section}>
          <ThemedText variant="heading" style={styles.sectionTitle}>
            Appearance
          </ThemedText>
          
          <View style={[styles.settingRow, { borderBottomColor: theme.border }]}>
            <View style={styles.settingInfo}>
              <Ionicons 
                name={isDark ? 'moon' : 'sunny'} 
                size={24} 
                color={theme.primary} 
                style={styles.settingIcon}
              />
              <View>
                <ThemedText>Dark Mode</ThemedText>
                <ThemedText variant="caption">
                  {isDark ? 'Enabled' : 'Disabled'}
                </ThemedText>
              </View>
            </View>
            <Switch
              value={isDark}
              onValueChange={toggleTheme}
              trackColor={{ false: theme.border, true: theme.primary }}
            />
          </View>
        </View>
        
        {/* Sync Section */}
        <View style={styles.section}>
          <ThemedText variant="heading" style={styles.sectionTitle}>
            Synchronization
          </ThemedText>
          
          <View style={[styles.settingRow, { borderBottomColor: theme.border }]}>
            <View style={styles.settingInfo}>
              <Ionicons 
                name="cloud-upload-outline" 
                size={24} 
                color={theme.primary} 
                style={styles.settingIcon}
              />
              <View>
                <ThemedText>Auto Sync</ThemedText>
                <ThemedText variant="caption">
                  Automatically sync when online
                </ThemedText>
              </View>
            </View>
            <Switch
              value={autoSync}
              onValueChange={handleAutoSyncToggle}
              trackColor={{ false: theme.border, true: theme.primary }}
            />
          </View>
          
          <TouchableOpacity
            style={[styles.settingRow, { borderBottomColor: theme.border }]}
            onPress={handleManualSync}
            disabled={!isOnline || syncing}
          >
            <View style={styles.settingInfo}>
              <Ionicons 
                name="sync-outline" 
                size={24} 
                color={theme.primary} 
                style={styles.settingIcon}
              />
              <View style={styles.flex}>
                <ThemedText>Sync Now</ThemedText>
                <ThemedText variant="caption">
                  {syncing
                    ? 'Syncing...'
                    : unsyncedCount > 0
                    ? `${unsyncedCount} unsynced ${unsyncedCount === 1 ? 'activity' : 'activities'}`
                    : 'All synced'}
                </ThemedText>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={20} color={theme.textSecondary} />
          </TouchableOpacity>
          
          <View style={[styles.settingRow, { borderBottomColor: theme.border }]}>
            <View style={styles.settingInfo}>
              <Ionicons 
                name={isOnline ? 'cloud-done' : 'cloud-offline'} 
                size={24} 
                color={isOnline ? theme.success : theme.warning} 
                style={styles.settingIcon}
              />
              <View>
                <ThemedText>Network Status</ThemedText>
                <ThemedText variant="caption">
                  {isOnline ? 'Connected' : 'Offline'}
                </ThemedText>
              </View>
            </View>
          </View>
        </View>
        
        {/* Data Section */}
        <View style={styles.section}>
          <ThemedText variant="heading" style={styles.sectionTitle}>
            Data Management
          </ThemedText>
          
          <View style={[styles.settingRow, { borderBottomColor: theme.border }]}>
            <View style={styles.settingInfo}>
              <Ionicons 
                name="document-text-outline" 
                size={24} 
                color={theme.primary} 
                style={styles.settingIcon}
              />
              <View>
                <ThemedText>Total Activities</ThemedText>
                <ThemedText variant="caption">
                  {activities.length} {activities.length === 1 ? 'activity' : 'activities'}
                </ThemedText>
              </View>
            </View>
          </View>
          
          <TouchableOpacity
            style={[styles.settingRow, styles.dangerRow]}
            onPress={handleClearLocalData}
          >
            <View style={styles.settingInfo}>
              <Ionicons 
                name="trash-outline" 
                size={24} 
                color={theme.error} 
                style={styles.settingIcon}
              />
              <View>
                <ThemedText style={{ color: theme.error }}>
                  Clear Local Data
                </ThemedText>
                <ThemedText variant="caption">
                  Remove all locally stored activities
                </ThemedText>
              </View>
            </View>
          </TouchableOpacity>
        </View>
        
        {/* About Section */}
        <View style={styles.section}>
          <ThemedText variant="heading" style={styles.sectionTitle}>
            About
          </ThemedText>
          
          <View style={[styles.settingRow, { borderBottomColor: theme.border }]}>
            <View style={styles.settingInfo}>
              <Ionicons 
                name="information-circle-outline" 
                size={24} 
                color={theme.primary} 
                style={styles.settingIcon}
              />
              <View>
                <ThemedText>DailySync Journal</ThemedText>
                <ThemedText variant="caption">Version 1.0.0</ThemedText>
              </View>
            </View>
          </View>
          
          <View style={[styles.settingRow]}>
            <View style={styles.settingInfo}>
              <Ionicons 
                name="bulb-outline" 
                size={24} 
                color={theme.primary} 
                style={styles.settingIcon}
              />
              <View style={styles.flex}>
                <ThemedText>Offline-First Architecture</ThemedText>
                <ThemedText variant="caption">
                  Your data is stored locally and synced to the cloud when online
                </ThemedText>
              </View>
            </View>
          </View>
        </View>
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  section: {
    marginTop: 24,
    marginBottom: 16,
  },
  sectionTitle: {
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
  },
  settingInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  settingIcon: {
    marginRight: 16,
  },
  flex: {
    flex: 1,
  },
  dangerRow: {
    borderBottomWidth: 0,
  },
});
