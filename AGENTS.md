# AGENTS.md — DayTrace

## 1. Project Overview

DayTrace is a minimalist, premium-feeling journaling application built with React Native and Expo.

It allows users to record daily memories, write journal entries, attach photos, track moods and revisit past entries.

The application must feel polished, calm, intuitive and reliable.

### Core technologies

- React Native
- Expo
- TypeScript
- Expo Router
- NativeWind (if already configured)
- Firebase Authentication
- Cloud Firestore
- Firebase Storage
- Firebase JavaScript SDK

Use the existing project structure and dependencies wherever possible. Do not unnecessarily rewrite working parts of the application.

---

## 2. Backend Architecture

Firebase is the backend and source of truth for all user data.

Use:

| Firebase service | Responsibility |
|---|---|
| Firebase Authentication | User registration, login and account management |
| Cloud Firestore | Journal entries, user profiles, settings and metadata |
| Firebase Storage | Journal photo uploads |

### Important architecture decisions

- This is an online-only application.
- Do not implement offline-first functionality.
- Do not introduce SQLite as a local journal database.
- Do not introduce Supabase.
- Do not migrate existing SQLite journal entries.
- Firebase must be the source of truth.
- Do not implement guest accounts or guest mode.
- Users must authenticate before accessing the main application.
- Do not introduce unnecessary backend services.

The existing SQLite implementation may remain in the repository temporarily if removing it risks breaking unrelated code. However, it must no longer be used as the journal's data source.

Do not automatically delete existing local database files.

---

## 3. Authentication

Implement Firebase Authentication with these providers:

1. Google Sign-In
2. Email and Password

### Registration

Users must be able to:

- Register with email and password.
- Sign in with Google.
- Sign out.
- Reset their password.
- View their account information.

### Login behaviour

- Authentication is mandatory.
- Unauthenticated users must not access the main application.
- Display an appropriate login or registration screen.
- Persist authentication sessions across application restarts.
- Display a loading screen while checking the authentication state.
- Prevent authenticated users from unnecessarily seeing the login screen.

### Email verification

Email verification is NOT mandatory.

Users can access DayTrace immediately after registering.

Do not block application access based on email verification status.

### Authentication implementation

Use the Firebase JavaScript SDK with an Expo-compatible authentication persistence solution.

Configure React Native authentication persistence appropriately, using AsyncStorage where supported by the installed SDK.

Avoid introducing React Native Firebase unless a specific native capability genuinely requires it.

Ensure Google Sign-In works correctly with the Expo development and production builds. Document any required OAuth configuration and native setup.

---

## 4. Firestore Data Structure

Use a user-specific Firestore structure.

Recommended structure:

```text
users/
  {uid}/
    profile/
      settings

    entries/
      {entryId}/
        title
        content
        createdAt
        updatedAt
        entryDate
        mood
        photos[]
```

You may adjust this structure if there is a clear technical reason, but maintain strict user-data separation.

### User profiles

Store relevant account information, such as:

- Display name
- Email
- Profile photo URL
- Account creation timestamp
- User preferences

### Journal entries

Each journal entry should support:

- Unique ID
- Title
- Body content
- Entry date
- Creation timestamp
- Last updated timestamp
- Selected mood
- Attached photos

Use Firestore timestamps consistently.

Use stable document IDs. Avoid generating new IDs whenever an existing entry is edited.

### Data isolation

A user must only be able to access their own data.

Never expose one user's journal entries to another user.

---

## 5. Firebase Storage — Photos

Journal photos must be stored in Firebase Storage.

Recommended structure:

```text
users/
  {uid}/
    journal/
      {entryId}/
        {photoId}.jpg
```

### Upload behaviour

- Compress photos before uploading.
- Preserve suitable image quality for journal viewing.
- Use unique filenames.
- Store the resulting download URL or storage path in the corresponding Firestore entry.
- Display upload progress where appropriate.
- Handle failed uploads gracefully.
- Avoid uploading duplicate images unnecessarily.

Use an appropriate image compression library compatible with the existing Expo project.

### Photo deletion

When a photo is removed from a journal entry:

1. Remove its reference from Firestore.
2. Delete its corresponding Firebase Storage object.
3. Handle failures without leaving the UI in an inconsistent state.

---

## 6. Online-Only Behaviour

DayTrace requires an internet connection for journal operations.

