# Firebase setup for DayTrace

DayTrace stores accounts in **Firebase Authentication**, journal entries and
preferences in **Cloud Firestore**, and journal photos in **Firebase Storage**.
This guide takes a fresh Firebase project to a working, per-account journal.

Everything below happens in the Firebase Console, in your local `.env`, or
through the Firebase CLI. The repository contains **no** project IDs, API keys or
credentials, and the app never uses the Admin SDK.

> **Time:** about 15–20 minutes the first time.
> **Cost:** the free Spark plan covers Authentication and Firestore. Firebase
> Storage may require the Blaze plan on newer projects.
>
> DayTrace uses **email and password only**. There are no OAuth clients, no
> SHA-1 fingerprints and no Google sign-in setup.

---

## 0. Prerequisites

- Node.js 20+ and npm.
- The repository installed (`npm install`).
- A Google account.
- Expo Go on your phone, or a browser for the web build.
- Optional, for the security-rule tests: Java 11 or newer (the Firebase
  emulator uses it).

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

If any of the six values are missing, DayTrace shows a "Firebase is not
configured" message instead of crashing.

---

## 3. Enable Email/Password authentication

1. Firebase Console → **Build** → **Authentication**.
2. **Get started** if prompted.
3. Open the **Sign-in method** tab → **Email/Password** → **Enable** → **Save**.

That is the only provider DayTrace uses. Leave every other provider disabled.

Email verification is intentionally **not** required: people can write
immediately after registering.

---

## 4. Create Cloud Firestore

1. **Build** → **Firestore Database** → **Create database**.
2. Choose **Production mode** (rules are deployed in step 6).
3. Pick the region closest to your users. This cannot be changed later.

DayTrace writes this shape:

```text
users/{uid}                                  profile document
users/{uid}/settings/preferences             theme preference
users/{uid}/entries/{entryId}                one journal entry
```

Profile document fields:

```text
email, displayName, firstName, lastName, photoURL, createdAt, updatedAt
```

Entry document fields:

```text
title, content, entryDate ("YYYY-MM-DD"), category, mood, promptId,
photos[] ({ id, storagePath, url, createdAt }), createdAt, updatedAt
```

Everything is written by the signed-in client and every path starts with the
user's own UID. There is no global entries collection.

DayTrace only uses queries that Firestore indexes automatically (single-field
filters and orderings), so no composite index has to be created by hand.
`firestore.indexes.json` is intentionally empty.

---

## 5. Create Storage

1. **Build** → **Storage** → **Get started**.
2. Use the same region as Firestore if asked.
3. If Firebase asks you to upgrade to Blaze, do so — normal journal usage stays
   inside the free tier.

Photos are stored as:

```text
users/{uid}/journal/{entryId}/{photoId}.jpg
```

Photos are resized to at most 1600 px and recompressed to JPEG before upload.
The entry document stores the object path **and** the download URL, so rendering
the journal does not need an extra Storage round-trip per photo.

---

## 6. Deploy the security rules

The repository is the source of truth:

| File                     | Purpose                                                            |
| ------------------------ | ------------------------------------------------------------------ |
| `firestore.rules`        | Owner-only access, entry shape validation, last-write-wins updates |
| `storage.rules`          | Owner-only journal photos, image types only, 5 MB maximum          |
| `firestore.indexes.json` | Intentionally empty: no composite index is required                |
| `firebase.json`          | Tells the CLI which files to deploy and which emulator ports to use |

Deploy with the Firebase CLI (no extra dependency needed):

```bash
npx firebase-tools login
npx firebase-tools use --add        # pick your project, then give it an alias
npx firebase-tools deploy --only firestore:rules
npx firebase-tools deploy --only storage
```

Or deploy everything at once:

```bash
npx firebase-tools deploy --only firestore:rules,storage
```

`npx firebase-tools use --add` writes `.firebaserc` locally; it contains only
the project ID.

You can also paste the rule files into the console editors (Firestore →
**Rules**, Storage → **Rules**) and press **Publish**, but use the CLI so the
repository stays authoritative.

### What the rules enforce

- Every read and write requires a signed-in user, and the `{userId}` path
  segment must equal `request.auth.uid`.
- Journal entries must have the expected types and limits (title ≤ 200,
  content ≤ 100 000, at most 10 photos, known moods and categories).
- An edit may not change `createdAt` and may not carry an `updatedAt` older than
  the stored one, which gives last-write-wins semantics.
- Storage uploads must be images (`jpeg`, `png`, `webp`, `heic`, `heif`) and at
  most 5 MB. Listing is allowed only inside the owner's `journal` prefix so
  account deletion can enumerate every object.
- Every other Firestore path and Storage object is denied.

---

## 7. Run the app

No native build is required — everything DayTrace uses is JavaScript.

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

## 8. Verify the setup with two accounts

Run this once against your real project. It exercises authentication, data
isolation, photos, preferences and account deletion.

### Account A

1. Register `alice@example.com` / a password of 8+ characters. Home appears
   without any verification step.
2. Create an entry with a title, body, a mood and one photo.
3. Wait for the upload progress to finish, then reopen the entry and confirm the
   photo renders.
4. Switch Settings → Appearance to **Dark**. The theme changes immediately.
5. Fully close and reopen the app. You stay signed in and the theme is still
   dark.
6. In the Firebase Console:
   - Firestore → `users/{uidA}/entries` contains the entry.
   - Firestore → `users/{uidA}/settings/preferences` has `theme: "dark"`.
   - Storage → `users/{uidA}/journal/{entryId}` contains one `.jpg`.

