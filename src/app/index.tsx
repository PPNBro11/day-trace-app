import { useCallback, useRef, useState } from "react";
import {
  FlatList,
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";

import {
  SlideOneIllustration,
  SlideTwoIllustration,
  SlideThreeIllustration,
} from "../components/onboarding/Slides";
import { colors, typography } from "../theme/tokens";

const ILLUSTRATION_ASPECT_RATIO = 800 / 684;
const HORIZONTAL_PADDING = 24;
const MAX_ILLUSTRATION_WIDTH = 342;
const ILLUSTRATION_TOP = 68;
const TEXT_RESERVED_HEIGHT = 210;

const slides = [
  {
    illustration: SlideOneIllustration,
    title: "Your life, in moments.",
    subtitle:
      "Capture the small things as they happen, and let DayTrace keep them for you.",
  },
  {
    illustration: SlideTwoIllustration,
    title: "Little things matter.",
    subtitle:
      "Add a photo, a few words and a moment. Ten seconds is plenty.",
  },
  {
    illustration: SlideThreeIllustration,
    title: "Your week at a glance.",
    subtitle:
      "Revisit your memories and see your week gently come together.",
  },
];

export default function OnboardingScreen() {
  const [index, setIndex] = useState(0);
  const [ctaPressed, setCtaPressed] = useState(false);
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width: windowWidth, height: windowHeight } = useWindowDimensions();
  const listRef = useRef<FlatList>(null);
  const isLast = index === slides.length - 1;

  const footerHeight = insets.bottom + 94;
  const contentWidth = Math.min(
    windowWidth - HORIZONTAL_PADDING * 2,
    MAX_ILLUSTRATION_WIDTH,
  );
  const availableIllustrationHeight =
    windowHeight - footerHeight - ILLUSTRATION_TOP - TEXT_RESERVED_HEIGHT;
  const illustrationWidth = Math.max(
    160,
    Math.min(
      contentWidth,
      availableIllustrationHeight / ILLUSTRATION_ASPECT_RATIO,
    ),
  );

  const finish = useCallback(() => {
    router.replace("/(tabs)/journal");
  }, [router]);

  const advance = useCallback(() => {
    if (isLast) {
      finish();
      return;
    }
    listRef.current?.scrollToIndex({
      index: index + 1,
      animated: true,
    });
    setIndex(index + 1);
  }, [index, isLast, finish]);

  return (
    <View style={styles.root}>
      <StatusBar hidden />

      <FlatList
        ref={listRef}
        style={styles.list}
        data={slides}
        keyExtractor={(_, itemIndex) => String(itemIndex)}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        bounces={false}
        getItemLayout={(_, itemIndex) => ({
          length: windowWidth,
          offset: windowWidth * itemIndex,
          index: itemIndex,
        })}
        onMomentumScrollEnd={(event) => {
          const next = Math.round(
            event.nativeEvent.contentOffset.x /
              event.nativeEvent.layoutMeasurement.width,
          );
          if (next !== index && next >= 0 && next < slides.length) {
            setIndex(next);
          }
        }}
        renderItem={({ item }) => {
          const Illustration = item.illustration;
          return (
            <View style={[styles.slide, { width: windowWidth }]}>
              <View style={styles.illustrationContainer}>
                <Illustration width={illustrationWidth} />
              </View>
              <View style={[styles.textContent, { width: contentWidth }]}>
                <Text style={styles.title}>{item.title}</Text>
                <Text style={styles.subtitle}>{item.subtitle}</Text>
              </View>
            </View>
          );
        }}
      />

      <View
        style={[
          styles.footer,
          { width: windowWidth, paddingHorizontal: HORIZONTAL_PADDING, paddingBottom: insets.bottom + 10 },
        ]}
      >
        <View style={styles.dots}>
          {slides.map((_, dotIndex) => (
            <View
              key={dotIndex}
              style={[
                styles.dot,
                dotIndex === index && styles.dotActive,
              ]}
            />
          ))}
        </View>
        <Pressable
          style={[styles.cta, ctaPressed && styles.ctaPressed]}
          onPressIn={() => setCtaPressed(true)}
          onPressOut={() => setCtaPressed(false)}
          onPress={advance}
          accessibilityRole="button"
          accessibilityLabel={isLast ? "Get started" : "Continue"}
        >
          <Text style={styles.ctaText}>
            {isLast ? "Get started" : "Continue"}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
  list: {
    flex: 1,
  },
  slide: {
    flex: 1,
    paddingTop: ILLUSTRATION_TOP,
  },
  illustrationContainer: {
    alignItems: "center",
  },
  textContent: {
    alignSelf: "center",
    marginTop: 26,
  },
  title: {
    color: colors.content.primary,
    fontFamily: typography.families.display,
    fontSize: 32,
    lineHeight: 40,
    letterSpacing: -0.2,
    maxWidth: 342,
    includeFontPadding: false,
  },
  subtitle: {
    color: colors.content.secondary,
    fontFamily: typography.families.body,
    fontSize: 16,
    lineHeight: 24,
    marginTop: 12,
    maxWidth: 342,
    includeFontPadding: false,
  },
  footer: {
    alignSelf: "center",
    alignItems: "center",
  },
  dots: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 6,
    marginBottom: 24,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.border,
  },
  dotActive: {
    width: 24,
    backgroundColor: colors.primary.DEFAULT,
  },
  cta: {
    height: 56,
    width: "100%",
    maxWidth: 342,
    alignSelf: "center",
    borderRadius: 999,
    backgroundColor: colors.primary.DEFAULT,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: colors.primary.dark,
    shadowOpacity: 0.22,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 12 },
    elevation: 6,
  },
  ctaPressed: {
    backgroundColor: colors.primary.dark,
  },
  ctaText: {
    color: colors.surface.DEFAULT,
    fontFamily: typography.families.heading,
    fontSize: 16,
    includeFontPadding: false,
  },
});
