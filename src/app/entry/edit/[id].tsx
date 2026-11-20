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
import { useAuth } from "@/contexts/AuthContext";
import {
  isCurrentUser,
  NotSignedInError,
} from "@/services/auth/authInstance";
import { describeFirestoreError } from "@/services/firestore/firestoreErrors";
import { getEntryById, updateEntry } from "@/services/journalService";
import { getPromptById } from "@/services/promptService";
import { colors } from "@/theme/tokens";
import type { JournalEntryWithAttachments } from "@/types/journal";
import { firstParam } from "@/utils/params";

type LoadStatus = "loading" | "ready" | "error";

export default function EditEntryScreen() {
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
      setErrorMessage("Please sign in to edit this moment.");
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
      onSubmit={async (values, photoChanges, onProgress) => {
        if (!uid) {
          throw new NotSignedInError();
        }

        await updateEntry(uid, entry.id, values, photoChanges, onProgress);
        router.back();
      }}
    />
  );
}
