# Troubleshooting Guide

## Common Issues and Solutions

### ❌ "Firebase not initialized" Error

**Problem:** You cannot log in or create accounts, getting "Firebase not initialized" error.

**Solution:**
1. **Add Firebase Configuration Files:**
   - iOS: Download `GoogleService-Info.plist` from Firebase Console
   - Place it in: `ios/PokeExplorer/GoogleService-Info.plist`
   - Add it to Xcode project (drag into Xcode)
   
   - Android: Download `google-services.json` from Firebase Console
   - Place it in: `android/app/google-services.json`

2. **Enable Firebase Services:**
   - Go to Firebase Console → Authentication
   - Enable "Email/Password" sign-in method
   - Go to Realtime Database → Create database
   - Go to Storage → Get started

3. **Rebuild the App:**
   ```bash
   # iOS
   cd ios
   pod install
   cd ..
   npm run ios
   
   # Android
   npm run android
   ```

**Important:** Native config files are ONLY read during build time, not runtime!

---

### ❌ Uncaught Errors on App Launch

**Problem:** App crashes with uncaught errors on startup.

**Solution:**
- The app has been updated with comprehensive error handling
- All Firebase calls are now wrapped in try-catch blocks
- Error boundaries are in place
- The app should now load even if Firebase isn't configured (but auth won't work)

**If errors persist:**
1. Clear Metro cache:
   ```bash
   npm start -- --reset-cache
   ```

2. Clean build:
   ```bash
   # iOS
   cd ios
   rm -rf Pods Podfile.lock build
   pod install
   cd ..
   
   # Android
   cd android
   ./gradlew clean
   cd ..
   ```

3. Reinstall node modules:
   ```bash
   rm -rf node_modules package-lock.json
   npm install
   ```

---

### ❌ Cannot Create Account

**Possible Causes:**

1. **Firebase Not Configured:**
   - Follow the Firebase setup steps above
   - Make sure to rebuild after adding config files

2. **Email/Password Not Enabled:**
   - Go to Firebase Console → Authentication → Sign-in method
   - Enable "Email/Password"

3. **Weak Password:**
   - Password must be at least 6 characters

4. **Invalid Email:**
   - Must be a valid email format

5. **Email Already Exists:**
   - Try signing in instead of creating a new account

---

### ❌ Cannot Sign In

**Possible Causes:**

1. **Firebase Not Configured:**
   - Same as above - add config files and rebuild

2. **Wrong Email/Password:**
   - Double-check your credentials
   - Try "Forgot Password" if available

3. **Account Doesn't Exist:**
   - Create a new account instead

---

### ✅ Database Setup

**Yes, this app uses Firebase Realtime Database!**

The database stores:
- User profiles (`/users/{uid}`)
- Community feed posts (`/feed/{postId}`)

**To verify database is working:**
1. Create an account (after Firebase setup)
2. Go to Firebase Console → Realtime Database
3. You should see data appear under `/users/`

**Database Rules:**
Make sure you've set up security rules in Firebase Console:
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

---

### 🔍 Debugging Steps

1. **Check Console Logs:**
   - Look for "✅ Firebase initialized successfully"
   - If you see "⚠️ Firebase not initialized", config files are missing

2. **Verify File Locations:**
   ```bash
   # iOS
   ls -la ios/PokeExplorer/GoogleService-Info.plist
   
   # Android
   ls -la android/app/google-services.json
   ```

3. **Check Firebase Console:**
   - Verify apps are registered
   - Verify Authentication is enabled
   - Verify Database is created
   - Check for any error messages

4. **Test with Demo Mode:**
   - Try "Try demo mode" button
   - If it works, Firebase is configured
   - If it doesn't, follow setup steps

---

### 📱 Platform-Specific Issues

#### iOS Issues:
- **File not found:** Make sure `GoogleService-Info.plist` is added to Xcode project
- **Build fails:** Run `pod install` again
- **Permissions:** Check Info.plist has all required permissions

#### Android Issues:
- **File not found:** Verify `google-services.json` is in `android/app/`
- **Build fails:** Check `android/build.gradle` has Google Services plugin
- **Permissions:** Check `AndroidManifest.xml` has all required permissions

---

### 🆘 Still Having Issues?

1. Check `QUICK_SETUP.md` for step-by-step setup
2. Verify all prerequisites are installed
3. Try the clean build process above
4. Check Firebase Console for any error messages
5. Review console logs for specific error details

---

### ✅ Success Indicators

When everything is working, you should:
- ✅ See "Firebase initialized successfully" in console
- ✅ Be able to create accounts
- ✅ Be able to sign in
- ✅ See data in Firebase Console → Realtime Database
- ✅ No uncaught errors in console

Good luck! 🚀


