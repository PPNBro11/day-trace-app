import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import {
  useFocusEffect,
  useLocalSearchParams,
  useRouter,
  type Href,
} from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import ChevronLeft from "lucide-react-native/icons/chevron-left";
import CircleAlert from "lucide-react-native/icons/circle-alert";

import { CategoryChip } from "@/components/journal/CategoryChip";
import { EmptyState } from "@/components/journal/EmptyState";
import { JournalPhoto } from "@/components/journal/JournalPhoto";
import { useAuth } from "@/contexts/AuthContext";
import { isCurrentUser } from "@/services/auth/authInstance";
import { describeFirestoreError } from "@/services/firestore/firestoreErrors";
import { deleteEntry, getEntryById } from "@/services/journalService";
import { getPromptById } from "@/services/promptService";
import { resolvePhotoUri } from "@/services/storage/photoService";
import { colors, radius } from "@/theme/tokens";
import type { JournalEntryWithAttachments } from "@/types/journal";
import {
  formatEntryTime,
  formatLongDate,
  fromDateKey,
} from "@/utils/date";
import { firstParam } from "@/utils/params";

type LoadStatus = "loading" | "ready" | "error";

export default function EntryDetailScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { uid } = useAuth();
  const params = useLocalSearchParams<{ id?: string }>();
  const entryId = firstParam(params.id);
  const [entry, setEntry] = useState<JournalEntryWithAttachments | null>(null);
  const [status, setStatus] = useState<LoadStatus>("loading");
  const [missing, setMissing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const loadEntry = useCallback(async () => {
    if (!uid || !entryId) {
      setMissing(false);
      setErrorMessage("Please sign in to view this moment.");
      setStatus("error");
      return;
    }

    try {
      const found = await getEntryById(uid, entryId);

      if (!isCurrentUser(uid)) {
        return;
      }

      if (!found) {
        setMissing(true);
        setStatus("error");
        return;
      }

      setEntry(found);
      setMissing(false);
      setErrorMessage(null);
      setStatus("ready");
    } catch (error) {
      if (!isCurrentUser(uid)) {
        return;
      }

      setMissing(false);
      setErrorMessage(
        describeFirestoreError(error, "We couldn't load this moment."),
      );
      setStatus("error");
    }
  }, [entryId, uid]);

  useFocusEffect(
    useCallback(() => {
      void loadEntry();
    }, [loadEntry]),
  );

  const handleDelete = () => {
    if (!entry || !uid) {
      return;
    }

    const displayTitle = entry.title.trim() || "this moment";

    Alert.alert(
      "Delete this moment?",
      `"${displayTitle}" will be removed from your journal.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteEntry(uid, entry.id);
              router.back();
            } catch (error) {
              Alert.alert(
                "Couldn't delete this moment",
                describeFirestoreError(
                  error,
                  "Your entry is still in your journal. Please try again.",
                ),
              );
            }
          },
        },
      ],
    );
  };

  if (status === "loading") {
    return (
      <View className="flex-1 items-center justify-center bg-background">
        <ActivityIndicator color={colors.primary.DEFAULT} />
      </View>
    );
  }

  if (status === "error" || !entry) {
    return (
      <View
        className="flex-1 bg-background px-xl"
        style={{ paddingTop: insets.top + 16 }}
      >
        <EmptyState
          icon={<CircleAlert color={colors.primary.dark} size={28} />}
          title={missing ? "This moment is missing" : "We couldn't load this moment"}
          description={
            missing
              ? "It may have been deleted. Return to your journal to keep writing."
              : (errorMessage ??
                "Check your internet connection and try again.")
          }
          actionLabel={missing ? "Back to journal" : "Try again"}
          onAction={() => {
            if (missing) {
              router.back();
              return;
            }

            setStatus("loading");
            void loadEntry();
          }}
        />
      </View>
    );
  }

  const prompt = getPromptById(entry.promptId);
  const displayTitle = entry.title.trim() || "Untitled moment";

  return (
    <View className="flex-1 bg-background">
      <View
        className="flex-row items-center justify-between px-xl"
        style={{ paddingTop: insets.top + 8 }}
      >
        <Pressable
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel="Back to journal"
          hitSlop={8}
          className="min-h-[44px] min-w-[44px] justify-center active:opacity-70"
        >
          <ChevronLeft color={colors.content.primary} size={26} strokeWidth={2} />
        </Pressable>

        <View className="flex-row items-center" style={{ columnGap: 12 }}>
          <Pressable
            onPress={() =>
              router.push(`/entry/edit/${entry.id}` as Href)
            }
            accessibilityRole="button"
            accessibilityLabel="Edit this moment"
            className="min-h-[44px] min-w-[44px] justify-center px-sm active:opacity-70"
          >
            <Text className="text-secondary font-heading text-primary-dark">
              Edit
            </Text>
          </Pressable>
          <Pressable
            onPress={handleDelete}
            accessibilityRole="button"
            accessibilityLabel="Delete this moment"
            className="min-h-[44px] min-w-[44px] justify-center px-sm active:opacity-70"
          >
            <Text className="text-secondary font-heading text-error">
              Delete
            </Text>
          </Pressable>
        </View>
      </View>

      <ScrollView
        className="flex-1"
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingTop: 12,
          paddingBottom: insets.bottom + 32,
        }}
        showsVerticalScrollIndicator={false}
      >
        <Text className="text-caption font-body-medium uppercase tracking-widest text-primary-dark">
          {formatLongDate(fromDateKey(entry.entryDate))} ·{" "}
          {formatEntryTime(entry.createdAt)}
        </Text>

        <Text className="mt-sm text-display font-display-heavy text-content-primary">
          {displayTitle}
        </Text>

        <View className="mt-md">
          <CategoryChip category={entry.category} />
        </View>

        {prompt ? (
          <View className="mt-xl rounded-xl bg-primary-apricot p-lg">
            <Text className="text-caption font-body-medium uppercase tracking-widest text-content-primary">
              Prompt
            </Text>
            <Text className="mt-xs text-body font-body-medium text-content-primary">
              {prompt.text}
            </Text>
          </View>
        ) : null}

        {entry.content.trim() ? (
          <Text className="mt-xl text-body font-body text-content-primary">
            {entry.content}
          </Text>
        ) : null}

        {entry.attachments.length > 0 ? (
          <View className="mt-xl" style={{ rowGap: 12 }}>
            {entry.attachments.map((attachment) => (
              <JournalPhoto
                key={attachment.id}
                uri={resolvePhotoUri(attachment, uid)}
                style={{
                  width: "100%",
                  height: 240,
                  borderRadius: radius.lg,
                }}
                accessibilityLabel="Attached photograph"
              />
            ))}
          </View>
        ) : null}
      </ScrollView>
    </View>
  );
}
