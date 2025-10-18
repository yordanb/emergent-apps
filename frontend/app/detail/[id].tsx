/**
 * DetailPage - View and edit activity details
 * Features: View full activity, edit mode, delete functionality
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  ScrollView,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Image,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { ThemedView } from '../../components/ThemedView';
import { ThemedText } from '../../components/ThemedText';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { useThemeStore } from '../../store/themeStore';
import { useActivityStore } from '../../store/activityStore';
import { format } from 'date-fns';

export default function DetailPage() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const { theme } = useThemeStore();
  const { activities, updateActivity, deleteActivity } = useActivityStore();
  
  const [isEditing, setIsEditing] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [imageBase64, setImageBase64] = useState<string | undefined>();
  const [saving, setSaving] = useState(false);
  
  const activity = activities.find(a => a.id === id);
  
  useEffect(() => {
    if (activity) {
      setTitle(activity.title);
      setDescription(activity.description);
      setImageBase64(activity.imageBase64);
    }
  }, [activity]);
  
  if (!activity) {
    return (
      <ThemedView style={styles.container}>
        <View style={styles.notFound}>
          <Ionicons name="alert-circle-outline" size={64} color={theme.textSecondary} />
          <ThemedText variant="heading" style={styles.notFoundText}>
            Activity not found
          </ThemedText>
          <TouchableOpacity
            style={[styles.button, { backgroundColor: theme.primary }]}
            onPress={() => router.back()}
          >
            <ThemedText style={styles.buttonText}>Go Back</ThemedText>
          </TouchableOpacity>
        </View>
      </ThemedView>
    );
  }
  
  const handleEdit = () => {
    setIsEditing(true);
  };
  
  const handleCancelEdit = () => {
    setIsEditing(false);
    setTitle(activity.title);
    setDescription(activity.description);
    setImageBase64(activity.imageBase64);
  };
  
  const handleSave = async () => {
    if (!title.trim()) {
      Alert.alert('Validation Error', 'Please enter a title');
      return;
    }
    
    if (!description.trim()) {
      Alert.alert('Validation Error', 'Please enter a description');
      return;
    }
    
    setSaving(true);
    try {
      await updateActivity(activity.id, {
        title: title.trim(),
        description: description.trim(),
        imageBase64,
      });
      
      setIsEditing(false);
      Alert.alert('Success', 'Activity updated successfully');
    } catch (error) {
      console.error('Error updating activity:', error);
      Alert.alert('Error', 'Failed to update activity');
    } finally {
      setSaving(false);
    }
  };
  
  const handleDelete = () => {
    Alert.alert(
      'Delete Activity',
      'Are you sure you want to delete this activity?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteActivity(activity.id);
              Alert.alert('Success', 'Activity deleted', [
                { text: 'OK', onPress: () => router.back() }
              ]);
            } catch (error) {
              Alert.alert('Error', 'Failed to delete activity');
            }
          },
        },
      ]
    );
  };
  
  const handlePickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Required', 'Media library permission is required');
      return;
    }
    
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: 'images',
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.7,
        base64: true,
      });
      
      if (!result.canceled && result.assets[0].base64) {
        setImageBase64(`data:image/jpeg;base64,${result.assets[0].base64}`);
      }
    } catch (error) {
      console.error('Error picking image:', error);
      Alert.alert('Error', 'Failed to pick image');
    }
  };
  
  const handleRemoveImage = () => {
    Alert.alert(
      'Remove Image',
      'Are you sure you want to remove this image?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Remove', style: 'destructive', onPress: () => setImageBase64(undefined) },
      ]
    );
  };
  
  return (
    <ThemedView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
        >
          {/* Image Section */}
          {imageBase64 && (
            <View style={styles.imageContainer}>
              <Image source={{ uri: imageBase64 }} style={styles.image} />
              {isEditing && (
                <View style={styles.imageActions}>
                  <TouchableOpacity
                    style={[styles.imageActionButton, { backgroundColor: theme.primary }]}
                    onPress={handlePickImage}
                  >
                    <Ionicons name="image" size={20} color="#fff" />
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.imageActionButton, { backgroundColor: theme.error }]}
                    onPress={handleRemoveImage}
                  >
                    <Ionicons name="trash" size={20} color="#fff" />
                  </TouchableOpacity>
                </View>
              )}
            </View>
          )}
          
          {!imageBase64 && isEditing && (
            <TouchableOpacity
              style={[styles.addImageButton, { backgroundColor: theme.surface, borderColor: theme.border }]}
              onPress={handlePickImage}
            >
              <Ionicons name="image-outline" size={32} color={theme.textSecondary} />
              <ThemedText variant="secondary">Add Image</ThemedText>
            </TouchableOpacity>
          )}
          
          {/* Content */}
          <View style={styles.content}>
            {/* Metadata */}
            <View style={styles.metadata}>
              <View style={styles.metadataRow}>
                <Ionicons name="time-outline" size={16} color={theme.textSecondary} />
                <ThemedText variant="caption" style={styles.metadataText}>
                  {format(new Date(activity.timestamp), 'MMMM dd, yyyy • h:mm a')}
                </ThemedText>
              </View>
              {!activity.isSynced && (
                <View style={[styles.badge, { backgroundColor: theme.warning }]}>
                  <Ionicons name="cloud-offline" size={12} color="#fff" />
                  <ThemedText style={styles.badgeText}>Not Synced</ThemedText>
                </View>
              )}
            </View>
            
            {/* Title */}
            {isEditing ? (
              <TextInput
                style={[
                  styles.input,
                  styles.titleInput,
                  {
                    backgroundColor: theme.surface,
                    color: theme.text,
                    borderColor: theme.border,
                  },
                ]}
                placeholder="Title"
                placeholderTextColor={theme.placeholder}
                value={title}
                onChangeText={setTitle}
                maxLength={100}
              />
            ) : (
              <ThemedText variant="title" style={styles.title}>
                {activity.title}
              </ThemedText>
            )}
            
            {/* Description */}
            {isEditing ? (
              <TextInput
                style={[
                  styles.input,
                  styles.descriptionInput,
                  {
                    backgroundColor: theme.surface,
                    color: theme.text,
                    borderColor: theme.border,
                  },
                ]}
                placeholder="Description"
                placeholderTextColor={theme.placeholder}
                value={description}
                onChangeText={setDescription}
                multiline
                numberOfLines={8}
                textAlignVertical="top"
                maxLength={500}
              />
            ) : (
              <ThemedText style={styles.description}>
                {activity.description}
              </ThemedText>
            )}
          </View>
        </ScrollView>
        
        {/* Action Buttons */}
        <View style={[styles.footer, { backgroundColor: theme.surface, borderTopColor: theme.border }]}>
          {isEditing ? (
            <View style={styles.actions}>
              <TouchableOpacity
                style={[styles.actionButton, { borderColor: theme.border }]}
                onPress={handleCancelEdit}
                disabled={saving}
              >
                <ThemedText variant="secondary">Cancel</ThemedText>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={[
                  styles.actionButton,
                  styles.saveButton,
                  { backgroundColor: theme.primary },
                  saving && styles.buttonDisabled,
                ]}
                onPress={handleSave}
                disabled={saving}
              >
                <ThemedText style={styles.saveButtonText}>
                  {saving ? 'Saving...' : 'Save'}
                </ThemedText>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.actions}>
              <TouchableOpacity
                style={[styles.actionButton, { borderColor: theme.error }]}
                onPress={handleDelete}
              >
                <Ionicons name="trash-outline" size={20} color={theme.error} />
                <ThemedText style={{ color: theme.error, marginLeft: 8 }}>
                  Delete
                </ThemedText>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={[
                  styles.actionButton,
                  styles.editButton,
                  { backgroundColor: theme.primary },
                ]}
                onPress={handleEdit}
              >
                <Ionicons name="create-outline" size={20} color="#fff" />
                <ThemedText style={[styles.saveButtonText, { marginLeft: 8 }]}>
                  Edit
                </ThemedText>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </KeyboardAvoidingView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  keyboardView: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 80,
  },
  notFound: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  notFoundText: {
    marginTop: 16,
    marginBottom: 24,
  },
  imageContainer: {
    position: 'relative',
  },
  image: {
    width: '100%',
    height: 300,
    resizeMode: 'cover',
  },
  imageActions: {
    position: 'absolute',
    top: 12,
    right: 12,
    flexDirection: 'row',
    gap: 8,
  },
  imageActionButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  addImageButton: {
    height: 150,
    margin: 16,
    borderRadius: 12,
    borderWidth: 2,
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    padding: 16,
  },
  metadata: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  metadataRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  metadataText: {
    marginLeft: 4,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  badgeText: {
    color: '#fff',
    fontSize: 11,
    marginLeft: 4,
    fontWeight: '600',
  },
  title: {
    marginBottom: 16,
  },
  description: {
    fontSize: 16,
    lineHeight: 24,
  },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    marginBottom: 16,
  },
  titleInput: {
    fontSize: 24,
    fontWeight: '700',
  },
  descriptionInput: {
    minHeight: 150,
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 16,
    borderTopWidth: 1,
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
  },
  actionButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    borderWidth: 1,
  },
  editButton: {
    borderWidth: 0,
  },
  saveButton: {
    borderWidth: 0,
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  button: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
});