Do not implement an offline journal database or a background synchronization queue.

### Requirements

- Display a clear connection error when the user has no internet.
- Show loading states while retrieving Firestore data.
- Prevent duplicate submissions.
- Handle failed reads and writes.
- Provide retry functionality where appropriate.
- Do not pretend a journal entry has been saved if Firebase rejected the operation.
- Show clear save-success and save-failure feedback.

Use Firestore's supported client caching behaviour only where appropriate. Do not build a separate persistent offline journal system.

---

## 7. Conflict Resolution

Use a last-write-wins approach.

Every entry must contain an `updatedAt` timestamp.

When an entry is edited:

- Update its `updatedAt` value.
- The newest successful edit becomes the current version.
- Older edits must not overwrite newer edits.

Where practical, use Firestore transactions or another safe write strategy to avoid stale updates.

Do not implement a conflict-resolution interface.

---

## 8. Account Deletion

Users must be able to permanently delete their DayTrace accounts.

Provide a clear confirmation step before deletion.

Account deletion must remove:

1. Firebase Authentication account.
2. Firestore user profile.
3. All journal entries.
4. Associated journal metadata.
5. All uploaded journal photos.
6. Other user-specific Firebase data.

### Important

- Do not leave orphaned Storage files.
- Account deletion must handle nested collections and associated resources.
- Handle Firebase's recent-authentication requirements appropriately.
- If deletion fails partway through, provide a clear error and a safe retry strategy.
- Do not report successful deletion until all required operations have completed.

Do not introduce an insecure Admin SDK credential into the mobile application.

If a Cloud Function is genuinely required for reliable deletion, explain why and document its deployment and configuration requirements before depending on it.

---

## 9. Sign-Out Behaviour

When a user signs out:

- Sign out through Firebase Authentication.
- Clear user-specific in-memory application state.
- Clear locally cached private user information.
- Clear cached journal entries and photo references.
- Return the user to the authentication screen.
- Prevent the previous user's information from appearing after another user signs in.

Do not delete the user's Firebase data when signing out.

---

## 10. Security Rules

Implement Firestore and Storage security rules in the repository.

### Firestore

Rules must ensure:

- A user must be authenticated.
- Users can only read their own profile and journal entries.
- Users can only create, update and delete their own data.
- Users cannot modify another user's documents.
- User identity must be checked against the authenticated UID.

### Storage

Rules must ensure:

- Only authenticated users can access their own photo directory.
- Users cannot upload to another user's directory.
- Users cannot read or delete another user's photos.
- Validate appropriate file types and upload size limits.

Never rely exclusively on frontend checks for security.

Include the rules in the project so they can be deployed and reviewed.

---

## 11. Firebase Configuration

Create a central Firebase configuration module.

Suggested structure:

```text
src/
  lib/
    firebase.ts
```

Keep Firebase initialization separate from application screens.

Use Expo environment variables for Firebase configuration.

Example:

```text
EXPO_PUBLIC_FIREBASE_API_KEY=
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=
EXPO_PUBLIC_FIREBASE_PROJECT_ID=
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
EXPO_PUBLIC_FIREBASE_APP_ID=
```

Create an `.env.example` file containing the required variable names.

Do not commit actual environment files containing private configuration.

Firebase client configuration values are not server-side secrets. Security must come from properly configured Firebase Security Rules.

Never place Firebase Admin SDK credentials, service account private keys or other server secrets inside the mobile application.

---

## 12. Application Architecture

Keep the application maintainable and modular.

Suggested organization:

```text
src/
  components/
  constants/
  contexts/
  hooks/
  lib/
    firebase.ts
  services/
    auth/
    journal/
    storage/
  types/
  utils/
```

Use appropriate separation of responsibilities.

### Services

Create separate services for:

- Authentication
- Firestore journal operations
- Firebase Storage operations
- User profile management

Screens should not contain large amounts of direct Firebase logic.

Use TypeScript types for all important data structures.

Avoid unnecessary abstraction and overengineering.

---

## 13. Existing DayTrace Features

Preserve and integrate the existing DayTrace experience.

### Main navigation

The application currently has four main tabs:

1. Home
2. Journal
3. Search
4. Settings

Home should remain the initial tab.

### Home

Preserve the existing features:

- Personalized greeting.
- Current date.
- Daily inspirational quote.
- Daily writing prompt.
- Quick action to start writing.
- Compact weekly calendar.
- Journal entry indicators.
- Writing streak.
- Recent memories.

