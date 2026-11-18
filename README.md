# DayTrace

**Your days, documented.**

DayTrace is a personal journaling and self-reflection app designed to help you document daily experiences, track your moods, and look back on your personal journey.

## ✨ Features

- **Accounts** – Sign up or sign in with your email and password.
- **Daily Journaling** – Create, edit, and manage journal entries.
- **Mood Tracking** – Record your emotions using a 5-level mood selector.
- **Calendar** – Browse entries by date.
- **Search** – Find journal entries using keywords.
- **Photo Attachments** – Add photos to journal entries.
- **Password Reset** – Recover access with an emailed reset link.
- **Persistent Sessions** – Stay signed in across app restarts.
- **Customizable Settings** – Light, dark, or system theme.

## 🛠️ Tech Stack

| Technology        | Purpose                          |
| ----------------- | -------------------------------- |
| React Native      | Cross-platform development       |
| Expo              | Development and build tooling    |
| TypeScript        | Type safety                      |
| NativeWind        | Styling                          |
| Firebase Auth     | Accounts and sessions            |
| Cloud Firestore   | User profiles (entries pending)  |
| Firebase Storage  | Journal photos (pending)         |
| Expo SQLite       | Local journal database (legacy)  |
| Expo Image Picker | Photo selection                  |

## 📱 Supported Platforms

- iOS
- Android
- Web (authentication screens; native-only touches such as glass effects and
  symbol icons require a mobile build)

## 🏗️ Architecture

DayTrace requires an account. Firebase Authentication is mandatory, there is no
guest mode, and unauthenticated users can only reach the sign-in and sign-up
screens.

- **Authentication:** Firebase Authentication with email/password, persisted
  sessions and route gating. Email verification is not required.
- **Profiles:** A `users/{uid}` document in Cloud Firestore keeps display name,
  email and photo URL in sync. The write is best-effort and never blocks sign-in.
- **Journal:** Entries are still stored on the device with Expo SQLite, and
  photos live in the app's local storage. Security rules for a per-user
  Firestore/Storage journal are already in the repository, but the data
  migration has not happened yet — **journal content is currently per-device,
  not per-account.**
- **Privacy:** Each user's Firestore documents and Storage objects are readable
  only by that user. See `firestore.rules` and `storage.rules`.

## 🎨 Design Philosophy

DayTrace follows a clean, minimal, Apple-inspired design language.

**Design principles:**

- Minimal and distraction-free interfaces.
- Smooth transitions and subtle animations.
- Soft translucent UI elements.
- Consistent spacing and typography.
- Comfortable light and dark themes.

**Color Palette:**

| Color        | Hex       |
| ------------ | --------- |
| Burnt Orange | `#C96F43` |
| Warm Cream   | `#FAF6F0` |

## 🚀 Getting Started

### Prerequisites

- Node.js
- npm
- Expo
- A Firebase project ([setup guide](docs/FIREBASE_SETUP.md))

### Installation

1. Clone the repository:

```bash
git clone <your-repository-url>
```

2. Navigate into the project:

```bash
cd DayTrace
```

3. Install dependencies:

```bash
npm install
```

4. Create your environment file and add your Firebase values:

```bash
cp .env.example .env
```

Follow [docs/FIREBASE_SETUP.md](docs/FIREBASE_SETUP.md) for the Firebase
Console steps and the security rules.

5. Start the development server:

```bash
npx expo start
```

Scan the QR code with Expo Go (or press `w` for the web build). Email/password
sign-in works there without any native build.

## 📂 Main App Sections

| Section  | Description                            |
| -------- | -------------------------------------- |
| Home     | Daily overview, quote, prompt, streak   |
| Journal  | Create, edit, and view journal entries |
| Search   | Find previous journal entries          |
| Settings | Account details, sign out, appearance  |

## 🗺️ Development Roadmap

- [x] Initial app setup
- [x] Onboarding screen
- [x] Journal section foundation
- [x] Settings screen foundation
- [x] Journal entry creation and editing
- [x] Mood tracking
- [x] Calendar integration
- [x] Search and filtering
- [x] Photo attachments
- [x] Dark mode
- [x] Firebase Authentication (email/password)
- [ ] Migrate journal entries and photos to Firestore and Firebase Storage
- [ ] In-app account deletion
- [ ] Data export and backup
- [ ] Push notifications

## 🔒 Privacy

- Accounts are required; there is no guest mode and no anonymous usage.
- Firestore and Storage rules restrict every document and object to its owner.
- Signing out clears the in-memory session and cached user state.
- Journal entries and photos are still device-local until the Firestore/Storage
  migration lands; the rules for that migration are already deployed with the
  project.

## 📄 License

All rights reserved unless otherwise specified.

---

**DayTrace — Make every day worth remembering.**
