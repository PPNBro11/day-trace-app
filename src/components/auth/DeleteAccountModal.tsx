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
import X from "lucide-react-native/icons/x";

import { AuthBanner } from "@/components/auth/AuthBanner";
import { AuthField } from "@/components/auth/AuthField";
import { PrimaryButton } from "@/components/auth/PrimaryButton";
import { describeAuthError } from "@/services/auth/authErrors";
import { deleteAccountAndData } from "@/services/auth/authService";
import { describeFirestoreError } from "@/services/firestore/firestoreErrors";
import { PhotoStorageError } from "@/services/storage/photoService";
import { typography } from "@/theme/tokens";
import { useTheme } from "@/theme/ThemeProvider";
import { validateLoginPassword } from "@/utils/authValidation";

type DeleteAccountModalProps = {
  visible: boolean;
  email: string | null;
  onClose: () => void;
};

export function DeleteAccountModal(props: DeleteAccountModalProps) {
  if (!props.visible) {
    return null;
  }

  return (
    <DeleteAccountDialog email={props.email} onClose={props.onClose} />
  );
}

function DeleteAccountDialog({
  email,
  onClose,
}: Omit<DeleteAccountModalProps, "visible">) {
  const { colors, scheme, shadows } = useTheme();
  const [password, setPassword] = useState("");
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [closePressed, setClosePressed] = useState(false);

  const handleDelete = async () => {
    if (deleting) {
      return;
    }

    const validationError = validateLoginPassword(password);

    if (validationError) {
      setFieldError(validationError);
      return;
    }

    setFieldError(null);
    setFormError(null);
    setDeleting(true);

    try {
      await deleteAccountAndData(password);
      // The auth listener removes the app from this screen once the account
      // no longer exists.
    } catch (error) {
      setFormError(
        error instanceof PhotoStorageError
          ? error.message
          : describeAuthError(
              error,
              describeFirestoreError(
                error,
                "We couldn't finish deleting your account. Your data is still here, so you can safely try again.",
              ),
            ),
      );
      setDeleting(false);
    }
  };

  return (
    <Modal
      visible
      transparent
      animationType="fade"
      onRequestClose={() => {
        if (!deleting) {
          onClose();
        }
      }}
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
                scheme === "dark"
                  ? "rgba(0, 0, 0, 0.62)"
                  : "rgba(0, 0, 0, 0.35)",
            },
          ]}
          onPress={deleting ? undefined : onClose}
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
              <Text style={[styles.title, { color: colors.content.primary }]}>
                Delete your account?
              </Text>
              <Pressable
                onPress={onClose}
                disabled={deleting}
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

            <Text style={[styles.description, { color: colors.content.secondary }]}>
              This permanently deletes{" "}
              <Text style={{ color: colors.content.primary }}>
                {email ?? "your account"}
              </Text>
              , every journal entry, every photo and your settings. This cannot
              be undone.
            </Text>

            {formError ? (
              <View style={styles.banner}>
                <AuthBanner message={formError} />
              </View>
            ) : null}

            <View style={styles.field}>
              <AuthField
                label="Confirm with your password"
                value={password}
                onChangeText={(value) => {
                  setPassword(value);

                  if (fieldError) {
                    setFieldError(null);
                  }

                  if (formError) {
                    setFormError(null);
                  }
                }}
                placeholder="Your password"
                secure
                autoComplete="current-password"
                textContentType="password"
                returnKeyType="done"
                onSubmitEditing={handleDelete}
                error={fieldError}
                editable={!deleting}
                autoFocus
              />
            </View>

            <PrimaryButton
              label="Delete account"
              onPress={handleDelete}
              loading={deleting}
              style={[
                styles.submit,
                { backgroundColor: colors.error, shadowColor: colors.error },
              ]}
            />

            <Pressable
              onPress={onClose}
              disabled={deleting}
              accessibilityRole="button"
              accessibilityLabel="Keep my account"
              className="mt-md min-h-[44px] items-center justify-center"
            >
              <Text
                style={[styles.cancel, { color: colors.content.secondary }]}
              >
                Keep my account
              </Text>
            </Pressable>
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
  cancel: {
    fontFamily: typography.families.heading,
    fontSize: 14,
    lineHeight: 20,
    includeFontPadding: false,
  },
});
