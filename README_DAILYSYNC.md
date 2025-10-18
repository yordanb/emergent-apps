# DailySync Journal 📱

**An offline-first mobile journaling app for tracking daily activities**

Built with Expo/React Native, FastAPI, and MongoDB

## ✨ Features

### Core Functionality
- ✅ **Offline-First Architecture** - Works seamlessly without internet connection
- ✅ **Activity Tracking** - Record daily activities with title, description, timestamp, and photos
- ✅ **Camera Integration** - Take photos directly or select from gallery
- ✅ **Cloud Sync** - Automatic synchronization with backend when online
- ✅ **Local Storage** - All data persists locally using AsyncStorage
- ✅ **Edit & Delete** - Full CRUD operations on activities
- ✅ **Light/Dark Theme** - Toggle between themes with persistent preference

### Pages
1. **HomePage** (`/`) - List all activities with pull-to-refresh
2. **AddActivityPage** (`/add-activity`) - Create new activities with photo capture
3. **DetailPage** (`/detail/[id]`) - View and edit activity details
4. **SettingsPage** (`/settings`) - Theme toggle, sync settings, app info

## 🏗️ Architecture

### Frontend Structure
```
frontend/
├── app/                    # Expo Router pages
│   ├── _layout.tsx        # Root layout with theme provider
│   ├── index.tsx          # HomePage (activity list)
│   ├── add-activity.tsx   # AddActivityPage (create)
│   ├── settings.tsx       # SettingsPage
│   └── detail/
│       └── [id].tsx       # DetailPage (view/edit)
├── components/            # Reusable UI components
│   ├── ThemedView.tsx
│   ├── ThemedText.tsx
│   ├── ActivityCard.tsx
│   ├── LoadingSpinner.tsx
│   └── EmptyState.tsx
├── store/                 # Zustand state management
│   ├── activityStore.ts   # Activity state & actions
│   └── themeStore.ts      # Theme state & actions
├── services/              # Business logic
│   ├── storage.service.ts # AsyncStorage wrapper
│   ├── api.service.ts     # Backend API calls
│   └── sync.service.ts    # Sync logic
├── types/                 # TypeScript definitions
│   └── activity.types.ts
└── constants/
    └── theme.ts           # Light/dark theme colors
```

### Backend Structure
```
backend/
└── server.py              # FastAPI server with MongoDB
    ├── Activity Model
    ├── CRUD Endpoints
    └── Sync Endpoint
```

## 🔌 API Endpoints

### Activities
- `GET /api/` - Health check
- `GET /api/activities` - Get all activities
- `GET /api/activities/{id}` - Get single activity
- `POST /api/activities` - Create activity
- `PUT /api/activities/{id}` - Update activity
- `DELETE /api/activities/{id}` - Delete activity
- `POST /api/sync` - Sync multiple activities

## 💾 Data Model

```typescript
interface Activity {
  id: string;               // Unique identifier
  title: string;            // Activity title
  description: string;      // Detailed description
  timestamp: string;        // ISO 8601 timestamp
  imageBase64?: string;     // Base64 encoded image
  isSynced: boolean;        // Sync status
  createdAt?: string;       // Creation timestamp
  updatedAt?: string;       // Last update timestamp
}
```

## 🎨 Theme System

The app supports light and dark modes with a complete color palette:

**Light Theme**: Clean white background with blue accents
**Dark Theme**: True black background with bright blue accents

Theme preference is saved locally and persists across app restarts.

## 🔄 Offline-First Sync Logic

1. **Local Storage First**: All activities are immediately saved to AsyncStorage
2. **Background Sync**: Unsynced activities automatically sync when online
3. **Conflict Resolution**: Cloud data takes precedence based on timestamps
4. **Network Monitoring**: Real-time network status indicator
5. **Manual Sync**: Pull-to-refresh and manual sync button in settings

## 📦 Dependencies

### Frontend
- `expo` - Expo framework
- `expo-router` - File-based routing
- `zustand` - State management
- `expo-image-picker` - Camera/gallery access
- `expo-camera` - Camera functionality
- `@react-native-async-storage/async-storage` - Local storage
- `@react-native-community/netinfo` - Network status
- `date-fns` - Date formatting
- `@expo/vector-icons` - Icon library

### Backend
- `fastapi` - Python web framework
- `motor` - Async MongoDB driver
- `pydantic` - Data validation
- `python-dotenv` - Environment variables

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- Python 3.9+
- MongoDB
- Expo Go app (for mobile testing)

### Installation

1. **Backend Setup**
```bash
cd backend
pip install -r requirements.txt
uvicorn server:app --host 0.0.0.0 --port 8001 --reload
```

2. **Frontend Setup**
```bash
cd frontend
yarn install
yarn start
```

3. **Mobile Testing**
- Scan the QR code with Expo Go app
- The app works on both iOS and Android

## 🧪 Testing

### Backend Testing
```bash
# Health check
curl http://localhost:8001/api/

# Create activity
curl -X POST http://localhost:8001/api/activities \
  -H "Content-Type: application/json" \
  -d '{
    "id": "test_1",
    "title": "Test Activity",
    "description": "This is a test",
    "timestamp": "2025-01-15T10:00:00Z",
    "isSynced": false
  }'

# Get all activities
curl http://localhost:8001/api/activities
```

### Frontend Testing
1. Open the app on your mobile device
2. Test offline mode by disabling internet
3. Create activities while offline
4. Re-enable internet and verify sync

## 🔐 Permissions Required

- **Camera**: For taking photos of activities
- **Media Library**: For selecting photos from gallery
- **Network**: For cloud synchronization

## 📱 Screenshots

**HomePage**: List of all activities with network status indicator
**Add Activity**: Form with camera/gallery integration
**Detail Page**: View/edit activity with full functionality
**Settings**: Theme toggle and sync management

## 🎯 Key Features Explained

### Offline-First Design
The app is designed to work perfectly without internet:
- All data is stored locally first
- UI never blocks waiting for network
- Sync happens automatically in background
- Visual indicators show sync status

### Image Handling
Images are stored as base64 strings for simplicity:
- Captured/selected images are immediately converted to base64
- Stored in both local AsyncStorage and MongoDB
- No separate file storage system required
- Works seamlessly across all platforms

### State Management
Using Zustand for simple, performant state management:
- Minimal boilerplate
- TypeScript-first
- No context providers needed
- Easy to debug and test

## 🛠️ Customization

### Changing Theme Colors
Edit `/frontend/constants/theme.ts`:
```typescript
export const lightTheme = {
  primary: '#007AFF',  // Change primary color
  // ... other colors
};
```

### Modifying Sync Interval
Edit `/frontend/services/sync.service.ts`:
```typescript
startAutoSync(intervalMinutes: number = 30)  // Change interval
```

## 📝 Code Quality

- **TypeScript**: Full type safety
- **Comments**: Comprehensive code documentation
- **Clean Architecture**: Separation of concerns
- **Reusable Components**: DRY principle
- **Error Handling**: Graceful error handling throughout

## 🐛 Troubleshooting

**App not syncing?**
- Check network status indicator
- Go to Settings and tap "Sync Now"
- Verify backend is running

**Images not showing?**
- Ensure camera/gallery permissions are granted
- Check if images are being converted to base64

**Theme not persisting?**
- Check AsyncStorage permissions
- Try clearing app data and setting theme again

## 📄 License

This project is built as a demonstration app for the Emergent platform.

## 🙏 Credits

Built with ❤️ using Expo, React Native, FastAPI, and MongoDB
