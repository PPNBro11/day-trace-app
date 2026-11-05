import { Easing } from "react-native";
import { useReducedMotion } from "react-native-reanimated";
import { Tabs, type TabsScreenOptions } from "expo-router/js-tabs";
import BookOpen from "lucide-react-native/icons/book-open";
import House from "lucide-react-native/icons/house";
import Search from "lucide-react-native/icons/search";
import Settings from "lucide-react-native/icons/settings";

import { FloatingTabBar } from "@/components/navigation/FloatingTabBar";

const TAB_FADE_DURATION = 240;

export const unstable_settings = {
  initialRouteName: "home",
};

export default function TabsLayout() {
  const reduceMotion = useReducedMotion();

  const screenOptions = {
    headerShown: false,
    animation: reduceMotion ? "none" : "fade",
    transitionSpec: {
      animation: "timing",
      config: {
        duration: TAB_FADE_DURATION,
        easing: Easing.out(Easing.quad),
      },
    },
  } satisfies TabsScreenOptions;

  return (
    <Tabs
      tabBar={(props) => <FloatingTabBar {...props} />}
      screenOptions={screenOptions}
    >
      <Tabs.Screen
        name="home"
        options={{
          title: "Home",
          tabBarIcon: ({ color, size }) => (
            <House color={color} size={size} strokeWidth={2} />
          ),
        }}
      />
      <Tabs.Screen
        name="journal"
        options={{
          title: "Journal",
          tabBarIcon: ({ color, size }) => (
            <BookOpen color={color} size={size} strokeWidth={2} />
          ),
        }}
      />
      <Tabs.Screen
        name="search"
        options={{
          title: "Search",
          tabBarIcon: ({ color, size }) => (
            <Search color={color} size={size} strokeWidth={2} />
          ),
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: "Settings",
          tabBarIcon: ({ color, size }) => (
            <Settings color={color} size={size} strokeWidth={2} />
          ),
        }}
      />
    </Tabs>
  );
}
