import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { CATEGORIES } from "@/constants/categories";
import { MoodSelector } from "@/components/journal/MoodSelector";
import { colors } from "@/theme/tokens";
import type { CategoryId, MoodId } from "@/types/journal";
import { formatLongDate, fromDateKey } from "@/utils/date";

type EntryEditorValues = {
  title: string;
  content: string;
  category: CategoryId;
  mood: MoodId | null;
};

type EntryEditorProps = {
  heading: string;
  entryDate: string;
  initialTitle?: string;
  initialContent?: string;
  initialCategory?: CategoryId;
  initialMood: MoodId | null;
  promptText?: string | null;
  onSubmit: (values: EntryEditorValues) => Promise<void>;
};

export function EntryEditor({
  heading,
  entryDate,
  initialTitle = "",
  initialContent = "",
  initialCategory = "other",
  initialMood,
  promptText,
  onSubmit,
}: EntryEditorProps) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [title, setTitle] = useState(initialTitle);
  const [content, setContent] = useState(initialContent);
  const [category, setCategory] = useState<CategoryId>(initialCategory);
  const [mood, setMood] = useState<MoodId | null>(initialMood);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isDirty =
    title !== initialTitle ||
    content !== initialContent ||
    category !== initialCategory ||
    mood !== initialMood;

  const canSave = title.trim().length > 0 || content.trim().length > 0;

  const handleCancel = () => {
    if (!isDirty) {
      router.back();
      return;
    }

    Alert.alert(
      "Discard this moment?",
      "Your changes have not been saved.",
      [
        { text: "Keep editing", style: "cancel" },
        {
          text: "Discard",
          style: "destructive",
          onPress: () => router.back(),
        },
      ],
    );
  };

  const handleSave = async () => {
    if (!canSave || saving) {
      return;
    }

    setSaving(true);
    setError(null);

    try {
      await onSubmit({
        title: title.trim(),
        content: content.trim(),
        category,
        mood,
      });
    } catch {
      setError("We couldn't save this moment. Please try again.");
      setSaving(false);
    }
  };

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-background"
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <View
        className="flex-row items-center justify-between px-xl"
        style={{ paddingTop: insets.top + 8 }}
      >
        <Pressable
          onPress={handleCancel}
          accessibilityRole="button"
          accessibilityLabel="Cancel"
          hitSlop={8}
          className="min-h-[44px] min-w-[44px] justify-center active:opacity-70"
        >
          <Text className="text-body font-body-medium text-content-secondary">
            Cancel
          </Text>
        </Pressable>
        <Text className="text-caption font-body-medium uppercase tracking-widest text-content-secondary">
          {heading}
        </Text>
        <View className="min-w-[44px]" />
      </View>

      <ScrollView
        className="flex-1"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingTop: 20,
          paddingBottom: insets.bottom + 32,
        }}
      >
        <Text className="text-caption font-body-medium uppercase tracking-widest text-primary-dark">
          {formatLongDate(fromDateKey(entryDate))}
        </Text>

        {promptText ? (
          <View className="mt-lg rounded-xl bg-primary-apricot p-lg">
            <Text className="text-caption font-body-medium uppercase tracking-widest text-content-primary">
              Prompt
            </Text>
            <Text className="mt-xs text-body font-body-medium text-content-primary">
              {promptText}
            </Text>
          </View>
        ) : null}

        <TextInput
          value={title}
          onChangeText={setTitle}
          placeholder="Title"
          placeholderTextColor={colors.content.secondary}
          accessibilityLabel="Moment title"
          className="mt-lg text-display font-display-heavy text-content-primary"
          style={{ padding: 0 }}
          returnKeyType="next"
        />

        <View className="mt-lg">
          <Text className="text-caption font-body-medium uppercase tracking-widest text-primary-dark">
            How are you feeling?
          </Text>
          <MoodSelector value={mood} onChange={setMood} />
        </View>

        <TextInput
          value={content}
          onChangeText={setContent}
          placeholder="Write a few words about this moment…"
          placeholderTextColor={colors.content.secondary}
          accessibilityLabel="Moment body"
          multiline
          textAlignVertical="top"
          className="mt-lg min-h-[220px] text-body font-body text-content-primary"
          style={{ padding: 0 }}
        />

        <View className="mt-lg border-t border-divider pt-lg">
          <Text className="text-secondary font-heading text-content-primary">
            Category
          </Text>
          <View
            className="mt-md flex-row flex-wrap"
            style={{ columnGap: 8, rowGap: 8 }}
          >
            {CATEGORIES.map((option) => {
              const isSelected = option.id === category;

              return (
                <Pressable
                  key={option.id}
                  onPress={() => setCategory(option.id)}
                  accessibilityRole="button"
                  accessibilityState={{ selected: isSelected }}
                  accessibilityLabel={`Category ${option.label}`}
                  className={`min-h-[44px] items-center justify-center rounded-pill border px-lg ${
                    isSelected
                      ? "border-primary-dark bg-primary-dark"
                      : "border-border bg-surface"
                  }`}
                >
                  <Text
                    className={`text-secondary font-body-medium ${
                      isSelected ? "text-surface" : "text-content-secondary"
                    }`}
                  >
                    {option.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {error ? (
          <Text
            accessibilityRole="alert"
            className="mt-lg text-secondary font-body text-error"
          >
            {error}
          </Text>
        ) : null}

        <Pressable
          onPress={handleSave}
          disabled={!canSave || saving}
          accessibilityRole="button"
          accessibilityLabel="Save moment"
          accessibilityState={{ disabled: !canSave || saving, busy: saving }}
          className={`mt-xxl min-h-[56px] items-center justify-center rounded-pill bg-primary-dark ${
            !canSave || saving ? "opacity-40" : "active:opacity-80"
          }`}
        >
          {saving ? (
            <ActivityIndicator color={colors.surface.DEFAULT} />
          ) : (
            <Text className="text-body font-heading text-surface">
              Save moment
            </Text>
          )}
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
