/**
 * Root Layout - Sets up the app navigation and theme provider
 */

import React, { useEffect } from 'react';
import { Stack } from 'expo-router';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { useThemeStore } from '../store/themeStore';
import { useActivityStore } from '../store/activityStore';
import { syncService } from '../services/sync.service';

export default function RootLayout() {
  const { loadTheme, theme } = useThemeStore();
  const { loadActivities, syncActivities } = useActivityStore();
  
  useEffect(() => {
    // Initialize app
    const initializeApp = async () => {
      await loadTheme();
      await loadActivities();
      
      // Try initial sync
      try {
        await syncActivities();
      } catch (error) {
        console.log('Initial sync failed (possibly offline)');
      }
    };
    
    initializeApp();
  }, []);
  
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <Stack
        screenOptions={{
          headerStyle: {
            backgroundColor: theme.surface,
          },
          headerTintColor: theme.text,
          headerTitleStyle: {
            fontWeight: '600',
          },
          contentStyle: {
            backgroundColor: theme.background,
          },
        }}
      >
        <Stack.Screen 
          name="index" 
          options={{ 
            title: 'DailySync Journal',
            headerLargeTitle: true,
          }} 
        />
        <Stack.Screen 
          name="add-activity" 
          options={{ 
            title: 'New Activity',
            presentation: 'modal',
          }} 
        />
        <Stack.Screen 
          name="detail/[id]" 
          options={{ 
            title: 'Activity Details',
          }} 
        />
        <Stack.Screen 
          name="settings" 
          options={{ 
            title: 'Settings',
          }} 
        />
      </Stack>
    </GestureHandlerRootView>
  );
}
