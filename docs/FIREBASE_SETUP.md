# Firebase setup for DayTrace

This guide takes a fresh Firebase project to a working DayTrace sign-in flow:
email/password accounts, session persistence, password reset and the security
rules that keep each account's data private.

Everything here happens in the Firebase Console and your local `.env`. Nothing
is automated by the app, and the repository deliberately contains **no** project
IDs, API keys or credentials.

> **Time:** about 10–15 minutes the first time.
> **Cost:** the free Spark plan is enough for Authentication and Firestore.
> Firebase Storage may require the Blaze plan on newer projects.
>
> DayTrace uses **email and password only**. There are no OAuth clients, no
> SHA-1 fingerprints and no development build to configure.

---

## 0. Prerequisites

- Node.js 20+ and npm.
- The repository installed (`npm install`).
- A Google account.
- The Expo Go app on your phone, or a browser for the web build.

---

## 1. Create the Firebase project

1. Open <https://console.firebase.google.com> and choose **Add project**.
2. Name it (for example `daytrace`). The project ID becomes part of your config,
   so pick something you are happy to keep.
3. Google Analytics is optional; DayTrace does not use it.
4. Wait for the project to be created, then open it.

---

## 2. Register the app and copy the SDK config

DayTrace uses the **Firebase JavaScript SDK** on iOS, Android and web, so the
web app registration is the one you need:

1. Project settings (gear icon) → **General** → **Your apps**.
2. Choose the **Web** platform (`</>`), nickname it `DayTrace`, and register it.
   Do **not** enable Firebase Hosting unless you plan to deploy the web build.
3. Copy the `firebaseConfig` values into your `.env` file.

```bash
cp .env.example .env
```

Then fill in the six values:

| `.env` variable                            | Firebase Console field |
| ------------------------------------------ | ---------------------- |
| `EXPO_PUBLIC_FIREBASE_API_KEY`             | `apiKey`               |
| `EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN`         | `authDomain`           |
| `EXPO_PUBLIC_FIREBASE_PROJECT_ID`          | `projectId`            |
| `EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET`      | `storageBucket`        |
| `EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID` | `messagingSenderId`    |
| `EXPO_PUBLIC_FIREBASE_APP_ID`              | `appId`                |

