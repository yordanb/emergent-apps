/**
 * Sync Service - Manages synchronization between local storage and cloud backend
 * Handles offline-first sync logic
 */

import NetInfo from '@react-native-community/netinfo';
import { storageService } from './storage.service';
import { apiService } from './api.service';

class SyncService {
  private isSyncing = false;
  
  /**
   * Check if device is online
   */
  async isOnline(): Promise<boolean> {
    try {
      const state = await NetInfo.fetch();
      return state.isConnected === true && state.isInternetReachable === true;
    } catch (error) {
      console.error('Error checking network status:', error);
      return false;
    }
  }
  
  /**
   * Sync local activities to cloud
   */
  async syncToCloud(): Promise<void> {
    if (this.isSyncing) {
      console.log('Sync already in progress, skipping...');
      return;
    }
    
    try {
      this.isSyncing = true;
      
      // Check if online
      const online = await this.isOnline();
      if (!online) {
        console.log('Device is offline, sync skipped');
        return;
      }
      
      // Get unsynced activities
      const unsyncedActivities = await storageService.getUnsyncedActivities();
      
      if (unsyncedActivities.length === 0) {
        console.log('No activities to sync');
        return;
      }
      
      console.log(`Syncing ${unsyncedActivities.length} activities to cloud...`);
      
      // Sync to backend
      const result = await apiService.syncActivities(unsyncedActivities);
      
      console.log(`Sync result: ${result.message}`);
      
      // Mark synced activities as synced in local storage
      if (result.synced > 0) {
        const syncedIds = unsyncedActivities.slice(0, result.synced).map(a => a.id);
        await storageService.markAsSynced(syncedIds);
      }
    } catch (error) {
      console.error('Error syncing to cloud:', error);
      throw error;
    } finally {
      this.isSyncing = false;
    }
  }
  
  /**
   * Pull latest data from cloud
   */
  async pullFromCloud(): Promise<void> {
    try {
      // Check if online
      const online = await this.isOnline();
      if (!online) {
        console.log('Device is offline, pull skipped');
        return;
      }
      
      console.log('Pulling activities from cloud...');
      
      // Fetch from backend
      const cloudActivities = await apiService.getActivities();
      
      // Merge with local activities
      await storageService.mergeActivities(cloudActivities);
      
      console.log(`Pulled ${cloudActivities.length} activities from cloud`);
    } catch (error) {
      console.error('Error pulling from cloud:', error);
      throw error;
    }
  }
  
  /**
   * Full sync: push local changes, then pull cloud updates
   */
  async fullSync(): Promise<void> {
    try {
      await this.syncToCloud();
      await this.pullFromCloud();
      console.log('Full sync completed');
    } catch (error) {
      console.error('Error during full sync:', error);
      throw error;
    }
  }
  
  /**
   * Start auto-sync with interval
   */
  startAutoSync(intervalMinutes: number = 30): NodeJS.Timeout {
    console.log(`Starting auto-sync with ${intervalMinutes} minute interval`);
    return setInterval(() => {
      this.syncToCloud().catch(error => {
        console.error('Auto-sync error:', error);
      });
    }, intervalMinutes * 60 * 1000);
  }
}

export const syncService = new SyncService();
