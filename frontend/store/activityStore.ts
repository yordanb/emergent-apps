/**
 * Activity Store - Manages activities with offline-first approach
 * Uses Zustand for state management
 */

import { create } from 'zustand';
import { Activity } from '../types/activity.types';
import { storageService } from '../services/storage.service';
import { apiService } from '../services/api.service';
import { syncService } from '../services/sync.service';

interface ActivityState {
  activities: Activity[];
  loading: boolean;
  error: string | null;
  
  // Actions
  loadActivities: () => Promise<void>;
  addActivity: (activity: Omit<Activity, 'id' | 'isSynced'>) => Promise<void>;
  updateActivity: (id: string, updates: Partial<Activity>) => Promise<void>;
  deleteActivity: (id: string) => Promise<void>;
  syncActivities: () => Promise<void>;
  refreshFromCloud: () => Promise<void>;
}

export const useActivityStore = create<ActivityState>((set, get) => ({
  activities: [],
  loading: false,
  error: null,
  
  /**
   * Load activities from local storage
   */
  loadActivities: async () => {
    try {
      set({ loading: true, error: null });
      const activities = await storageService.getActivities();
      set({ activities: activities.sort((a, b) => 
        new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
      ), loading: false });
    } catch (error) {
      console.error('Error loading activities:', error);
      set({ error: 'Failed to load activities', loading: false });
    }
  },
  
  /**
   * Add a new activity (offline-first)
   */
  addActivity: async (activityData) => {
    try {
      const newActivity: Activity = {
        ...activityData,
        id: `activity_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        isSynced: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      
      // Save to local storage first
      await storageService.saveActivity(newActivity);
      
      // Update state
      set((state) => ({
        activities: [newActivity, ...state.activities],
      }));
      
      // Try to sync to cloud if online
      syncService.syncToCloud();
    } catch (error) {
      console.error('Error adding activity:', error);
      set({ error: 'Failed to add activity' });
    }
  },
  
  /**
   * Update an existing activity
   */
  updateActivity: async (id, updates) => {
    try {
      const activities = get().activities;
      const activityIndex = activities.findIndex(a => a.id === id);
      
      if (activityIndex === -1) {
        throw new Error('Activity not found');
      }
      
      const updatedActivity = {
        ...activities[activityIndex],
        ...updates,
        isSynced: false,
        updatedAt: new Date().toISOString(),
      };
      
      // Update in local storage
      await storageService.updateActivity(id, updatedActivity);
      
      // Update state
      const newActivities = [...activities];
      newActivities[activityIndex] = updatedActivity;
      set({ activities: newActivities });
      
      // Try to sync to cloud if online
      syncService.syncToCloud();
    } catch (error) {
      console.error('Error updating activity:', error);
      set({ error: 'Failed to update activity' });
    }
  },
  
  /**
   * Delete an activity
   */
  deleteActivity: async (id) => {
    try {
      // Delete from local storage
      await storageService.deleteActivity(id);
      
      // Try to delete from cloud if online
      try {
        await apiService.deleteActivity(id);
      } catch (error) {
        console.log('Cloud delete failed (offline?), local delete successful');
      }
      
      // Update state
      set((state) => ({
        activities: state.activities.filter(a => a.id !== id),
      }));
    } catch (error) {
      console.error('Error deleting activity:', error);
      set({ error: 'Failed to delete activity' });
    }
  },
  
  /**
   * Sync all unsynced activities to cloud
   */
  syncActivities: async () => {
    try {
      set({ loading: true, error: null });
      await syncService.syncToCloud();
      await get().loadActivities();
      set({ loading: false });
    } catch (error) {
      console.error('Error syncing activities:', error);
      set({ error: 'Failed to sync activities', loading: false });
    }
  },
  
  /**
   * Refresh activities from cloud (pull latest data)
   */
  refreshFromCloud: async () => {
    try {
      set({ loading: true, error: null });
      const cloudActivities = await apiService.getActivities();
      
      // Merge with local activities
      await storageService.mergeActivities(cloudActivities);
      await get().loadActivities();
      set({ loading: false });
    } catch (error) {
      console.error('Error refreshing from cloud:', error);
      // If cloud refresh fails, still show local data
      await get().loadActivities();
      set({ error: 'Failed to sync with cloud', loading: false });
    }
  },
}));