### Account B

7. Settings → **Sign out**. You return to the login screen and no entry from
   Account A flashes on screen.
8. Register `bob@example.com`. Home is empty, the theme falls back to System,
   and search/journal show nothing from Account A.
9. Create Bob's own entry. Confirm the journal only lists Bob's entry.

### Isolation checks

10. Sign back in as Alice. Her entry, photo and dark theme return.
11. While signed in as Alice, open the Firebase Console and copy Bob's UID. In
    Firestore, manually read `users/{uidB}/entries` — **do not** create data
    there by hand; this is only to confirm the two trees are separate.
12. Optional: Firestore → **Rules** → **Rules Playground**. Run a `get` on
    `users/{uidB}/entries/{entryId}` with authentication UID set to Alice's UID.
    It must be denied.

### Deletion

13. Sign in as Bob. Settings → **Delete account** → enter Bob's password.
14. After the app returns to the login screen, confirm in the console that:
    - `users/{uidB}` is gone,
    - `users/{uidB}/entries` is empty or gone,
    - `users/{uidB}/settings/preferences` is gone,
    - `users/{uidB}/journal/**` has no objects,
    - Authentication → Users no longer lists Bob.
15. Confirm Alice's data is untouched.

### Automated rule tests (optional)

The same two-account guarantees are covered by emulator tests:

```bash
npm run test:rules
```

This downloads the Firebase emulators on first run and needs Java. It checks
that Alice can read and write her own documents and photos, that Bob cannot read,
write, list or delete them, that unauthenticated requests fail, that invalid
entry shapes are rejected, and that stale `updatedAt` edits are rejected.

Unit tests (no emulator) run with:

```bash
npm test
```

---

## 9. Troubleshooting

| Symptom                                         | Likely cause / fix                                                                                                 |
| ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| "Firebase is not configured" message            | `.env` missing values, or the dev server was not restarted. Run `npx expo start --clear`.                          |
| `auth/operation-not-allowed`                    | The Email/Password provider is not enabled (step 3).                                                               |
| `auth/invalid-api-key`                          | The API key does not belong to the configured project, or an API restriction blocks Identity Toolkit.              |
| `auth/unauthorized-domain` on web               | Add the domain under Authentication → Settings → Authorized domains.                                               |
| `auth/email-already-in-use`                     | That address already has an account; use **Sign in** or **Forgot password?** instead.                              |
| `auth/weak-password`                            | Firebase requires at least 6 characters; DayTrace asks for 8.                                                      |
| `auth/network-request-failed`                   | Device is offline, or the emulator has no network/DNS.                                                             |
| Password reset email never arrives              | Check spam, and confirm the address was typed correctly. Firebase does not reveal whether an account exists.       |
| "DayTrace couldn't access that data"            | Rules are not deployed, the app points at another project, or the signed-in UID does not own the path.             |
| "You're offline" on every action                | The device reports no connection. Reconnect and retry; no data was written.                                        |
| Home shows "needs a moment longer"              | Firestore rejected a query. Check the app points at the right project, then sign out and in again.                  |
| Photo upload fails with a Storage message       | Storage is not enabled, `storage.rules` is not deployed, or the file exceeds 5 MB / is not an allowed image type.   |
| "Delete account" refuses the password           | Firebase requires a recent login. Re-enter the account's current password; if it was changed elsewhere, sign in again. |
| Rules deployment is denied                      | You are not Owner/Editor on the project, or the CLI is authenticated to another account (`npx firebase-tools logout` then `login`). |
| `storage` deploy fails with "bucket does not exist" | Storage was not created (step 5). Deploy only `firestore:rules`, or enable Storage first.                     |

---

## 10. What DayTrace does today

Implemented and cloud-backed:

- Firebase Authentication with email/password, persisted sessions, route gating,
  password reset and friendly error messages.
- Journal create, edit, delete, read by date, streak calculation and most recent
  memory — all in `users/{uid}/entries`.
- Mood per entry, categories, prompts and photo attachments.
- Photo compression, upload progress, rollback of uploaded objects when a save
  fails, and deletion of removed photos from Storage.
- Per-account theme preference in Firestore, with a per-UID local cache so the
  right theme appears instantly on the next launch.
- Profile sync (`users/{uid}`), sign-out with local cache clearing, and account
  deletion with password confirmation.
- Firestore and Storage rules in the repository.

Intentional limitations:

- **Online only.** Reads happen when a screen regains focus or on pull-to-refresh.
  There is no offline queue and no background sync. Cloud operations check the
  connection first, so an offline device shows a clear message instead of a
  spinner that never ends.
- **No migration of old local entries.** Earlier builds kept journal entries in
  Expo SQLite. Those files are left untouched on devices but are no longer read
  or written. There is no import tool.
- **Search is still a placeholder.** It does not query Firestore yet.
- **Account deletion runs on the client.** It deletes Storage, then entry
  documents in batches, then settings and the profile, and finally the Auth
  account. It is retry-safe: the Auth account is removed last, so a failure part
  way through leaves a signed-in account whose data can be cleaned up by running
  deletion again. No Admin SDK or Cloud Function is used.
- **A stale photo object can outlive an edit** if its Storage deletion fails
  after the Firestore write succeeded. That is logged, cannot be reached from the
  UI, and is removed by account deletion.
- One account with a very large journal (tens of thousands of entries) will load
  all entry dates for the calendar and streak; pagination is not implemented.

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
- Signing out clears Firebase's persisted session, the per-account theme cache
  and the image cache, so one account's data does not appear for the next.
