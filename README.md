# DayTrace

**Your days, documented.**

DayTrace is a personal journaling app for documenting daily experiences,
recording moods and looking back on your journey.

## ✨ Features

- **Accounts** – Sign up or sign in with your email and password.
- **Daily Journaling** – Create, edit, and delete journal entries.
- **Mood Tracking** – Record how a day felt with a 5-level mood selector.
- **Calendar** – Browse entries by date.
- **Photo Attachments** – Add compressed photos to journal entries.
- **Memories** – Resurface a moment from a year ago (or the latest entry).
- **Streaks** – See how many consecutive days you have written.
- **Password Reset** – Recover access with an emailed reset link.
- **Persistent Sessions** – Stay signed in across app restarts.
- **Cross-device Journal** – Entries and preferences follow the account. Photos
  are stored on the device where they were added.
- **Customizable Appearance** – Light, dark, or system theme, per account.
- **Account Deletion** – Permanently remove the account and all of its data.

> Search is currently a placeholder; it does not query the journal yet.

## 🛠️ Tech Stack

| Technology        | Purpose                             |
| ----------------- | ----------------------------------- |
| React Native      | Cross-platform development          |
| Expo              | Development and build tooling       |
| TypeScript        | Type safety                         |
| NativeWind        | Styling                             |
| Firebase Auth     | Accounts and sessions               |
| Cloud Firestore   | Journal entries, profile, settings  |
| Expo FileSystem   | Journal photos on this device       |
| Expo Image Picker | Photo selection                     |
| Expo Image Manipulator | Photo resizing and compression |

## 📱 Supported Platforms

- iOS
- Android
- Web (authentication and journal screens; native-only touches such as glass
  effects and symbol icons require a mobile build)

## 🏗️ Architecture

DayTrace requires an account. Firebase Authentication is mandatory, there is no
guest mode, and unauthenticated users can only reach the sign-in and sign-up
screens. The app is online-only: it reads and writes Firebase directly and has no
offline queue.

- **Authentication:** Firebase Authentication with email/password, persisted
  sessions via AsyncStorage and route gating. Email verification is not required.
- **Data model:** Everything lives under `users/{uid}` in Firestore:
  - `users/{uid}` — profile (email, display name, photo URL, timestamps).
  - `users/{uid}/entries/{entryId}` — title, content, entry date, category,
    mood, prompt id, photo metadata, `createdAt` and `updatedAt`.
  - `users/{uid}/settings/preferences` — theme preference.
- **Photos:** Resized to at most 1600 px and compressed before being written to
  the app's document directory at
  `journal-photos/users/{uid}/journal/{entryId}/{photoId}.jpg`. The Firestore
  entry stores only the relative path and metadata; image binaries never go to
  Firestore and no Firebase Storage bucket is required.
- **Writes:** Last-write-wins. Every edit increments `updatedAt`, and Firestore
  rules reject stale updates and changes to `createdAt`.
- **Privacy:** Firestore rules restrict every document to its owner. The UID
  used for each request comes from the live Auth session, never from a screen
  argument. Local photos are kept in an account-specific folder and paths from
  another account are rejected when rendering.
- **Account deletion:** Re-authenticates with the password, deletes entry
  documents, settings, profile, local photos and finally the Auth account.

Photos are device-specific: they do not sync to another device, and
uninstalling the app or clearing its data removes them. Other devices show a
placeholder for photos that are not present locally.

See [docs/FIREBASE_SETUP.md](docs/FIREBASE_SETUP.md) for the full data model,
rules and Console steps.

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

- Node.js 20+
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

Follow [docs/FIREBASE_SETUP.md](docs/FIREBASE_SETUP.md) to enable
Authentication, create Firestore and deploy the rules. Firebase
Storage is not required; journal photos stay on the device.

5. Start the development server:

```bash
npx expo start
```

Scan the QR code with Expo Go (or press `w` for the web build). Email/password
sign-in works there without any native build.

### Checking the code

```bash
npm test            # unit tests for dates, quotes, streaks, mappers and photo paths
npm run test:rules  # Firestore rules (plus legacy Storage rules) against the emulator (needs Java)
npx tsc --noEmit    # type check
npm run lint        # lint
```

## 📂 Main App Sections

| Section  | Description                                              |
| -------- | -------------------------------------------------------- |
| Home     | Greeting, quote, prompt, weekly calendar, streak, memory  |
| Journal  | Create, edit, view and delete entries by date             |
| Search   | Placeholder — not implemented yet                         |
| Settings | Account details, theme, sign out, account deletion        |

## 🗺️ Development Roadmap

- [x] Initial app setup
- [x] Onboarding screen
- [x] Journal section foundation
- [x] Settings screen foundation
- [x] Journal entry creation and editing
- [x] Mood tracking
- [x] Calendar integration
- [x] Photo attachments
- [x] Dark mode
- [x] Firebase Authentication (email/password)
- [x] Journal entries and preferences on Firestore
- [x] Device-local journal photos with Expo FileSystem
- [x] In-app account deletion
- [ ] Journal search backed by Firestore
- [ ] Data export and backup
- [ ] Push notifications

## 🔒 Privacy

- Accounts are required; there is no guest mode and no anonymous usage.
- Firestore rules restrict every document to its owner.
- Journal photos stay in the app's private document directory, organised by
  account and entry, and are never uploaded to a cloud bucket.
- Signing out clears Firebase's persisted session, the per-account theme cache,
  unsaved photo drafts and cached journal images.
- Deleting an account removes its Authentication user, profile, entries,
  settings and local journal photos.
- Old SQLite journal files from earlier builds are left untouched on devices but
  are never read or uploaded. There is no automatic migration.

## 📄 License

All rights reserved unless otherwise specified.

---

**DayTrace — Make every day worth remembering.**
