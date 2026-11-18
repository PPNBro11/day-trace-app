import { useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  type StyleProp,
  type ViewStyle,
} from "react-native";

import { shadows, typography } from "@/theme/tokens";
import { useTheme } from "@/theme/ThemeProvider";

type PrimaryButtonProps = {
  label: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  accessibilityHint?: string;
};

export function PrimaryButton({
  label,
  onPress,
  loading = false,
  disabled = false,
  style,
  accessibilityHint,
}: PrimaryButtonProps) {
  const { colors } = useTheme();
  // NativeWind's native interop replaces a *function* `style` on Pressable with
  // an empty object, which wipes every style and leaves the button invisible.
  // Track the pressed state ourselves and keep `style` a plain array instead.
  const [pressed, setPressed] = useState(false);
  const isDisabled = disabled || loading;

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
        shadows.floating,
        {
          backgroundColor:
            pressed && !isDisabled
              ? colors.primary.dark
              : colors.primary.DEFAULT,
          shadowColor: colors.primary.dark,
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
    height: 56,
    borderRadius: 999,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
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
