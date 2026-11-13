import { useCallback, useState } from "react";
import { ActivityIndicator, View } from "react-native";
import {
  useFocusEffect,
  useLocalSearchParams,
  useRouter,
} from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import CircleAlert from "lucide-react-native/icons/circle-alert";

import { EmptyState } from "@/components/journal/EmptyState";
import { EntryEditor } from "@/components/journal/EntryEditor";
import { getEntryById, updateEntry } from "@/services/journalService";
import { getPromptById } from "@/services/promptService";
import { colors } from "@/theme/tokens";
import type { JournalEntryWithAttachments } from "@/types/journal";
import { firstParam } from "@/utils/params";

type LoadStatus = "loading" | "ready" | "error";

export default function EditEntryScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ id?: string }>();
  const entryId = firstParam(params.id);
  const [entry, setEntry] = useState<JournalEntryWithAttachments | null>(null);
  const [status, setStatus] = useState<LoadStatus>("loading");

  const loadEntry = useCallback(async () => {
    if (!entryId) {
      setStatus("error");
      return;
    }

    try {
      const found = await getEntryById(entryId);
      if (!found) {
        setStatus("error");
        return;
      }
      setEntry(found);
      setStatus("ready");
    } catch {
      setStatus("error");
    }
  }, [entryId]);

  useFocusEffect(
    useCallback(() => {
      void loadEntry();
    }, [loadEntry]),
  );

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
          title="This moment is missing"
          description="It may have been deleted. Return to your journal to keep writing."
          actionLabel="Back to journal"
          onAction={() => router.back()}
        />
      </View>
    );
  }

  const prompt = getPromptById(entry.promptId);

  return (
    <EntryEditor
      heading="Edit entry"
      entryDate={entry.entryDate}
      entryTimestamp={entry.createdAt}
      initialTitle={entry.title}
      initialContent={entry.content}
      initialCategory={entry.category}
      initialMood={entry.mood}
      initialPhotos={entry.attachments}
      promptText={prompt?.text ?? null}
      onSubmit={async (values, photoChanges) => {
        await updateEntry(entry.id, values, photoChanges);
        router.back();
      }}
    />
  );
}
