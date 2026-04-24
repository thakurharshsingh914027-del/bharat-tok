# Android Build Guide

## Why the browser error happened

This app is a Vite app and must be served over `http://localhost` during development.
Opening `index.html` directly with `file://` causes the browser to block `/src/main.jsx`.

Use:

```powershell
npm.cmd run dev
```

## Android project status

The project already includes Capacitor Android support in the `android/` folder.

Useful commands:

```powershell
npm.cmd run build
npx.cmd cap sync android
```

## Missing requirement on this machine

Gradle currently fails because the Android SDK is not configured.

Error summary:

```text
SDK location not found. Define a valid SDK location with an ANDROID_HOME environment variable
or by setting sdk.dir in android/local.properties
```

## After installing Android Studio / SDK

Create `android/local.properties` with your SDK path:

```properties
sdk.dir=C:\\Users\\YOUR_NAME\\AppData\\Local\\Android\\Sdk
```

Then build a debug APK:

```powershell
cd android
.\gradlew.bat assembleDebug
```

APK output:

```text
android\app\build\outputs\apk\debug\app-debug.apk
```

## For Google Play public release

Google Play expects an AAB, not a debug APK.

Typical release flow:

1. Create a signing key.
2. Configure signing in `android/app/build.gradle`.
3. Build the release bundle:

```powershell
cd android
.\gradlew.bat bundleRelease
```

Bundle output:

```text
android\app\build\outputs\bundle\release\app-release.aab
```

## Before publishing

- Replace demo videos with your own hosted content.
- Add app icon, splash screen, privacy policy, and package metadata.
- Add backend/auth/upload APIs if this needs real user accounts and video posting.
