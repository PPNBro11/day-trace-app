import { useState, type RefObject } from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputInstance,
  type TextInputProps,
} from "react-native";
import Eye from "lucide-react-native/icons/eye";
import EyeOff from "lucide-react-native/icons/eye-off";

import { radius, typography } from "@/theme/tokens";
import { useTheme } from "@/theme/ThemeProvider";

type AuthFieldProps = {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
  error?: string | null;
  secure?: boolean;
  inputRef?: RefObject<TextInputInstance | null>;
  onSubmitEditing?: TextInputProps["onSubmitEditing"];
  returnKeyType?: TextInputProps["returnKeyType"];
  keyboardType?: TextInputProps["keyboardType"];
  autoComplete?: TextInputProps["autoComplete"];
  textContentType?: TextInputProps["textContentType"];
  autoCapitalize?: TextInputProps["autoCapitalize"];
  maxLength?: number;
  editable?: boolean;
  autoFocus?: boolean;
};

export function AuthField({
  label,
  value,
  onChangeText,
  placeholder,
  error,
  secure = false,
  inputRef,
  onSubmitEditing,
  returnKeyType = "next",
  keyboardType = "default",
  autoComplete,
  textContentType,
  autoCapitalize = "none",
  maxLength,
  editable = true,
  autoFocus = false,
}: AuthFieldProps) {
  const { colors, keyboardAppearance } = useTheme();
  const [focused, setFocused] = useState(false);
  const [revealed, setRevealed] = useState(false);
  // NativeWind's native interop drops a function `style` on Pressable, so the
  // pressed look is tracked with state and passed as a plain style array.
  const [revealPressed, setRevealPressed] = useState(false);

  const borderColor = error
    ? colors.error
    : focused
      ? colors.primary.DEFAULT
      : colors.border;

  return (
    <View>
      <Text style={[styles.label, { color: colors.content.primary }]}>
        {label}
      </Text>

      <View
        style={[
          styles.field,
          {
            backgroundColor: colors.surface.elevated,
            borderColor,
          },
        ]}
      >
        <TextInput
          ref={inputRef}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={colors.content.secondary}
          secureTextEntry={secure && !revealed}
          keyboardAppearance={keyboardAppearance}
          selectionColor={colors.primary.DEFAULT}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onSubmitEditing={onSubmitEditing}
          returnKeyType={returnKeyType}
          keyboardType={keyboardType}
          autoComplete={autoComplete}
          textContentType={textContentType}
          autoCapitalize={autoCapitalize}
          autoCorrect={false}
          maxLength={maxLength}
          editable={editable}
          autoFocus={autoFocus}
          accessibilityLabel={label}
          accessibilityHint={error ?? undefined}
          style={[
            styles.input,
            { color: colors.content.primary, paddingRight: secure ? 0 : 20 },
          ]}
        />

        {secure ? (
          <Pressable
            onPress={() => setRevealed((current) => !current)}
            onPressIn={() => setRevealPressed(true)}
            onPressOut={() => setRevealPressed(false)}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel={revealed ? "Hide password" : "Show password"}
            style={[styles.trailingButton, revealPressed && styles.pressed]}
          >
            {revealed ? (
              <EyeOff color={colors.content.muted} size={20} strokeWidth={2} />
            ) : (
              <Eye color={colors.content.muted} size={20} strokeWidth={2} />
            )}
          </Pressable>
        ) : null}
      </View>

      {error ? (
        <Text
          accessibilityLiveRegion="polite"
          style={[styles.error, { color: colors.error }]}
        >
          {error}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  label: {
    fontFamily: typography.families.semiBold,
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 6,
    includeFontPadding: false,
  },
  field: {
    height: 52,
    flexDirection: "row",
    alignItems: "center",
    borderRadius: radius.lg,
    borderWidth: 1,
  },
  input: {
    flex: 1,
    height: "100%",
    paddingVertical: 0,
    paddingLeft: 20,
    fontFamily: typography.families.body,
    fontSize: 16,
    includeFontPadding: false,
  },
  trailingButton: {
    width: 44,
    height: 44,
    marginRight: 6,
    alignItems: "center",
    justifyContent: "center",
  },
  pressed: {
    opacity: 0.6,
  },
  error: {
    marginTop: 6,
    fontFamily: typography.families.bodyMedium,
    fontSize: 12,
    lineHeight: 16,
    includeFontPadding: false,
  },
});
