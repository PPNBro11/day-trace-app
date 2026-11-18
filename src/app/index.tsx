import { Redirect, type Href } from "expo-router";

import { useAuth } from "@/contexts/AuthContext";

/**
 * Entry route. It never renders UI: it forwards to Home for signed-in users and
 * to the Login screen for everyone else.
 */
export default function Index() {
  const { user } = useAuth();
  const target = (user ? "/(tabs)/home" : "/(auth)/login") as Href;

  return <Redirect href={target} />;
}
