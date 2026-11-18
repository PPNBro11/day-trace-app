import { useCallback, useRef, useState } from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  type TextInputInstance,
} from "react-native";
import { useRouter, type Href } from "expo-router";

import { AuthBanner } from "@/components/auth/AuthBanner";
import { AuthField } from "@/components/auth/AuthField";
import { AuthFooter } from "@/components/auth/AuthFooter";
import { AuthLogoMark } from "@/components/auth/AuthLogoMark";
import { AuthScreen } from "@/components/auth/AuthScreen";
import { AuthSubmitButton } from "@/components/auth/AuthSubmitButton";
import { ResetPasswordModal } from "@/components/auth/ResetPasswordModal";
import { useAuth } from "@/contexts/AuthContext";
import { firebaseSetupMessage } from "@/lib/firebase";
import { describeAuthError } from "@/services/auth/authErrors";
import { signInWithEmail } from "@/services/auth/authService";
import { typography } from "@/theme/tokens";
import { useTheme } from "@/theme/ThemeProvider";
import { validateEmail, validateLoginPassword } from "@/utils/authValidation";

export default function LoginScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const { isConfigured } = useAuth();
  const passwordRef = useRef<TextInputInstance>(null);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [emailError, setEmailError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [resetVisible, setResetVisible] = useState(false);
  // NativeWind's native interop drops a function `style` on Pressable, so the
  // pressed look is tracked with state and passed as a plain style array.
  const [forgotPressed, setForgotPressed] = useState(false);

  const handleSubmit = useCallback(async () => {
    if (busy || !isConfigured) {
      return;
    }

    const nextEmailError = validateEmail(email);
    const nextPasswordError = validateLoginPassword(password);

    setEmailError(nextEmailError);
    setPasswordError(nextPasswordError);
    setFormError(null);

    if (nextEmailError || nextPasswordError) {
      return;
    }

    setBusy(true);

    try {
      await signInWithEmail(email, password);
      // The protected route guard moves the user to Home as soon as Firebase
      // reports the new session.
    } catch (error) {
      setFormError(
        describeAuthError(
          error,
          "We couldn't sign you in. Please try again.",
        ),
      );
    } finally {
      setBusy(false);
    }
  }, [busy, email, isConfigured, password]);

  const openSignUp = useCallback(() => {
    router.push("/(auth)/signup" as Href);
  }, [router]);

  const banners = [
    !isConfigured ? firebaseSetupMessage : null,
    formError,
  ].filter((message): message is string => Boolean(message));

  return (
    <>
      <AuthScreen
        footer={
          <AuthFooter
            prompt="New to DAYTRACE?"
            actionLabel="Create an account"
            onPress={openSignUp}
          />
        }
      >
        <View style={styles.logo}>
          <AuthLogoMark />
        </View>

        <Text style={[styles.title, { color: colors.content.primary }]}>
          Welcome back
        </Text>
        <Text style={[styles.subtitle, { color: colors.content.secondary }]}>
          Sign in to continue your story.
        </Text>

        <View style={styles.form}>
          {banners.length > 0 ? (
            <View style={styles.banners}>
              {banners.map((message, index) => (
                <AuthBanner key={`${index}-${message}`} message={message} />
              ))}
            </View>
          ) : null}

          <View style={styles.fields}>
            <AuthField
              label="Email"
              value={email}
              onChangeText={(value) => {
                setEmail(value);
                if (emailError) {
                  setEmailError(null);
                }
                if (formError) {
                  setFormError(null);
                }
              }}
              placeholder="you@example.com"
              keyboardType="email-address"
              autoComplete="email"
              textContentType="emailAddress"
              returnKeyType="next"
              onSubmitEditing={() => passwordRef.current?.focus()}
              error={emailError}
              editable={!busy}
            />

            <AuthField
              label="Password"
              value={password}
              onChangeText={(value) => {
                setPassword(value);
                if (passwordError) {
                  setPasswordError(null);
                }
                if (formError) {
                  setFormError(null);
                }
              }}
              placeholder="Your password"
              secure
              inputRef={passwordRef}
              autoComplete="current-password"
              textContentType="password"
              returnKeyType="done"
              onSubmitEditing={handleSubmit}
              error={passwordError}
              editable={!busy}
            />
          </View>

          <Pressable
            onPress={() => setResetVisible(true)}
            onPressIn={() => setForgotPressed(true)}
            onPressOut={() => setForgotPressed(false)}
            disabled={!isConfigured || busy}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel="Forgot password?"
            style={[
              styles.forgot,
              (forgotPressed || !isConfigured) && styles.pressed,
            ]}
          >
            <Text style={[styles.forgotLabel, { color: colors.accent.text }]}>
              Forgot password?
            </Text>
          </Pressable>

          <AuthSubmitButton
            label="Sign in"
            onPress={handleSubmit}
            loading={busy}
            disabled={!isConfigured}
            style={styles.submit}
          />
        </View>
      </AuthScreen>

      <ResetPasswordModal
        visible={resetVisible}
        initialEmail={email}
        onClose={() => setResetVisible(false)}
      />
    </>
  );
}

const styles = StyleSheet.create({
  logo: {
    alignSelf: "flex-start",
  },
  title: {
    marginTop: 26,
    fontFamily: typography.families.displayHeavy,
    fontSize: 34,
    lineHeight: 42,
    letterSpacing: -0.4,
    includeFontPadding: false,
  },
  subtitle: {
    marginTop: 8,
    fontFamily: typography.families.body,
    fontSize: 16,
    lineHeight: 24,
    includeFontPadding: false,
  },
  form: {
    marginTop: 30,
  },
  banners: {
    gap: 12,
    marginBottom: 16,
  },
  fields: {
    gap: 20,
  },
  forgot: {
    alignSelf: "flex-end",
    minHeight: 32,
    justifyContent: "center",
    marginTop: 8,
  },
  forgotLabel: {
    fontFamily: typography.families.heading,
    fontSize: 14,
    lineHeight: 20,
    includeFontPadding: false,
  },
  submit: {
    marginTop: 24,
  },
  pressed: {
    opacity: 0.6,
  },
});
