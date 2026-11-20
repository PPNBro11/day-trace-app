import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { onAuthStateChanged, type User } from "firebase/auth";

import { auth, isFirebaseConfigured } from "@/lib/firebase";
import { ensureUserProfile } from "@/services/user/profileService";

type AuthContextValue = {
  /** The signed-in Firebase user, or `null` when signed out. */
  user: User | null;
  /** The signed-in UID, or `null` when signed out. */
  uid: string | null;
  /** True until Firebase has restored (or rejected) the persisted session. */
  initializing: boolean;
  /** False when the EXPO_PUBLIC_FIREBASE_* variables are missing. */
  isConfigured: boolean;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  // Without a configured Firebase instance there is no session to restore.
  const [initializing, setInitializing] = useState(Boolean(auth));
  const syncedProfileUid = useRef<string | null>(null);

  useEffect(() => {
    if (!auth) {
      return;
    }

    const unsubscribe = onAuthStateChanged(
      auth,
      (nextUser) => {
        setUser(nextUser);
        setInitializing(false);

        if (nextUser) {
          // Refresh the profile once per signed-in session. This is
          // best-effort and never blocks access to the journal.
          if (syncedProfileUid.current !== nextUser.uid) {
            syncedProfileUid.current = nextUser.uid;
            void ensureUserProfile(nextUser);
          }
        } else {
          syncedProfileUid.current = null;
        }
      },
      (error) => {
        console.warn("Could not observe the authentication state", error);
        setUser(null);
        setInitializing(false);
      },
    );

    return unsubscribe;
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      uid: user?.uid ?? null,
      initializing,
      isConfigured: isFirebaseConfigured,
    }),
    [initializing, user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider.");
  }

  return context;
}
