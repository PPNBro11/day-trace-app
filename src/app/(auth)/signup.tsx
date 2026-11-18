import { useCallback, useRef, useState } from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  type TextInputInstance,
} from "react-native";
import { useRouter, type Href } from "expo-router";
import ChevronLeft from "lucide-react-native/icons/chevron-left";

import { AuthBanner } from "@/components/auth/AuthBanner";
import { AuthField } from "@/components/auth/AuthField";
import { AuthFooter } from "@/components/auth/AuthFooter";
import { AuthScreen } from "@/components/auth/AuthScreen";
import { AuthSubmitButton } from "@/components/auth/AuthSubmitButton";
import { useAuth } from "@/contexts/AuthContext";
import { firebaseSetupMessage } from "@/lib/firebase";
import { describeAuthError } from "@/services/auth/authErrors";
import { signUpWithEmail } from "@/services/auth/authService";
import { typography } from "@/theme/tokens";
import { useTheme } from "@/theme/ThemeProvider";
import {
  validateEmail,
  validateFirstName,
  validateLastName,
  validatePassword,
} from "@/utils/authValidation";

type FieldErrors = {
  firstName: string | null;
  lastName: string | null;
  email: string | null;
  password: string | null;
};

const NO_ERRORS: FieldErrors = {
  firstName: null,
  lastName: null,
  email: null,
  password: null,
};

export default function SignUpScreen() {
  const router = useRouter();
  const { colors, shadows } = useTheme();
  const { isConfigured } = useAuth();
  const lastNameRef = useRef<TextInputInstance>(null);
  const emailRef = useRef<TextInputInstance>(null);
  const passwordRef = useRef<TextInputInstance>(null);

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<FieldErrors>(NO_ERRORS);
  const [formError, setFormError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  // NativeWind's native interop drops a function `style` on Pressable, so the
  // pressed look is tracked with state and passed as a plain style array.
  const [backPressed, setBackPressed] = useState(false);

  const clearError = useCallback((field: keyof FieldErrors) => {
    setErrors((current) =>
      current[field] === null ? current : { ...current, [field]: null },
    );
    setFormError(null);
  }, []);

  const goToLogin = useCallback(() => {
    if (router.canGoBack()) {
      router.back();
      return;
    }

    router.replace("/(auth)/login" as Href);
  }, [router]);

  const handleSubmit = useCallback(async () => {
    if (busy || !isConfigured) {
      return;
    }

    const nextErrors: FieldErrors = {
      firstName: validateFirstName(firstName),
      lastName: validateLastName(lastName),
      email: validateEmail(email),
      password: validatePassword(password),
    };

    setErrors(nextErrors);
    setFormError(null);

    if (Object.values(nextErrors).some(Boolean)) {
      return;
    }

    setBusy(true);

    try {
      await signUpWithEmail({ firstName, lastName, email, password });
      // The protected route guard moves the new user straight to Home; email
      // verification is intentionally not required.
    } catch (error) {
      setFormError(
        describeAuthError(
          error,
          "We couldn't create your account. Please try again.",
        ),
      );
    } finally {
      setBusy(false);
    }
  }, [busy, email, firstName, isConfigured, lastName, password]);

  const banners = [
    !isConfigured ? firebaseSetupMessage : null,
    formError,
  ].filter((message): message is string => Boolean(message));

  return (
    <AuthScreen
      topPadding={8}
      footer={
        <AuthFooter
          prompt="Already have an account?"
          actionLabel="Sign in"
          onPress={goToLogin}
        />
      }
    >
      <Pressable
        onPress={goToLogin}
        onPressIn={() => setBackPressed(true)}
        onPressOut={() => setBackPressed(false)}
        accessibilityRole="button"
        accessibilityLabel="Go back to sign in"
        style={[
          styles.backButton,
          shadows.card,
          { backgroundColor: colors.surface.elevated },
          backPressed && styles.pressed,
        ]}
      >
        <ChevronLeft color={colors.content.primary} size={22} strokeWidth={2} />
      </Pressable>

      <Text style={[styles.title, { color: colors.content.primary }]}>
        Create your account
      </Text>
      <Text style={[styles.subtitle, { color: colors.content.secondary }]}>
        Start keeping the moments that matter.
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
          <View style={styles.nameRow}>
            <View style={styles.nameField}>
              <AuthField
                label="First name"
                value={firstName}
                onChangeText={(value) => {
                  setFirstName(value);
                  clearError("firstName");
                }}
                placeholder="Ava"
                autoComplete="given-name"
                textContentType="givenName"
                autoCapitalize="words"
                returnKeyType="next"
                onSubmitEditing={() => lastNameRef.current?.focus()}
                error={errors.firstName}
                editable={!busy}
              />
            </View>

            <View style={styles.nameField}>
              <AuthField
                label="Last name"
                value={lastName}
                onChangeText={(value) => {
                  setLastName(value);
                  clearError("lastName");
                }}
                placeholder="Lim"
                inputRef={lastNameRef}
                autoComplete="family-name"
                textContentType="familyName"
                autoCapitalize="words"
                returnKeyType="next"
                onSubmitEditing={() => emailRef.current?.focus()}
                error={errors.lastName}
                editable={!busy}
              />
            </View>
          </View>

          <AuthField
            label="Email"
            value={email}
            onChangeText={(value) => {
              setEmail(value);
              clearError("email");
            }}
            placeholder="you@example.com"
            inputRef={emailRef}
            keyboardType="email-address"
            autoComplete="email"
            textContentType="emailAddress"
            returnKeyType="next"
            onSubmitEditing={() => passwordRef.current?.focus()}
            error={errors.email}
            editable={!busy}
          />

          <AuthField
            label="Password"
            value={password}
            onChangeText={(value) => {
              setPassword(value);
              clearError("password");
            }}
            placeholder="At least 8 characters"
            secure
            inputRef={passwordRef}
            autoComplete="new-password"
            textContentType="newPassword"
            returnKeyType="done"
            onSubmitEditing={handleSubmit}
            error={errors.password}
            editable={!busy}
          />
        </View>

        <AuthSubmitButton
          label="Create account"
          onPress={handleSubmit}
          loading={busy}
          disabled={!isConfigured}
          accessibilityHint="Creates your DayTrace account and signs you in"
          style={styles.submit}
        />

        <Text style={[styles.terms, { color: colors.content.secondary }]}>
          By continuing, you agree to our{" "}
          <Text style={[styles.termsLink, { color: colors.accent.text }]}>
            Terms
          </Text>{" "}
          and{" "}
          <Text style={[styles.termsLink, { color: colors.accent.text }]}>
            Privacy Policy
          </Text>
          .
        </Text>
      </View>
    </AuthScreen>
  );
}

const styles = StyleSheet.create({
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  pressed: {
    opacity: 0.7,
  },
  title: {
    marginTop: 14,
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
    marginTop: 18,
  },
  banners: {
    gap: 12,
    marginBottom: 16,
  },
  fields: {
    gap: 14,
  },
  nameRow: {
    flexDirection: "row",
    gap: 14,
  },
  nameField: {
    flex: 1,
    minWidth: 0,
  },
  submit: {
    marginTop: 24,
  },
  terms: {
    alignSelf: "center",
    maxWidth: 320,
    marginTop: 14,
    textAlign: "center",
    fontFamily: typography.families.body,
    fontSize: 12,
    lineHeight: 18,
    includeFontPadding: false,
  },
  termsLink: {
    fontFamily: typography.families.heading,
  },
});
