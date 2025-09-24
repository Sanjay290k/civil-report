# APK Build Guide for CivicReport

## Overview
This guide will help you build a native Android APK from your CivicReport PWA using Capacitor.

## Prerequisites

### Required Software
1. **Node.js** (version 16 or higher)
2. **Android Studio** (latest version)
3. **Java Development Kit (JDK)** (version 11 or higher)
4. **Android SDK** (API level 24 or higher)

### Android Studio Setup
1. Download and install Android Studio
2. Open Android Studio and go to **Tools → SDK Manager**
3. Install these SDK components:
   - Android SDK Platform 34
   - Android SDK Build-Tools 34.0.0
   - Android Emulator (optional, for testing)
4. Set up environment variables:
   - `ANDROID_HOME`: Path to Android SDK
   - `JAVA_HOME`: Path to JDK

## Quick Start

### Option 1: Automated Build (Recommended)

**On macOS/Linux:**
```bash
chmod +x scripts/build-android.sh
./scripts/build-android.sh
```

**On Windows:**
```cmd
scripts\build-android.bat
```

### Option 2: Manual Setup

1. **Install Capacitor Dependencies**
```bash
npm install @capacitor/core @capacitor/cli @capacitor/android
npm install @capacitor/app @capacitor/camera @capacitor/geolocation
npm install @capacitor/haptics @capacitor/keyboard @capacitor/local-notifications
npm install @capacitor/push-notifications @capacitor/splash-screen @capacitor/status-bar
```

2. **Build Web App**
```bash
npm run build
```

3. **Initialize Capacitor** (if not done)
```bash
npx cap init CivicReport com.civicreport.app --web-dir=build
```

4. **Add Android Platform**
```bash
npx cap add android
```

5. **Sync Web Assets**
```bash
npx cap sync android
```

## Building the APK

### Method 1: Android Studio (Recommended)

1. **Open Project in Android Studio**
```bash
npx cap open android
```

2. **Build APK**
   - Go to **Build → Build Bundle(s) / APK(s) → Build APK(s)**
   - Wait for build to complete
   - APK will be at: `android/app/build/outputs/apk/debug/app-debug.apk`

### Method 2: Command Line

```bash
cd android
./gradlew assembleDebug
```

**On Windows:**
```cmd
cd android
gradlew.bat assembleDebug
```

## APK Types

### Debug APK (Development)
- **Path**: `android/app/build/outputs/apk/debug/app-debug.apk`
- **Use**: Testing and development
- **Signing**: Debug keystore (auto-generated)
- **Install**: `adb install app-debug.apk`

### Release APK (Production)
- **Path**: `android/app/build/outputs/apk/release/app-release.apk`
- **Use**: Distribution and Play Store
- **Signing**: Requires release keystore
- **Build**: `./gradlew assembleRelease`

## Release Signing Setup

For production APKs, you need to sign with a release keystore:

### 1. Generate Keystore
```bash
keytool -genkey -v -keystore civicreport-release.keystore -alias civicreport -keyalg RSA -keysize 2048 -validity 10000
```

### 2. Configure Signing
Create `android/app/keystore.properties`:
```properties
storePassword=YOUR_STORE_PASSWORD
keyPassword=YOUR_KEY_PASSWORD
keyAlias=civicreport
storeFile=civicreport-release.keystore
```

### 3. Update build.gradle
The build.gradle is already configured to use signing configs.

### 4. Build Release
```bash
cd android
./gradlew assembleRelease
```

## Native Features Included

### ✅ Implemented Features
- **Camera Access**: Native photo capture
- **Geolocation**: Precise GPS positioning
- **Local Notifications**: Issue status updates
- **Splash Screen**: Branded app launch
- **Status Bar**: Theme integration
- **File System**: Photo storage
- **Haptic Feedback**: Touch responses

### 🔄 Ready to Implement
- **Push Notifications**: Remote updates
- **Background Sync**: Offline report sync
- **Biometric Auth**: Fingerprint/face login
- **Share API**: Issue sharing
- **App Shortcuts**: Quick actions

## Testing the APK

### Install on Device
```bash
# Via ADB
adb install android/app/build/outputs/apk/debug/app-debug.apk

# Or transfer APK to device and install manually
```

### Testing Checklist
- [ ] App launches successfully
- [ ] Camera permission and photo capture
- [ ] Location permission and GPS
- [ ] Network requests work
- [ ] Offline functionality
- [ ] Navigation between screens
- [ ] Form submissions
- [ ] Map interactions

## Distribution Options

### 1. Direct APK Distribution
- Share APK file directly
- Users enable "Install from Unknown Sources"
- Good for internal testing

### 2. Google Play Store
- Create Google Play Console account ($25 one-time fee)
- Upload signed APK/AAB
- Follow Play Store policies
- Automatic updates

### 3. Alternative App Stores
- Amazon Appstore
- Samsung Galaxy Store
- F-Droid (for open source)

## App Bundle (Recommended for Play Store)

Instead of APK, Google recommends AAB (Android App Bundle):

```bash
cd android
./gradlew bundleRelease
```

Output: `android/app/build/outputs/bundle/release/app-release.aab`

## Troubleshooting

### Common Issues

**Build Fails:**
- Check Android SDK path
- Verify JDK version (11 or higher)
- Clear build cache: `./gradlew clean`

**Capacitor Sync Issues:**
- Delete `android/` folder
- Run `npx cap add android` again
- Run `npx cap sync android`

**Permission Errors:**
- Check AndroidManifest.xml permissions
- Verify runtime permission requests
- Test on real device

**App Won't Install:**
- Check minimum SDK version (24)
- Verify APK signing
- Enable developer options on device

### Debug Commands

```bash
# Check Capacitor doctor
npx cap doctor

# View Android logs
adb logcat

# List connected devices
adb devices

# Clear app data
adb shell pm clear com.civicreport.app
```

## Performance Optimization

### APK Size Reduction
1. **Enable Proguard** (in build.gradle)
2. **Use WebP images** instead of PNG/JPEG
3. **Remove unused dependencies**
4. **Enable app bundle** for Play Store

### Runtime Performance
1. **Lazy load components**
2. **Optimize images**
3. **Cache API responses**
4. **Use native plugins** where possible

## Updating the App

### For Development
```bash
npm run build
npx cap sync android
# Rebuild in Android Studio
```

### For Production
1. Update version in `android/app/build.gradle`
2. Build new signed APK/AAB
3. Upload to distribution platform

## Security Considerations

### 🔒 Implemented Security
- HTTPS enforced
- File provider permissions
- Secure API endpoints
- Input validation

### 🛡️ Additional Recommendations
- Certificate pinning
- Root detection
- Code obfuscation
- Runtime Application Self-Protection (RASP)

## Next Steps

1. **Test thoroughly** on multiple devices
2. **Set up CI/CD** for automated builds
3. **Configure crash reporting** (Firebase Crashlytics)
4. **Add analytics** (Google Analytics, Firebase)
5. **Implement push notifications**
6. **Submit to Play Store**

Your CivicReport app is now ready to be built as a native Android APK! 🚀

## Support

For issues with:
- **Capacitor**: https://capacitorjs.com/docs
- **Android Studio**: https://developer.android.com
- **React**: https://reactjs.org/docs