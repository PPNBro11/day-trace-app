import { useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  type StyleProp,
  type ViewStyle,
} from "react-native";

import { typography } from "@/theme/tokens";
import { useTheme } from "@/theme/ThemeProvider";

type AuthSubmitButtonProps = {
  label: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  accessibilityHint?: string;
};

/**
 * Full-width pill submit button for the authentication screens.
 *
 * It is intentionally self-contained: fixed height, explicit radius, explicit
 * background/shadow colours and its own label. The screens render it inside the
 * scrollable form content, so it can never be lost by a pinned footer layout.
 */
export function AuthSubmitButton({
  label,
  onPress,
  loading = false,
  disabled = false,
  style,
  accessibilityHint,
}: AuthSubmitButtonProps) {
  const { colors } = useTheme();
  // NativeWind's native interop replaces a *function* `style` on Pressable with
  // an empty object, which wipes every style and leaves the button invisible.
  // Track the pressed state ourselves and keep `style` a plain array instead.
  const [pressed, setPressed] = useState(false);
  const isDisabled = disabled || loading;
  const accent = colors.primary.DEFAULT;

  return (
    <Pressable
      onPress={onPress}
      onPressIn={() => setPressed(true)}
      onPressOut={() => setPressed(false)}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      style={[
        styles.button,
        {
          backgroundColor:
            pressed && !isDisabled ? colors.primary.dark : accent,
          shadowColor: accent,
        },
        isDisabled && styles.disabled,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={colors.content.onPrimary} />
      ) : (
        <Text
          style={[styles.label, { color: colors.content.onPrimary }]}
          numberOfLines={1}
        >
          {label}
        </Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: "100%",
    height: 56,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
    shadowOpacity: 0.3,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 8 },
    elevation: 8,
  },
  label: {
    fontFamily: typography.families.heading,
    fontSize: 16,
    lineHeight: 22,
    includeFontPadding: false,
  },
  disabled: {
    opacity: 0.6,
  },
});
