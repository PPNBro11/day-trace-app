import { Pressable, StyleSheet, Text, View } from "react-native";
import ChevronRight from "lucide-react-native/icons/chevron-right";

import { HillsScene } from "@/components/home/HillsScene";
import { JournalPhoto } from "@/components/journal/JournalPhoto";
import { useAuth } from "@/contexts/AuthContext";
import { resolvePhotoUri } from "@/services/storage/photoService";
import { useTheme } from "@/theme/ThemeProvider";
import { radius, spacing, typography } from "@/theme/tokens";
import type { JournalEntryWithAttachments } from "@/types/journal";
import { formatRelativeDay } from "@/utils/date";

type OnThisDayCardProps = {
  entry: JournalEntryWithAttachments;
  today: string;
  onPress: (entry: JournalEntryWithAttachments) => void;
};

export function OnThisDayCard({ entry, today, onPress }: OnThisDayCardProps) {
  const { colors, shadows } = useTheme();
  const { uid } = useAuth();
  const thumbnail = entry.attachments[0];
  const displayTitle = entry.title.trim() || "Untitled moment";
  const written = formatRelativeDay(entry.entryDate, today);
  const label =
    written === "today" ? "Your latest entry" : `On this day · ${written}`;

  return (
    <Pressable
      onPress={() => onPress(entry)}
      accessibilityRole="button"
      accessibilityLabel={`Memory from ${written}: ${displayTitle}`}
      accessibilityHint="Opens this moment"
      style={[
        styles.card,
        shadows.card,
        { borderColor: colors.border, backgroundColor: colors.surface.DEFAULT },
      ]}
      className="active:opacity-90"
    >
      <View
        accessible={false}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={[styles.thumbnail, { backgroundColor: colors.scene.sky }]}
      >
        {thumbnail ? (
          <JournalPhoto
            uri={resolvePhotoUri(thumbnail, uid)}
            style={StyleSheet.absoluteFill}
            contentFit="cover"
            accessibilityLabel="Attached photograph"
          />
        ) : (
          <HillsScene />
        )}
      </View>

      <View style={styles.body}>
        <Text
          maxFontSizeMultiplier={1.6}
          style={[styles.label, { color: colors.accent.text }]}
        >
          {label}
        </Text>
        <Text
          numberOfLines={2}
          style={[styles.title, { color: colors.content.primary }]}
        >
          {displayTitle}
        </Text>
      </View>

      <ChevronRight color={colors.content.muted} size={20} strokeWidth={2} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    minHeight: 44,
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: radius.xxl,
    padding: spacing.md,
  },
  thumbnail: {
    width: 56,
    height: 56,
    borderRadius: radius.md,
    overflow: "hidden",
  },
  body: {
    flex: 1,
    marginLeft: spacing.md,
    marginRight: spacing.sm,
  },
  label: {
    fontFamily: typography.families.bodyMedium,
    fontSize: 11,
    lineHeight: 16,
    letterSpacing: 1.2,
    textTransform: "uppercase",
    includeFontPadding: false,
  },
  title: {
    marginTop: spacing.xs,
    fontFamily: typography.families.heading,
    fontSize: 17,
    lineHeight: 24,
    includeFontPadding: false,
  },
});
