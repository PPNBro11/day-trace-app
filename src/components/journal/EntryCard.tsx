import { useRef } from "react";
import { Pressable, Text, View } from "react-native";

import { CategoryChip } from "@/components/journal/CategoryChip";
import { JournalPhoto } from "@/components/journal/JournalPhoto";
import { MoodChip } from "@/components/journal/MoodChip";
import { getCategory } from "@/constants/categories";
import { getMood } from "@/constants/moods";
import { useAuth } from "@/contexts/AuthContext";
import { resolvePhotoUri } from "@/services/storage/photoService";
import { radius, shadows } from "@/theme/tokens";
import type { JournalEntryWithAttachments } from "@/types/journal";
import { formatEntryTime } from "@/utils/date";

type EntryCardProps = {
  entry: JournalEntryWithAttachments;
  isLast: boolean;
  onPress: (entry: JournalEntryWithAttachments) => void;
  onLongPress: (entry: JournalEntryWithAttachments) => void;
};

export function EntryCard({
  entry,
  isLast,
  onPress,
  onLongPress,
}: EntryCardProps) {
  const displayTitle = entry.title.trim() || "Untitled moment";
  const preview = entry.content.trim();
  const time = formatEntryTime(entry.createdAt);
  const thumbnail = entry.attachments[0];
  const categoryLabel = getCategory(entry.category).label;
  const moodLabel = getMood(entry.mood).label;
  const { uid } = useAuth();
  const longPressed = useRef(false);

  return (
    <View className="flex-row">
      <View className="w-[52px] items-end pr-md">
        <Text
          style={{ marginTop: 17 }}
          numberOfLines={1}
          className="text-caption font-body-medium text-content-secondary"
        >
          {time}
        </Text>
      </View>

      <View className="w-4 items-center">
        <View
          style={{ marginTop: 24 }}
          className="h-2.5 w-2.5 rounded-pill bg-primary"
        />
        {!isLast ? (
          <View className="mt-xs w-px flex-1 bg-divider" />
        ) : null}
      </View>

      <Pressable
        onPressIn={() => {
          longPressed.current = false;
        }}
        onPress={() => {
          if (!longPressed.current) {
            onPress(entry);
          }
        }}
        onLongPress={() => {
          longPressed.current = true;
          onLongPress(entry);
        }}
        delayLongPress={400}
        accessibilityRole="button"
        accessibilityLabel={`${time}, ${displayTitle}, ${categoryLabel}, feeling ${moodLabel}${
          preview ? `, ${preview}` : ""
        }`}
        accessibilityHint="Opens this moment. Long press to delete it."
        className="mb-lg ml-md flex-1 rounded-xxl border border-border bg-surface p-lg active:opacity-90"
        style={shadows.card}
      >
        <View className="flex-row">
          <View className="flex-1">
            <Text
              numberOfLines={2}
              className="text-card font-heading text-content-primary"
            >
              {displayTitle}
            </Text>
            {preview ? (
              <Text
                numberOfLines={2}
                className="mt-sm text-body font-body text-content-secondary"
              >
                {preview}
              </Text>
            ) : null}
            <View
              className="mt-md flex-row flex-wrap items-center"
              style={{ columnGap: 8, rowGap: 8 }}
            >
              <CategoryChip category={entry.category} />
              <MoodChip mood={entry.mood} />
            </View>
          </View>

          {thumbnail ? (
            <JournalPhoto
              uri={resolvePhotoUri(thumbnail, uid)}
              style={{
                width: 80,
                height: 80,
                borderRadius: radius.lg,
                marginLeft: 12,
              }}
              accessibilityLabel="Attached photograph"
            />
          ) : null}
        </View>
      </Pressable>
    </View>
  );
}
