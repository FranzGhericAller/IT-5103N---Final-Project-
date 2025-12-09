# Quick Firebase Setup Guide

## ⚠️ Current Issue

Your app is showing "Firebase not initialized" because the Firebase configuration files are missing.

## ✅ Yes, This App Has a Database!

**PokeExplorer uses Firebase Realtime Database** to store:
- User profiles (discoveries, captures, stats)
- Community feed posts (shared Pokémon discoveries)
- User settings and preferences

The app also uses:
- **Firebase Authentication** (for login/signup)
- **Firebase Storage** (for uploaded photos)
- **Firebase Realtime Database** (for user data and community feed)

---

## 🚀 Quick Setup Steps (5 minutes)

### Step 1: Create Firebase Project

1. Go to https://console.firebase.google.com/
2. Click **"Add project"** or select existing project
3. Enter project name (e.g., "PokeExplorer")
4. Follow the setup wizard (you can disable Google Analytics for now)

### Step 2: Add Your iOS App

1. In Firebase Console, click the **iOS icon** (or "Add app" → iOS)
2. Enter bundle ID: **`org.reactjs.native.example.PokeExplorer`**
   - (You can find this in Xcode project settings if different)
3. Click "Register app"
4. **Download** `GoogleService-Info.plist`
5. **Copy the file** to: `PokeExplorer/ios/PokeExplorer/GoogleService-Info.plist`
6. **Important:** Open Xcode and add the file to your project:
   - Open `ios/PokeExplorer.xcworkspace` in Xcode
   - Drag `GoogleService-Info.plist` into the project navigator
   - Make sure "Copy items if needed" is checked
   - Add to target "PokeExplorer"

### Step 3: Add Your Android App

1. In Firebase Console, click the **Android icon** (or "Add app" → Android)
2. Enter package name: **`com.pokeexplorer`**
3. Click "Register app"
4. **Download** `google-services.json`
5. **Copy the file** to: `PokeExplorer/android/app/google-services.json`

### Step 4: Enable Firebase Services

In Firebase Console:

#### A. Enable Authentication
1. Go to **Authentication** → **Sign-in method**
2. Enable **"Email/Password"** (toggle it ON)
3. Optionally enable **"Anonymous"** (for demo mode)

#### B. Create Realtime Database
1. Go to **Realtime Database** → **Create database**
2. Choose a location (closest to you)
3. Select **"Start in test mode"** (for development)
4. Click **"Enable"**

#### C. Set Up Storage
1. Go to **Storage** → **Get started**
2. Select **"Start in test mode"**
3. Choose same location as database
4. Click **"Done"**

### Step 5: Set Database Rules (Important!)

Go to **Realtime Database** → **Rules** tab, and paste:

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

Click **"Publish"**

### Step 6: Rebuild Your App

**⚠️ CRITICAL:** You MUST rebuild after adding config files!

```bash
# Stop your current Metro bundler (Ctrl+C)

# For iOS:
cd ios
pod install
cd ..
npm run ios

# For Android:
npm run android
```

---

## ✅ Verify Setup

After rebuilding, you should:
1. See "✅ Firebase initialized successfully" in console
2. Be able to create accounts without errors
3. See data in Firebase Console → Realtime Database

---

## 🗄️ Database Structure

Your Firebase Realtime Database will store:

```
{
  "users": {
    "user123": {
      "uid": "user123",
      "email": "user@example.com",
      "displayName": "Trainer",
      "discoveredPokemon": [1, 4, 7, ...],
      "stats": {
        "totalEncounters": 10,
        "totalCaptures": 5,
        "dailyStreak": 3
      },
      ...
    }
  },
  "feed": {
    "post123": {
      "authorId": "user123",
      "authorName": "Trainer",
      "pokemon": {...},
      "caption": "Found a Pikachu!",
      "createdAt": 1234567890,
      ...
    }
  }
}
```

---

## 🆘 Troubleshooting

### Still getting "Firebase not initialized"?

1. **Check file locations:**
   ```bash
   # iOS - should exist:
   ls ios/PokeExplorer/GoogleService-Info.plist
   
   # Android - should exist:
   ls android/app/google-services.json
   ```

2. **Verify in Xcode:**
   - Open `ios/PokeExplorer.xcworkspace`
   - Check if `GoogleService-Info.plist` is in the project navigator
   - Make sure it's included in the "PokeExplorer" target

3. **Clean and rebuild:**
   ```bash
   # iOS
   cd ios
   rm -rf Pods Podfile.lock
   pod install
   cd ..
   npm start -- --reset-cache
   npm run ios
   ```

4. **Check Firebase Console:**
   - Verify apps are registered
   - Verify Authentication is enabled
   - Verify Database is created

---

## 📚 More Help

- Full setup guide: See `SETUP.md`
- Firebase docs: https://firebase.google.com/docs
- Troubleshooting: See `FIREBASE_SETUP.md`

---

**After setup, you'll be able to:**
- ✅ Create accounts
- ✅ Sign in
- ✅ Save user profiles
- ✅ Share to community feed
- ✅ Store captures

Good luck! 🚀


