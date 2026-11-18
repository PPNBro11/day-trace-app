import type { ReactNode } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useTheme } from "@/theme/ThemeProvider";

const MAX_CONTENT_WIDTH = 480;

type AuthScreenProps = {
  /** Scrollable content: logo, headings and form fields. */
  children: ReactNode;
  /**
   * Optional primary submit button rendered in the pinned bottom area. Screens
   * that place their submit button in the form content can omit it.
   */
  action?: ReactNode;
  /** Optional line under the action, such as the terms notice. */
  actionNote?: ReactNode;
  footer: ReactNode;
  topPadding?: number;
};

/**
 * Shared shell for the authentication screens. It keeps the content clear of
 * the notch and the keyboard, centres the column on tablets and the web, and
 * keeps the submit button visible while the user types.
 */
export function AuthScreen({
  children,
  action,
  actionNote,
  footer,
  topPadding = 16,
}: AuthScreenProps) {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={styles.flex}
      >
        <ScrollView
          style={styles.flex}
          contentContainerStyle={[
            styles.content,
            { paddingTop: insets.top + topPadding },
          ]}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="interactive"
          bounces={false}
          contentInsetAdjustmentBehavior="never"
        >
          <View style={styles.column}>{children}</View>
        </ScrollView>

        <View
          style={[
            styles.actions,
            { paddingBottom: Math.max(insets.bottom, 16) },
          ]}
        >
          <View style={styles.column}>
            {action}
            {actionNote ? (
              <View style={styles.actionNote}>{actionNote}</View>
            ) : null}
            <View style={styles.footer}>{footer}</View>
          </View>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingBottom: 24,
  },
  column: {
    width: "100%",
    maxWidth: MAX_CONTENT_WIDTH,
    alignSelf: "center",
  },
  actions: {
    paddingHorizontal: 24,
    paddingTop: 12,
  },
  actionNote: {
    marginTop: 12,
  },
  footer: {
    marginTop: 4,
  },
});
