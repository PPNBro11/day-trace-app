import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { typography } from "@/theme/tokens";
import { useTheme } from "@/theme/ThemeProvider";

type AuthFooterProps = {
  prompt: string;
  actionLabel: string;
  onPress: () => void;
};

export function AuthFooter({ prompt, actionLabel, onPress }: AuthFooterProps) {
  const { colors } = useTheme();
  // NativeWind's native interop drops a function `style` on Pressable, so the
  // pressed look is tracked with state and passed as a plain style array.
  const [pressed, setPressed] = useState(false);

  return (
    <View style={styles.row}>
      <Text style={[styles.prompt, { color: colors.content.secondary }]}>
        {prompt}{" "}
      </Text>
      <Pressable
        onPress={onPress}
        onPressIn={() => setPressed(true)}
        onPressOut={() => setPressed(false)}
        hitSlop={12}
        accessibilityRole="link"
        accessibilityLabel={actionLabel}
        style={pressed ? styles.pressed : undefined}
      >
        <Text style={[styles.action, { color: colors.accent.text }]}>
          {actionLabel}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "center",
    minHeight: 44,
  },
  prompt: {
    fontFamily: typography.families.body,
    fontSize: 14,
    lineHeight: 20,
    includeFontPadding: false,
  },
  action: {
    fontFamily: typography.families.heading,
    fontSize: 14,
    lineHeight: 20,
    includeFontPadding: false,
  },
  pressed: {
    opacity: 0.6,
  },
});