Quotes should use the existing bundled quote collection and rotation logic.

### Journal

Support:

- Creating entries.
- Editing entries.
- Deleting entries.
- Journal titles.
- Journal body content.
- Entry dates.
- Mood selection.
- Photo attachments.
- Save feedback.

### Mood selector

Provide five mood options represented by emojis.

Keep the mood selector above the journal text editor.

### Search

Support searching journal entries by:

- Title.
- Content.
- Date.

Search must retrieve the user's Firebase data.

### Settings

Preserve existing settings and account-related functionality.

Add appropriate account controls, including:

- Account information.
- Sign-out.
- Delete account.

Do not remove existing features simply because the backend is changing.

---

## 14. Design System

Maintain DayTrace's existing visual identity.

### Colour palette

| Purpose | Colour |
|---|---|
| Primary | `#C96F43` |
| Primary dark | `#A95431` |
| Primary light | `#F0C5AA` |
| Background | `#FAF6F0` |
| Surface | `#FFFDF9` |
| Secondary surface | `#F3ECE3` |
| Main text | `#332A25` |
| Secondary text | `#88796F` |
| Muted text | `#AA9C91` |
| Border | `#E9DED2` |
| Success | `#64866A` |
| Error | `#C75B52` |

### Typography

Use Poppins throughout the application where already configured.

### Visual principles

- Minimalist.
- Warm and cozy.
- Premium Apple-inspired appearance.
- Generous spacing.
- Rounded surfaces.
- Restrained glassmorphism.
- Consistent typography.
- Subtle animations.
- Clear visual hierarchy.

Authentication screens must feel like a natural part of DayTrace rather than a separate application.

---

## 15. Error Handling and User Experience

Handle common Firebase errors with understandable messages.

Examples:

- Incorrect password.
- Email already registered.
- Invalid email.
- Network unavailable.
- Google authentication cancelled.
- Permission denied.
- Photo upload failed.
- Journal save failed.
- Account deletion failed.

Do not expose raw Firebase error messages directly to users.

Use loading indicators and disable relevant buttons while requests are processing.

Prevent accidental duplicate actions.

---

## 16. Development Workflow

Before implementing:

1. Inspect the existing repository.
2. Understand the current folder structure.
3. Identify existing authentication, database and storage code.
4. Identify all screens and existing functionality.
5. Review installed dependencies.
6. Determine which components can be reused.
7. Plan the Firebase integration around the existing architecture.

Then implement the changes in a structured manner.

### Important implementation rules

- Do not unnecessarily rewrite the application.
- Do not remove existing features.
- Do not introduce Supabase.
- Do not introduce SQLite as a new journal backend.
- Do not migrate existing local journal entries.
- Do not implement guest mode.
- Do not implement offline-first synchronization.
- Do not hardcode credentials.
- Do not weaken Firebase security rules for convenience.
- Do not leave major functionality as placeholder screens.
- Keep code clean and maintainable.

Implement the actual functionality rather than merely creating UI mockups.

---

## 17. Manual Firebase Setup Documentation

The developer must provide clear instructions for setting up Firebase.

Include:

1. Creating a Firebase project.
2. Registering the Expo application.
3. Enabling Google Authentication.
4. Enabling Email/Password Authentication.
5. Configuring Google OAuth credentials and required Expo/native redirect settings.
6. Creating a Cloud Firestore database.
7. Configuring Firebase Storage.
8. Setting up Firestore Security Rules.
9. Setting up Storage Security Rules.
10. Configuring required environment variables.
11. Deploying any required Firebase indexes or Cloud Functions.

Do not assume Firebase has already been configured.

Clearly identify which steps require manual action in the Firebase Console.

Do not fabricate project IDs, credentials or configuration values.

---

## 18. Final Objective

The final application should be the existing DayTrace experience powered by Firebase.

Users should be able to:

1. Register or sign in using Google or email/password.
2. Access the application immediately without email verification.
3. Create and manage journal entries.
4. Attach compressed photos.
5. Search their journal.
6. View their memories and daily overview.
7. Access their account from multiple devices.
8. Sign out with private local data cleared.
9. Permanently delete their account and associated data.

The result must be a functional, secure, polished Firebase-backed journaling application.

**Prioritize correctness, data security, maintainability and a consistent user experience.**