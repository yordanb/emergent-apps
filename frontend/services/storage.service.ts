/**
 * Storage Service - Handles local AsyncStorage operations
 * Provides offline-first data persistence
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { Activity } from '../types/activity.types';

const ACTIVITIES_KEY = '@dailysync_activities';
const SETTINGS_KEY = '@dailysync_settings';

class StorageService {
  /**
   * Get all activities from local storage
   */
  async getActivities(): Promise<Activity[]> {
    try {
      const data = await AsyncStorage.getItem(ACTIVITIES_KEY);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error getting activities from storage:', error);
      return [];
    }
  }
  
  /**
   * Save a single activity to local storage
   */
  async saveActivity(activity: Activity): Promise<void> {
    try {
      const activities = await this.getActivities();
      const existingIndex = activities.findIndex(a => a.id === activity.id);
      
      if (existingIndex >= 0) {
        activities[existingIndex] = activity;
      } else {
        activities.push(activity);
      }
      
      await AsyncStorage.setItem(ACTIVITIES_KEY, JSON.stringify(activities));
    } catch (error) {
      console.error('Error saving activity to storage:', error);
      throw error;
    }
  }
  
  /**
   * Update an activity in local storage
   */
  async updateActivity(id: string, updatedActivity: Activity): Promise<void> {
    try {
      const activities = await this.getActivities();
      const index = activities.findIndex(a => a.id === id);
      
      if (index >= 0) {
        activities[index] = updatedActivity;
        await AsyncStorage.setItem(ACTIVITIES_KEY, JSON.stringify(activities));
      } else {
        throw new Error('Activity not found');
      }
    } catch (error) {
      console.error('Error updating activity in storage:', error);
      throw error;
    }
  }
  
  /**
   * Delete an activity from local storage
   */
  async deleteActivity(id: string): Promise<void> {
    try {
      const activities = await this.getActivities();
      const filtered = activities.filter(a => a.id !== id);
      await AsyncStorage.setItem(ACTIVITIES_KEY, JSON.stringify(filtered));
    } catch (error) {
      console.error('Error deleting activity from storage:', error);
      throw error;
    }
  }
  
  /**
   * Get all unsynced activities
   */
  async getUnsyncedActivities(): Promise<Activity[]> {
    try {
      const activities = await this.getActivities();
      return activities.filter(a => !a.isSynced);
    } catch (error) {
      console.error('Error getting unsynced activities:', error);
      return [];
    }
  }
  
  /**
   * Mark activities as synced
   */
  async markAsSynced(activityIds: string[]): Promise<void> {
    try {
      const activities = await this.getActivities();
      const updated = activities.map(activity => 
        activityIds.includes(activity.id)
          ? { ...activity, isSynced: true }
          : activity
      );
      await AsyncStorage.setItem(ACTIVITIES_KEY, JSON.stringify(updated));
    } catch (error) {
      console.error('Error marking activities as synced:', error);
      throw error;
    }
  }
  
  /**
   * Merge cloud activities with local activities
   * Cloud activities take precedence if timestamps are newer
   */
  async mergeActivities(cloudActivities: Activity[]): Promise<void> {
    try {
      const localActivities = await this.getActivities();
      const mergedMap = new Map<string, Activity>();
      
      // Add all local activities to map
      localActivities.forEach(activity => {
        mergedMap.set(activity.id, activity);
      });
      
      // Merge cloud activities (newer ones override)
      cloudActivities.forEach(cloudActivity => {
        const localActivity = mergedMap.get(cloudActivity.id);
        
        if (!localActivity || 
            new Date(cloudActivity.updatedAt || cloudActivity.timestamp).getTime() >
            new Date(localActivity.updatedAt || localActivity.timestamp).getTime()) {
          mergedMap.set(cloudActivity.id, { ...cloudActivity, isSynced: true });
        }
      });
      
      const merged = Array.from(mergedMap.values());
      await AsyncStorage.setItem(ACTIVITIES_KEY, JSON.stringify(merged));
    } catch (error) {
      console.error('Error merging activities:', error);
      throw error;
    }
  }
  
  /**
   * Clear all activities (use with caution)
   */
  async clearAllActivities(): Promise<void> {
    try {
      await AsyncStorage.removeItem(ACTIVITIES_KEY);
    } catch (error) {
      console.error('Error clearing activities:', error);
      throw error;
    }
  }
  
  /**
   * Get app settings
   */
  async getSettings(): Promise<any> {
    try {
      const data = await AsyncStorage.getItem(SETTINGS_KEY);
      return data ? JSON.parse(data) : { autoSync: true, syncInterval: 30 };
    } catch (error) {
      console.error('Error getting settings:', error);
      return { autoSync: true, syncInterval: 30 };
    }
  }
  
  /**
   * Save app settings
   */
  async saveSettings(settings: any): Promise<void> {
    try {
      await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    } catch (error) {
      console.error('Error saving settings:', error);
      throw error;
    }
  }
}

export const storageService = new StorageService();
