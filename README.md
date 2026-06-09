# ExterroShop Mobile

React Native CLI mobile app (iOS + Android) for ExterroShop internal marketplace.

## Tech Stack

- **Framework:** React Native CLI with TypeScript
- **State:** Redux Toolkit + redux-persist
- **Navigation:** React Navigation (native stack + bottom tabs)
- **Forms:** React Hook Form + Zod validation
- **HTTP:** Axios with JWT interceptors
- **Auth Storage:** react-native-keychain (secure)
- **Images:** react-native-image-picker + Cloudinary upload

## Quick Start

### Prerequisites

- Node 18+
- React Native CLI
- Android Studio / Xcode

### Setup

```bash
npm install

# Copy environment file
cp .env.example .env
# Edit .env: set API_BASE_URL to your backend IP

# Android
npx react-native run-android

# iOS
cd ios && pod install && cd ..
npx react-native run-ios
```

## Environment Variables

```env
API_BASE_URL=http://YOUR_IP:8080/api/v1
```

## Build for Release

### Android APK

```bash
cd android
./gradlew assembleRelease
```

APK location: `android/app/build/outputs/apk/release/app-release.apk`

### iOS IPA

Use Xcode to archive and distribute.

## Features

- Product marketplace (browse, search, filter)
- Create and manage product listings
- Image upload with camera/gallery picker
- Real-time chat with sellers
- Call requests
- Favorites management
- User profile
- EMS features (attendance, leave)
- Wellness/beauty bookings
