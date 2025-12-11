# PokeExplorer Setup Guide

This guide will help you set up and run the PokeExplorer React Native app on both iOS and Android.

## Prerequisites

- Node.js >= 18
- npm or yarn
- Xcode 14+ (for iOS development)
- Android Studio (for Android development)
- CocoaPods (for iOS dependencies)
- Firebase account (for authentication and database)

## Initial Setup

### 1. Install Dependencies

```bash
cd PokeExplorer
npm install
```

### 2. iOS Setup

```bash
cd ios
pod install
cd ..
```

### 3. Firebase Configuration

1. Create a Firebase project at https://console.firebase.google.com/
2. Add iOS and Android apps to your Firebase project
3. Download configuration files:
   - **iOS**: `GoogleService-Info.plist` → Place in `ios/PokeExplorer/`
   - **Android**: `google-services.json` → Place in `android/app/`

4. Create a `.env` file in the root directory:

```env
FIREBASE_API_KEY=your_api_key_here
FIREBASE_APP_ID=your_app_id_here
FIREBASE_PROJECT_ID=your_project_id_here
FIREBASE_STORAGE_BUCKET=your_storage_bucket_here
FIREBASE_SENDER_ID=your_sender_id_here
GOOGLE_MAPS_API_KEY=your_google_maps_api_key_here
```

5. Enable Firebase services:
   - Authentication: Email/Password and Anonymous sign-in
   - Realtime Database: Set up rules (see below)
   - Storage: Set up rules (see below)

### 4. Firebase Database Rules

```json
{
  "rules": {
    "users": {
      "$uid": {
        ".read": "$uid === auth.uid",
        ".write": "$uid === auth.uid"
      }
    },
    "feed": {
      ".read": true,
      ".write": "auth != null"
    }
  }
}
```

### 5. Firebase Storage Rules

```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /captures/{userId}/{allPaths=**} {
      allow read: if true;
      allow write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

## Running the App

### Start Metro Bundler

```bash
npm start
```

### Run on iOS

```bash
npm run ios
```

Or open `ios/PokeExplorer.xcworkspace` in Xcode and run from there.

### Run on Android

```bash
npm run android
```

Or open the project in Android Studio and run from there.

## Permissions Setup

### iOS (Info.plist)

Already configured with:
- Location (NSLocationWhenInUseUsageDescription)
- Camera (NSCameraUsageDescription)
- Microphone (NSMicrophoneUsageDescription)
- Photo Library (NSPhotoLibraryUsageDescription)

### Android (AndroidManifest.xml)

Already configured with:
- INTERNET
- ACCESS_FINE_LOCATION
- ACCESS_COARSE_LOCATION
- CAMERA
- RECORD_AUDIO
- POST_NOTIFICATIONS

## Troubleshooting

### iOS Issues

1. **Pod installation fails**: Try `cd ios && pod deintegrate && pod install`
2. **Build errors**: Clean build folder in Xcode (Product → Clean Build Folder)
3. **Firebase not initialized**: Ensure `GoogleService-Info.plist` is added to the Xcode project

### Android Issues

1. **Build fails**: Run `cd android && ./gradlew clean`
2. **Firebase not initialized**: Ensure `google-services.json` is in `android/app/`
3. **Permissions denied**: Check that permissions are in `AndroidManifest.xml`

### General Issues

1. **Metro bundler cache**: Run `npm start -- --reset-cache`
2. **Node modules**: Delete `node_modules` and `package-lock.json`, then `npm install`
3. **Type errors**: Run `npm run lint` to check for issues

## Testing

```bash
npm test
```

## Building for Production

### iOS

1. Open `ios/PokeExplorer.xcworkspace` in Xcode
2. Select "Any iOS Device" or a specific device
3. Product → Archive
4. Follow the App Store submission process

### Android

```bash
cd android
./gradlew assembleRelease
```

The APK will be at `android/app/build/outputs/apk/release/app-release.apk`

## Project Structure

```
PokeExplorer/
├── src/
│   ├── components/      # Reusable UI components
│   ├── screens/         # Screen components
│   ├── services/        # API and service integrations
│   ├── store/           # Redux store and slices
│   ├── navigation/      # Navigation configuration
│   ├── theme/           # Theme and styling
│   ├── types/           # TypeScript type definitions
│   └── utils/           # Utility functions
├── android/             # Android native code
├── ios/                 # iOS native code
└── App.tsx              # Root component
```

## Key Features

✅ User Authentication (Firebase Auth)
✅ Pokédex with search (text + voice)
✅ Geolocation-based Pokémon hunts
✅ AR Camera captures
✅ VR Habitat viewer
✅ Community feed with sharing
✅ Offline caching
✅ Push notifications
✅ Error boundaries and error handling

## Next Steps

1. Configure Firebase with your credentials
2. Set up environment variables in `.env`
3. Test on both iOS and Android devices
4. Customize Pokémon spawn logic in `src/utils/biome.ts`
5. Add more AR assets or panoramas as needed

## Support

For issues or questions, refer to the project README.md or create an issue in the repository.


