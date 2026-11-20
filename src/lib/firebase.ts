import AsyncStorage from "@react-native-async-storage/async-storage";
import { getApp, getApps, initializeApp, type FirebaseApp } from "firebase/app";
import * as firebaseAuth from "firebase/auth";
import { getAuth, initializeAuth, type Auth, type Persistence } from "firebase/auth";
import { getFirestore, type Firestore } from "firebase/firestore";
import { Platform } from "react-native";

/**
 * Single place where Firebase is initialised. Every feature imports the
 * instances from this module so the app never creates a second Firebase app.
 *
 * The configuration comes from EXPO_PUBLIC_* environment variables. Those are
 * inlined into the client bundle, which is expected for Firebase web app
 * configuration — the security boundary is Firebase Rules, not these values.
 */
const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY ?? "",
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN ?? "",
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID ?? "",
  messagingSenderId:
    process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID ?? "",
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID ?? "",
};

const REQUIRED_FIREBASE_VARIABLES = [
  ["EXPO_PUBLIC_FIREBASE_API_KEY", firebaseConfig.apiKey],
  ["EXPO_PUBLIC_FIREBASE_PROJECT_ID", firebaseConfig.projectId],
  ["EXPO_PUBLIC_FIREBASE_APP_ID", firebaseConfig.appId],
] as const;

export const missingFirebaseVariables = REQUIRED_FIREBASE_VARIABLES.filter(
  ([, value]) => value.length === 0,
).map(([name]) => name);

export const isFirebaseConfigured = missingFirebaseVariables.length === 0;

/**
 * Shown when the developer has not configured Firebase yet. We never invent
 * credentials, and we never crash the whole app because of a missing .env.
 */
export const firebaseSetupMessage = isFirebaseConfigured
  ? null
  : "Firebase is not configured. Add the EXPO_PUBLIC_FIREBASE_* values to your .env file and restart the app.";

type AsyncStorageLike = {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
  removeItem(key: string): Promise<void>;
};

type ReactNativePersistenceGetter = (
  storage: AsyncStorageLike,
) => Persistence;

let app: FirebaseApp | null = null;
let auth: Auth | null = null;
let firestore: Firestore | null = null;

if (isFirebaseConfigured) {
  app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

  try {
    auth = createAuth(app);
  } catch (error) {
    // A misconfigured project should not prevent the auth screens from
    // rendering their explanatory error state.
    console.warn("Could not initialise Firebase Authentication", error);
    auth = null;
  }

  try {
    firestore = getFirestore(app);
  } catch (error) {
    console.warn("Could not initialise Firestore", error);
    firestore = null;
  }
}

function createAuth(firebaseApp: FirebaseApp): Auth {
  if (Platform.OS === "web") {
    return getAuth(firebaseApp);
  }

  const getReactNativePersistence = (
    firebaseAuth as typeof firebaseAuth & {
      getReactNativePersistence?: ReactNativePersistenceGetter;
    }
  ).getReactNativePersistence;

  if (!getReactNativePersistence) {
    // Should not happen with the React Native build of the SDK, but falling
    // back keeps email/password usable instead of crashing.
    return getAuth(firebaseApp);
  }

  try {
    return initializeAuth(firebaseApp, {
      persistence: getReactNativePersistence(AsyncStorage),
    });
  } catch {
    // Fast Refresh can evaluate this module twice; reuse the existing instance.
    return getAuth(firebaseApp);
  }
}

export { app, auth, firestore };
