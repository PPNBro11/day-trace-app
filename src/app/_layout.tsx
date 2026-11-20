import "../global.css";

import { useEffect } from "react";
import { Platform } from "react-native";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import {
  useFonts,
  Poppins_400Regular,
  Poppins_500Medium,
  Poppins_600SemiBold,
  Poppins_700Bold,
  Poppins_800ExtraBold,
} from "@expo-google-fonts/poppins";

import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { discardAllDraftSessions } from "@/services/attachmentService";
import { ThemeProvider, useTheme } from "@/theme/ThemeProvider";

SplashScreen.preventAutoHideAsync().catch(() => {});

function AppNavigator() {
  const [fontsLoaded] = useFonts({
    Poppins_400Regular,
    Poppins_500Medium,
    Poppins_600SemiBold,
    Poppins_700Bold,
    Poppins_800ExtraBold,
  });
  const { ready, statusBarStyle } = useTheme();
  const { user, initializing } = useAuth();
  const appReady = fontsLoaded && ready && !initializing;
  const isSignedIn = user !== null;

  useEffect(() => {
    if (appReady) {
      SplashScreen.hideAsync().catch(() => {});
    }
  }, [appReady]);

  useEffect(() => {
    if (!appReady || Platform.OS === "web") {
      return;
    }

    discardAllDraftSessions();
  }, [appReady]);

  if (!appReady) {
    return null;
  }

  return (
    <SafeAreaProvider>
      <StatusBar style={statusBarStyle} />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Protected guard={isSignedIn}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="entry/new" />
          <Stack.Screen name="entry/[id]" />
          <Stack.Screen name="entry/edit/[id]" />
        </Stack.Protected>

        <Stack.Protected guard={!isSignedIn}>
          <Stack.Screen name="(auth)" />
        </Stack.Protected>

        <Stack.Screen name="index" />
      </Stack>
    </SafeAreaProvider>
  );
}

export default function RootLayout() {
  // AuthProvider must sit outside ThemeProvider so the theme can follow the
  // signed-in account and reset when the account changes.
  return (
    <AuthProvider>
      <ThemeProvider>
        <AppNavigator />
      </ThemeProvider>
    </AuthProvider>
  );
}
