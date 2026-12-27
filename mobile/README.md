# LifeOS Mobile V1 — React Native + Expo Application

Welcome to the **LifeOS Mobile** application. This is a native mobile extension built with **React Native**, **Expo**, and **TypeScript**, connected seamlessly to the central **LifeOS Spring Boot REST API** and **PostgreSQL** database.

---

## 🚀 Key Features

- **Centralized Authentication**: Secure JWT session management powered by `Expo SecureStore`.
- **Unified Command Center**: Real-time Daily Productivity Score, today task overview, active habit streaks, study time, and net worth balance.
- **Tasks & Priorities**: Fast task status toggling, categories, due dates, and priority indicators.
- **Habit Builder**: Streak tracking (`🔥`), custom schedules, and habit pause/resume state.
- **Personal Finance**: Liquid balance overview, accounts, income/expense tracking, budgets, and investments.
- **Health & Wellness**: Exercise workout logs, water intake (mL), sleep duration (hours), and weight tracking.
- **Education & Learning**: Subject progress, online course tracking, study session logs, and upcoming exam schedules.
- **Project Board**: Multi-task initiatives connected to tasks and goals.
- **Unified Agenda Calendar**: Integrated agenda across tasks, exams, habits, and project deadlines.
- **Rewards & Wishlist**: Separate points wallet and bucket list item savings targets.
- **Global Quick Add**: Floating action button and quick-add modal to record tasks, habits, expenses, study sessions, workouts, projects, or wishlist items from any screen.

---

## 🛠️ Mobile Tech Stack

- **Framework**: React Native with Expo (SDK 57)
- **Language**: TypeScript
- **Navigation**: React Navigation (`@react-navigation/native-stack` & `@react-navigation/bottom-tabs`)
- **API Communication**: Axios with JWT Request Interceptors
- **Sensitive Storage**: `Expo SecureStore` (for authentication tokens)
- **Local Persistence**: `@react-native-async-storage/async-storage`
- **Push Notifications**: `Expo Notifications`

---

## 📦 Project Setup & Installation

### Prerequisites
- Node.js (v18+)
- npm or yarn
- Expo Go app on your physical phone (Android/iOS) OR Android Studio (for Emulator)

### Installation
```bash
# Navigate to the mobile directory
cd mobile

# Install dependencies
npm install
```

---

## ⚙️ Environment Variables

Create a `.env` file inside the `mobile/` directory:

```env
EXPO_PUBLIC_API_URL=http://<YOUR_LOCAL_IP_OR_CLOUD_URL>:8080/api/v1
```

> **Note for Local Testing on Android Device / Emulator**:
> - Do NOT use `http://localhost:8080` when testing on a physical Android device or emulator.
> - For **Android Emulator**, use: `http://10.0.2.2:8080/api/v1`
> - For **Physical Android Device (same Wi-Fi)**, use your machine's LAN IP, e.g.: `http://192.168.1.100:8080/api/v1`
> - For **Cloud Deployment**, use your HTTPS API server URL, e.g.: `https://api.yourdomain.com/api/v1`

---

## 🏃 Running the Application

### 1. Start Expo Development Server
```bash
npx expo start
```

### 2. Run on Android Emulator
```bash
npx expo start --android
```

### 3. Run on Physical Android Phone
1. Download **Expo Go** from the Google Play Store.
2. Ensure your phone and development computer are connected to the same Wi-Fi network.
3. Scan the QR code shown in your terminal / Expo CLI using the Expo Go app.

---

## 📦 Production Android Build (EAS Build)

To build a standalone `.apk` or `.aab` for Android:

```bash
# Install EAS CLI globally if needed
npm install -g eas-cli

# Login to your Expo account
eas login

# Configure build
eas build:configure

# Build standalone Android APK
eas build --platform android --profile preview
```

---

## 🛡️ Security & Architecture Principles

- **No Plaintext Passwords**: Passwords and JWT tokens are stored using device hardware-backed secure storage via `Expo SecureStore`.
- **Single Source of Truth**: Mobile uses the exact same Spring Boot backend and PostgreSQL schema as the Web client (`/frontend`).
- **Separation of Rewards**: Personal reward points remain strictly separate from real financial accounts and net worth calculations.