These values are inlined into the client bundle. That is normal and safe for
Firebase web configuration — they are identifiers, not secrets. Real security
comes from the rules in [step 6](#6-deploy-the-security-rules).

Restart the dev server after editing `.env`:

```bash
npx expo start --clear
```

If any of the three critical values (API key, project ID, app ID) are missing,
the sign-in screens show a "Firebase is not configured" banner instead of
crashing.

---

## 3. Enable Email/Password authentication

1. Firebase Console → **Build** → **Authentication**.
2. **Get started** if prompted.
3. Open the **Sign-in method** tab → **Email/Password** → **Enable** → **Save**.

That is the only provider DayTrace uses. Leave every other provider disabled.

Email verification is intentionally **not** required: DayTrace lets people in
immediately after registration.

---

## 4. Create Firestore

1. **Build** → **Firestore Database** → **Create database**.
2. Choose **Production mode** (rules are deployed in step 6).
3. Pick the region closest to your users. This cannot be changed later.

DayTrace expects this shape:

```text
users/{uid}                       profile: email, displayName, photoURL, timestamps
users/{uid}/entries/{entryId}     title, content, entryDate, createdAt,
                                  updatedAt, mood, photos[]
```

The profile document is written best-effort right after sign-up or sign-in. The
`entries` collection is not written yet — journal entries still live on the
device (see [section 10](#10-what-is-wired-up-today-and-what-is-not)).

---

## 5. Create Storage (needed for the photo rules only)

Skip this section if you only want accounts and the local journal working. The
only thing that needs Storage today is deploying `storage.rules`.

1. **Build** → **Storage** → **Get started**.
2. Use the same region as Firestore if asked.
3. If Firebase asks you to upgrade to Blaze, do so — the free tier still covers
   normal journal usage.

Photos will be stored as:

```text
users/{uid}/journal/{entryId}/{photoId}.jpg
```

---

## 6. Deploy the security rules

The rules live in this repository:

- `firestore.rules` — only the owner can read or write `users/{uid}/**`; entry
  updates must carry a non-decreasing `updatedAt` (last-write-wins).
- `storage.rules` — only the owner can read or write
  `users/{uid}/journal/{entryId}/…`, images only, max 5 MB.
- `firebase.json` — tells the Firebase CLI which files to deploy.

Deploy them with the Firebase CLI (no extra dependency needed):

```bash
npx firebase-tools login
npx firebase-tools use --add        # pick your project, then give it an alias
npx firebase-tools deploy --only firestore:rules
```

If you created Storage in step 5, deploy both at once:

```bash
npx firebase-tools deploy --only firestore:rules,storage
```

`npx firebase-tools use --add` writes `.firebaserc` locally. Commit it if you
want the project alias shared with your team; it contains only the project ID.

You can also paste the rule files into the console editors
(Firestore → **Rules**, Storage → **Rules**) and press **Publish**. Use the CLI
so the repository stays the source of truth.

---

## 7. Run the app

No native build is required — email/password auth is JavaScript only.

```bash
npx expo start          # then scan the QR code with Expo Go
npx expo start --web    # or open the web build
```

Sign up with any email address you control. There is no verification email to
click, so you land on Home immediately.

### Web: authorised domains

1. Authentication → **Settings** → **Authorized domains**.
2. `localhost` is added automatically.
3. Add your production domain (for example `daytrace.app`) before shipping.

Firebase rejects sign-in from domains that are not on this list with
`auth/unauthorized-domain`.

---

## 8. Verify the setup

Run through this list once:

| Check                                   | Expected result                                      |
| --------------------------------------- | ---------------------------------------------------- |
| App starts signed out                   | Login screen appears                                 |
| Register with email/password            | Lands on Home without any email-verification prompt  |
| Kill and reopen the app                 | Still signed in (session persisted via AsyncStorage) |
| **Forgot password?** → send reset link  | Modal confirms, reset email arrives                  |
| Settings → Sign out                     | Returns to Login; reopening stays signed out         |
| Firestore → `users/{uid}`               | A profile document exists with your email            |
| Register a second account               | Its journal and profile are separate from the first  |

The profile document is written best-effort: if Firestore is not enabled yet,
sign-in still succeeds and only a warning is logged.

---

## 9. Troubleshooting

| Symptom                                         | Likely cause / fix                                                                                                 |
| ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| "Firebase is not configured" banner             | `.env` missing values, or the dev server was not restarted. Run `npx expo start --clear`.                          |
| `auth/operation-not-allowed`                    | The Email/Password provider is not enabled (step 3).                                                               |
| `auth/invalid-api-key`                          | The API key does not belong to the configured project, or has an API restriction blocking Identity Toolkit.        |
| `auth/unauthorized-domain` on web               | Add the domain under Authentication → Settings → Authorized domains.                                               |
| `auth/email-already-in-use`                     | That address already has an account; use **Sign in** or **Forgot password?** instead.                              |
| `auth/weak-password`                            | Firebase requires at least 6 characters; DayTrace asks for 8.                                                      |
| `auth/network-request-failed`                   | Device is offline, or the emulator has no network/DNS.                                                             |
| Password reset email never arrives              | Check spam, and confirm the address was typed correctly. Firebase does not reveal whether an account exists.       |
| Firestore permission denied after sign-in       | The rules were not deployed, or the app is talking to a different project than the one in `.env`.                  |
| Rules deployment is denied                      | You are not an Owner/Editor on the project, or the CLI is authenticated to another account (`npx firebase-tools logout` then `login`). |
| `storage` deploy fails with "bucket does not exist" | Storage was not created (step 5). Deploy only `firestore:rules`, or enable Storage first.                      |

---

## 10. What is wired up today, and what is not

Implemented:

- Firebase Authentication with email/password.
- Session persistence through AsyncStorage, with a splash screen while the
  session is restored.
- Route gating: signed-out users can only reach `(auth)`, signed-in users can
  only reach the tabs and entry screens.
- Password reset emails and friendly, mapped error messages.
- Profile document sync (`users/{uid}`), sign-out, and Firestore/Storage rules
  ready to deploy.

Not yet migrated:

- **Journal entries and photos are still stored locally (Expo SQLite and the
  app's local file system).** The Firestore `entries` rules and the Storage
  `journal` rules are ready for the migration, but no screen writes there yet.
  Until that migration happens, journal data is per-device, not per-account.
- Account deletion is not implemented in the UI yet. When it is, it must delete
  Auth, the profile document, every entry and every Storage object before
  reporting success.

Adding a second device currently gives you the same account but an empty
journal — plan the Firestore migration before promising cross-device journals.

---

## 11. Security notes

- Never commit `.env`. It is git-ignored.
- Never ship a Firebase Admin SDK service account, a private key or the
  `firebase-adminsdk` JSON in the app bundle. DayTrace does not use one.
- Never loosen the rules to "make it work". If a rule blocks a legitimate write,
  fix the data shape or the query.
- Firebase web API keys identify a project; they do not grant access. Rules and
  Authentication are the actual boundary.
- Passwords are handled entirely by Firebase Authentication; DayTrace never
  stores or logs them.
