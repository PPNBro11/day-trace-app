# DayTrace

**Your days, documented.**

DayTrace is a personal journaling and self-reflection app designed to help you document daily experiences, track your moods, and look back on your personal journey.

## ✨ Features

- **Daily Journaling** – Create, edit, and manage journal entries.
- **Mood Tracking** – Record your emotions using a 5-level mood selector.
- **Calendar** – Browse entries by date.
- **Search** – Find journal entries using keywords.
- **Photo Attachments** – Add photos to journal entries.
- **Offline-First** – Access and manage your journal entirely offline.
- **Local Storage** – Keep journal data stored locally on your device.
- **Customizable Settings** – Personalize your experience.

## 🛠️ Tech Stack

| Technology        | Purpose                       |
| ----------------- | ----------------------------- |
| React Native      | Cross-platform development    |
| Expo              | Development and build tooling |
| TypeScript        | Type safety                   |
| NativeWind        | Styling                       |
| Expo SQLite       | Local database                |
| Expo Image Picker | Photo selection               |

## 📱 Supported Platforms

- iOS
- Android

## 🏗️ Architecture

DayTrace uses a fully local, offline-first architecture.

- **Database:** Expo SQLite stores journal entries and related data locally.
- **Photo Storage:** Photos are managed through local device storage.
- **Data Access:** Journal entries can be created, edited, searched, and viewed without an internet connection.
- **Privacy:** No cloud backend or remote database is required.

Your journal stays on your device.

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

4. Start the development server:

```bash
npx expo start
```

## 📂 Main App Sections

| Section  | Description                            |
| -------- | -------------------------------------- |
| Journal  | Create, edit, and view journal entries |
| Calendar | Browse entries by date                 |
| Search   | Find previous journal entries          |
| Settings | Manage app preferences                 |

## 🗺️ Development Roadmap

- [x] Initial app setup
- [x] Onboarding screen
- [x] Journal section foundation
- [x] Settings screen foundation
- [x] Journal entry creation and editing
- [ ] Mood tracking
- [ ] Calendar integration
- [ ] Search and filtering
- [ ] Photo attachments
- [ ] Data export and backup
- [ ] Dark mode
- [ ] Push notifications

## 🔒 Privacy

DayTrace is designed with a local-first privacy approach.

- No Supabase or cloud backend.
- Journal data is stored locally using Expo SQLite.
- No account registration required.
- Journal data remains on the user's device.

## 📄 License

All rights reserved unless otherwise specified.

---

**DayTrace — Make every day worth remembering.**
