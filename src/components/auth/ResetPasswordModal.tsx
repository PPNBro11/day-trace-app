import { useState } from "react";
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import CircleCheck from "lucide-react-native/icons/circle-check";
import X from "lucide-react-native/icons/x";

import { AuthBanner } from "@/components/auth/AuthBanner";
import { AuthField } from "@/components/auth/AuthField";
import { PrimaryButton } from "@/components/auth/PrimaryButton";
import { sendPasswordReset } from "@/services/auth/authService";
import { describeAuthError } from "@/services/auth/authErrors";
import { typography } from "@/theme/tokens";
import { useTheme } from "@/theme/ThemeProvider";
import { validateEmail } from "@/utils/authValidation";

type ResetPasswordModalProps = {
  visible: boolean;
  initialEmail: string;
  onClose: () => void;
};

type Status = "idle" | "sending" | "sent";

export function ResetPasswordModal(props: ResetPasswordModalProps) {
  // Mounting a fresh dialog on each open gives it clean state without an effect
  // that would reset it after the first render.
  if (!props.visible) {
    return null;
  }

  return (
    <ResetPasswordDialog
      initialEmail={props.initialEmail}
      onClose={props.onClose}
    />
  );
}

function ResetPasswordDialog({
  initialEmail,
  onClose,
}: Omit<ResetPasswordModalProps, "visible">) {
  const { colors, scheme, shadows } = useTheme();
  const [email, setEmail] = useState(initialEmail);
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [status, setStatus] = useState<Status>("idle");
  // NativeWind's native interop drops a function `style` on Pressable, so the
  // pressed look is tracked with state and passed as a plain style array.
  const [closePressed, setClosePressed] = useState(false);

  const handleSubmit = async () => {
    if (status === "sending") {
      return;
    }

    const validationError = validateEmail(email);

    if (validationError) {
      setFieldError(validationError);
      return;
    }

    setFieldError(null);
    setFormError(null);
    setStatus("sending");

    try {
      await sendPasswordReset(email);
      setStatus("sent");
    } catch (error) {
      setFormError(
        describeAuthError(
          error,
          "We couldn't send the reset email. Please try again.",
        ),
      );
      setStatus("idle");
    }
  };

  return (
    <Modal
      visible
      transparent
      animationType="fade"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={styles.flex}
      >
        <Pressable
          style={[
            styles.backdrop,
            {
              backgroundColor:
                scheme === "dark" ? "rgba(0, 0, 0, 0.62)" : "rgba(0, 0, 0, 0.35)",
            },
          ]}
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel="Close"
        />

        <View style={styles.center} pointerEvents="box-none">
          <View
            accessibilityViewIsModal
            style={[
              styles.card,
              shadows.card,
              {
                backgroundColor: colors.surface.elevated,
                borderColor: colors.border,
              },
            ]}
          >
            <View style={styles.header}>
              <Text
                style={[styles.title, { color: colors.content.primary }]}
              >
                {status === "sent" ? "Check your inbox" : "Reset password"}
              </Text>
              <Pressable
                onPress={onClose}
                onPressIn={() => setClosePressed(true)}
                onPressOut={() => setClosePressed(false)}
                hitSlop={10}
                accessibilityRole="button"
                accessibilityLabel="Close"
                style={[styles.closeButton, closePressed && styles.pressed]}
              >
                <X color={colors.content.secondary} size={20} strokeWidth={2} />
              </Pressable>
            </View>

            {status === "sent" ? (
              <View style={styles.success}>
                <View
                  style={[
                    styles.successIcon,
                    { backgroundColor: `${colors.success}1A` },
                  ]}
                >
                  <CircleCheck
                    color={colors.success}
                    size={30}
                    strokeWidth={2}
                  />
                </View>
                <Text
                  style={[
                    styles.description,
                    { color: colors.content.secondary },
                  ]}
                >
                  If an account exists for{" "}
                  <Text style={{ color: colors.content.primary }}>
                    {email.trim()}
                  </Text>
                  , a reset link is on its way. Check your inbox and spam
                  folder.
                </Text>
                <PrimaryButton
                  label="Done"
                  onPress={onClose}
                  style={styles.submit}
                />
              </View>
            ) : (
              <>
                <Text
                  style={[
                    styles.description,
                    { color: colors.content.secondary },
                  ]}
                >
                  Enter the email you use for DayTrace and we&rsquo;ll send you
                  a link to choose a new password.
                </Text>

                {formError ? (
                  <View style={styles.banner}>
                    <AuthBanner message={formError} />
                  </View>
                ) : null}

                <View style={styles.field}>
                  <AuthField
                    label="Email"
                    value={email}
                    onChangeText={(value) => {
                      setEmail(value);
                      if (fieldError) {
                        setFieldError(null);
                      }
                      if (formError) {
                        setFormError(null);
                      }
                    }}
                    placeholder="you@example.com"
                    keyboardType="email-address"
                    autoComplete="email"
                    textContentType="emailAddress"
                    returnKeyType="send"
                    onSubmitEditing={handleSubmit}
                    error={fieldError}
                    autoFocus
                  />
                </View>

                <PrimaryButton
                  label="Send reset link"
                  onPress={handleSubmit}
                  loading={status === "sending"}
                  style={styles.submit}
                />
              </>
            )}
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  backdrop: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  center: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: 20,
  },
  card: {
    width: "100%",
    maxWidth: 420,
    alignSelf: "center",
    borderRadius: 26,
    borderWidth: 1,
    padding: 24,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  title: {
    flex: 1,
    fontFamily: typography.families.heading,
    fontSize: 22,
    lineHeight: 30,
    includeFontPadding: false,
  },
  closeButton: {
    width: 44,
    height: 44,
    marginRight: -10,
    marginTop: -6,
    alignItems: "center",
    justifyContent: "center",
  },
  pressed: {
    opacity: 0.6,
  },
  description: {
    marginTop: 8,
    fontFamily: typography.families.body,
    fontSize: 14,
    lineHeight: 21,
    includeFontPadding: false,
  },
  banner: {
    marginTop: 16,
  },
  field: {
    marginTop: 20,
  },
  submit: {
    marginTop: 24,
  },
  success: {
    alignItems: "center",
    marginTop: 8,
  },
  successIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 12,
  },
});
