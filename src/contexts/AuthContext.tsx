import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { onAuthStateChanged, type User } from "firebase/auth";

import { auth, isFirebaseConfigured } from "@/lib/firebase";

type AuthContextValue = {
  /** The signed-in Firebase user, or `null` when signed out. */
  user: User | null;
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

  useEffect(() => {
    if (!auth) {
      return;
    }

    const unsubscribe = onAuthStateChanged(
      auth,
      (nextUser) => {
        setUser(nextUser);
        setInitializing(false);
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
