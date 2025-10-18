/**
 * API Service - Handles communication with FastAPI backend
 * Manages all HTTP requests to the DailySync API
 */

import { Activity, SyncResponse } from '../types/activity.types';

const API_BASE_URL = process.env.EXPO_PUBLIC_BACKEND_URL || '';
const API_URL = `${API_BASE_URL}/api`;

class ApiService {
  /**
   * Get all activities from the backend
   */
  async getActivities(): Promise<Activity[]> {
    try {
      const response = await fetch(`${API_URL}/activities`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error fetching activities from API:', error);
      throw error;
    }
  }
  
  /**
   * Get a single activity by ID
   */
  async getActivity(id: string): Promise<Activity> {
    try {
      const response = await fetch(`${API_URL}/activities/${id}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error fetching activity from API:', error);
      throw error;
    }
  }
  
  /**
   * Create a new activity
   */
  async createActivity(activity: Activity): Promise<Activity> {
    try {
      const response = await fetch(`${API_URL}/activities`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(activity),
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error creating activity via API:', error);
      throw error;
    }
  }
  
  /**
   * Update an existing activity
   */
  async updateActivity(id: string, updates: Partial<Activity>): Promise<Activity> {
    try {
      const response = await fetch(`${API_URL}/activities/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updates),
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error updating activity via API:', error);
      throw error;
    }
  }
  
  /**
   * Delete an activity
   */
  async deleteActivity(id: string): Promise<void> {
    try {
      const response = await fetch(`${API_URL}/activities/${id}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
    } catch (error) {
      console.error('Error deleting activity via API:', error);
      throw error;
    }
  }
  
  /**
   * Sync multiple activities to the backend
   */
  async syncActivities(activities: Activity[]): Promise<SyncResponse> {
    try {
      const response = await fetch(`${API_URL}/sync`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ activities }),
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error syncing activities via API:', error);
      throw error;
    }
  }
  
  /**
   * Check if the API is reachable
   */
  async healthCheck(): Promise<boolean> {
    try {
      const response = await fetch(`${API_URL}/`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      return response.ok;
    } catch (error) {
      console.error('API health check failed:', error);
      return false;
    }
  }
}

export const apiService = new ApiService();
