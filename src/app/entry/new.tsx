import { useLocalSearchParams, useRouter } from "expo-router";

import { EntryEditor } from "@/components/journal/EntryEditor";
import { DEFAULT_NEW_ENTRY_MOOD } from "@/constants/moods";
import { createEntry } from "@/services/journalService";
import { getPromptById } from "@/services/promptService";
import { todayKey } from "@/utils/date";
import { firstParam } from "@/utils/params";

export default function NewEntryScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ promptId?: string }>();
  const promptId = firstParam(params.promptId);
  const entryDate = todayKey();
  const prompt = getPromptById(promptId);

  return (
    <EntryEditor
      heading="New moment"
      entryDate={entryDate}
      initialCategory="other"
      initialMood={DEFAULT_NEW_ENTRY_MOOD}
      promptText={prompt?.text ?? null}
      onSubmit={async (values) => {
        await createEntry(
          {
            ...values,
            promptId: prompt?.id ?? null,
          },
          entryDate,
        );
        router.back();
      }}
    />
  );
}
