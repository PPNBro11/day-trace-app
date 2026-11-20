import { useState } from "react";
import { useLocalSearchParams, useRouter } from "expo-router";

import { EntryEditor } from "@/components/journal/EntryEditor";
import { DEFAULT_NEW_ENTRY_MOOD } from "@/constants/moods";
import { useAuth } from "@/contexts/AuthContext";
import { NotSignedInError } from "@/services/auth/authInstance";
import { createEntryWithPhotos } from "@/services/journalService";
import { getPromptById } from "@/services/promptService";
import { todayKey } from "@/utils/date";
import { firstParam } from "@/utils/params";

export default function NewEntryScreen() {
  const router = useRouter();
  const { uid } = useAuth();
  const params = useLocalSearchParams<{ promptId?: string }>();
  const promptId = firstParam(params.promptId);
  const entryDate = todayKey();
  const prompt = getPromptById(promptId);
  const [entryTimestamp] = useState(() => new Date().toISOString());

  return (
    <EntryEditor
      heading="New entry"
      entryDate={entryDate}
      entryTimestamp={entryTimestamp}
      initialCategory="other"
      initialMood={DEFAULT_NEW_ENTRY_MOOD}
      promptText={prompt?.text ?? null}
      onSubmit={async (values, photoChanges, onProgress) => {
        if (!uid) {
          throw new NotSignedInError();
        }

        await createEntryWithPhotos(
          uid,
          {
            ...values,
            promptId: prompt?.id ?? null,
          },
          entryDate,
          photoChanges,
          onProgress,
        );
        router.back();
      }}
    />
  );
}
