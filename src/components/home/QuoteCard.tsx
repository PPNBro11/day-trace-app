import { useEffect, type ReactNode } from "react";
import {
  Animated,
  Platform,
  StyleSheet,
  Text,
  View,
  useAnimatedValue,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import { BlurView } from "expo-blur";
import { useReducedMotion } from "react-native-reanimated";

import { HillsScene } from "@/components/home/HillsScene";
import type { Quote } from "@/constants/quotes";
import { useTheme } from "@/theme/ThemeProvider";
import { radius, spacing, typography } from "@/theme/tokens";

/** Roughly how long the quote text takes to fade in when it changes. */
export const QUOTE_FADE_DURATION_MS = 200;

type QuoteCardProps = {
  quote: Quote | null;
};

type FrostedSurfaceProps = {
  borderRadius: number;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
};

function FrostedSurface({
  borderRadius,
  style,
  children,
}: FrostedSurfaceProps) {
  const { colors, blurTint } = useTheme();

  return (
    <View
      style={[
        styles.frosted,
        { borderRadius, borderColor: colors.glass.borderStrong },
        style,
      ]}
    >
      {Platform.OS !== "android" ? (
        <BlurView
          tint={blurTint}
          intensity={45}
          pointerEvents="none"
          style={StyleSheet.absoluteFill}
        />
      ) : null}
      <View
        pointerEvents="none"
        style={[
          StyleSheet.absoluteFill,
          { backgroundColor: colors.glass.tint, opacity: colors.glass.opacity },
        ]}
      />
      {children}
    </View>
  );
}

export function QuoteCard({ quote }: QuoteCardProps) {
  const { colors } = useTheme();
  const reduceMotion = useReducedMotion();
  const opacity = useAnimatedValue(1);
  const quoteId = quote?.id ?? null;

  useEffect(() => {
    if (!quoteId) {
      return;
    }

    if (reduceMotion) {
      opacity.setValue(1);
      return;
    }

    opacity.setValue(0);
    const animation = Animated.timing(opacity, {
      toValue: 1,
      duration: QUOTE_FADE_DURATION_MS,
      useNativeDriver: true,
    });
    animation.start();

    return () => {
      animation.stop();
    };
  }, [opacity, quoteId, reduceMotion]);

  return (
    <View
      accessible={quote !== null}
      accessibilityRole="text"
      accessibilityLabel={
        quote ? `Quote: ${quote.text}, by ${quote.author}` : undefined
      }
      style={[styles.card, { backgroundColor: colors.scene.sky }]}
    >
      <View
        pointerEvents="none"
        accessible={false}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={StyleSheet.absoluteFill}
      >
        <HillsScene />
      </View>

      <View style={styles.content}>
        <FrostedSurface borderRadius={radius.pill} style={styles.labelPill}>
          <Text
            style={[styles.labelText, { color: colors.content.primary }]}
            maxFontSizeMultiplier={1.6}
          >
            A quote for you
          </Text>
        </FrostedSurface>

        <View style={styles.spacer} />

        <FrostedSurface borderRadius={radius.xl} style={styles.panel}>
          <Animated.View style={{ opacity }}>
            {quote ? (
              <>
                <Text
                  style={[styles.quoteText, { color: colors.content.primary }]}
                >
                  {quote.text}
                </Text>
                <Text
                  style={[
                    styles.authorText,
                    { color: colors.quotePanel.authorText },
                  ]}
                >
                  {quote.author}
                </Text>
              </>
            ) : null}
          </Animated.View>
        </FrostedSurface>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.xxl,
    overflow: "hidden",
    minHeight: 272,
  },
  content: {
    flex: 1,
    padding: spacing.xl,
  },
  frosted: {
    overflow: "hidden",
    borderWidth: 1,
  },
  labelPill: {
    alignSelf: "flex-start",
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
  },
  labelText: {
    fontFamily: typography.families.semiBold,
    fontSize: 11,
    lineHeight: 16,
    letterSpacing: 1.5,
    textTransform: "uppercase",
    includeFontPadding: false,
  },
  spacer: {
    flex: 1,
    minHeight: spacing.xl,
  },
  panel: {
    minHeight: 124,
    padding: spacing.xl,
  },
  quoteText: {
    fontFamily: typography.families.display,
    fontSize: 18,
    lineHeight: 26,
    includeFontPadding: false,
  },
  authorText: {
    marginTop: spacing.md,
    fontFamily: typography.families.body,
    fontSize: 14,
    lineHeight: 20,
    includeFontPadding: false,
  },
});
