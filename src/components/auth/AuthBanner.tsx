import { StyleSheet, Text, View } from "react-native";
import CircleAlert from "lucide-react-native/icons/circle-alert";
import CircleCheck from "lucide-react-native/icons/circle-check";

import { typography } from "@/theme/tokens";
import { useTheme } from "@/theme/ThemeProvider";

type AuthBannerProps = {
  message: string;
  tone?: "error" | "success";
};

export function AuthBanner({ message, tone = "error" }: AuthBannerProps) {
  const { colors } = useTheme();
  const accentColor = tone === "error" ? colors.error : colors.success;
  const Icon = tone === "error" ? CircleAlert : CircleCheck;

  return (
    <View
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
      style={[
        styles.container,
        {
          backgroundColor: `${accentColor}14`,
          borderColor: `${accentColor}33`,
        },
      ]}
    >
      <Icon color={accentColor} size={18} strokeWidth={2} />
      <Text style={[styles.message, { color: accentColor }]}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  message: {
    flex: 1,
    fontFamily: typography.families.bodyMedium,
    fontSize: 13,
    lineHeight: 19,
    includeFontPadding: false,
  },
});
