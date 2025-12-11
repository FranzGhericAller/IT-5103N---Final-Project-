# Firebase Setup Instructions

## Quick Fix for "No firebase app '[DEFAULT]' has been created" Error

This error occurs because Firebase native configuration files are missing. Follow these steps:

### Step 1: Create Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Add project" or select an existing project
3. Follow the setup wizard

### Step 2: Add iOS App (if developing for iOS)

1. In Firebase Console, click the iOS icon or "Add app" → iOS
2. Enter your iOS bundle ID:
   - Your bundle ID is: `org.reactjs.native.example.PokeExplorer`
   - Or check Xcode project settings for exact value
3. Download `GoogleService-Info.plist`
4. **Place the file in:** `ios/PokeExplorer/GoogleService-Info.plist`
5. **Important:** Make sure it's added to Xcode project:
   - Open `ios/PokeExplorer.xcworkspace` in Xcode
   - Drag `GoogleService-Info.plist` into Xcode project
   - Ensure "Copy items if needed" is checked
   - Add to target "PokeExplorer"

### Step 3: Add Android App (if developing for Android)

1. In Firebase Console, click the Android icon or "Add app" → Android
2. Enter your Android package name:
   - Your package name is: `com.pokeexplorer`
3. Download `google-services.json`
4. **Place the file in:** `android/app/google-services.json`
5. **Verify** the file is in the correct location

### Step 4: Enable Firebase Services

In Firebase Console:

1. **Authentication:**
   - Go to Authentication → Sign-in method
   - Enable "Email/Password"
   - Enable "Anonymous" (if you want demo mode)

2. **Realtime Database:**
   - Go to Realtime Database → Create database
   - Start in test mode (or use rules below)
   - Copy the database URL

3. **Storage:**
   - Go to Storage → Get started
   - Start in test mode (or use rules from SETUP.md)

### Step 5: Rebuild the App

**Important:** You MUST rebuild the app after adding config files:

```bash
# For iOS
cd ios
pod install
cd ..
npm run ios

# For Android
npm run android
```

Native config files are only read during the build process, not at runtime!

### Step 6: Verify Setup

After rebuilding, the app should:
- Load without Firebase initialization errors
- Allow you to create accounts
- Allow you to sign in

## File Structure

After setup, your project should have:

```
PokeExplorer/
├── ios/
│   └── PokeExplorer/
│       └── GoogleService-Info.plist  ← Must be here
├── android/
│   └── app/
│       └── google-services.json      ← Must be here
└── ...
```

## Troubleshooting

### Error persists after adding files?

1. **Verify file locations:**
   ```bash
   # iOS
   ls -la ios/PokeExplorer/GoogleService-Info.plist
   
   # Android
   ls -la android/app/google-services.json
   ```

2. **Clean and rebuild:**
   ```bash
   # iOS
   cd ios
   pod deintegrate
   pod install
   cd ..
   npm start -- --reset-cache
   npm run ios
   
   # Android
   cd android
   ./gradlew clean
   cd ..
   npm start -- --reset-cache
   npm run android
   ```

3. **Check bundle ID / package name:**
   - Must match exactly between Firebase Console and your app config
   - iOS: Check Xcode project settings
   - Android: Check `android/app/build.gradle`

4. **Check Firebase Console:**
   - Ensure apps are properly registered
   - Download config files again if needed

### Still not working?

1. Check Firebase Console → Project Settings → Your apps
2. Verify the config files contain valid JSON/XML
3. Try deleting and re-adding the apps in Firebase Console
4. Make sure you've enabled the required services (Auth, Database, Storage)

## Development Without Firebase (Limited Functionality)

If you need to test the app UI without Firebase:

1. The app will show better error messages now
2. You can see the UI, but authentication won't work
3. To fully test, you must set up Firebase as described above

---

**Next Steps:** After Firebase is set up, follow `SETUP.md` for complete project configuration.

