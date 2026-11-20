import { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Linking,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
  type ScrollViewInstance,
  type TextInputInstance,
} from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import X from "lucide-react-native/icons/x";

import { EditorPhotoRow } from "@/components/journal/EditorPhotoRow";
import { MoodSelector } from "@/components/journal/MoodSelector";
import { CATEGORIES } from "@/constants/categories";
import {
  deleteDraftPhoto,
  discardDraftSession,
  MAX_PHOTOS_PER_ENTRY,
  PhotoAttachmentError,
  pickPhotosFromLibrary,
} from "@/services/attachmentService";
import { describeFirestoreError } from "@/services/firestore/firestoreErrors";
import {
  PhotoStorageError,
  type PhotoProgress,
} from "@/services/storage/photoService";
import { useTheme } from "@/theme/ThemeProvider";
import { spacing } from "@/theme/tokens";
import type {
  CategoryId,
  EditorPhoto,
  MoodId,
  PhotoAttachment,
  PhotoChanges,
} from "@/types/journal";
import { formatEntryStamp } from "@/utils/date";

type EntryEditorValues = {
  title: string;
  content: string;
  category: CategoryId;
  mood: MoodId | null;
};

type EntryEditorProps = {
  heading: string;
  entryDate: string;
  entryTimestamp: string;
  initialTitle?: string;
  initialContent?: string;
  initialCategory?: CategoryId;
  initialMood: MoodId | null;
  initialPhotos?: PhotoAttachment[];
  promptText?: string | null;
  onSubmit: (
    values: EntryEditorValues,
    photoChanges: PhotoChanges,
    onProgress: PhotoProgress,
  ) => Promise<void>;
};

function editorPhotoId(photo: EditorPhoto): string {
  return photo.kind === "saved" ? photo.attachment.id : photo.photo.id;
}

export function EntryEditor({
  heading,
  entryDate,
  entryTimestamp,
  initialTitle = "",
  initialContent = "",
  initialCategory = "other",
  initialMood,
  initialPhotos = [],
  promptText,
  onSubmit,
}: EntryEditorProps) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors, shadows, scheme } = useTheme();
  const [title, setTitle] = useState(initialTitle);
  const [content, setContent] = useState(initialContent);
  const [category, setCategory] = useState<CategoryId>(initialCategory);
  const [mood, setMood] = useState<MoodId | null>(initialMood);
  const [photos, setPhotos] = useState<EditorPhoto[]>(() =>
    initialPhotos.map((attachment) => ({
      kind: "saved" as const,
      attachment,
    })),
  );
  const [removedPhotoIds, setRemovedPhotoIds] = useState<string[]>([]);
  const [picking, setPicking] = useState(false);
  const [saving, setSaving] = useState(false);
  const [savingLabel, setSavingLabel] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const draftSessionIdRef = useRef<string | null>(null);
  const categoryScrollRef = useRef<ScrollViewInstance | null>(null);
  const bodyInputRef = useRef<TextInputInstance | null>(null);
  const didScrollToCategory = useRef(false);

  // Leaving the editor by any route (header close, hardware back, save) must
  // not leave copied draft photos behind.
  useEffect(
    () => () => {
      const sessionId = draftSessionIdRef.current;

      if (sessionId) {
        discardDraftSession(sessionId);
        draftSessionIdRef.current = null;
      }
    },
    [],
  );

  const photosChanged =
    removedPhotoIds.length > 0 ||
    photos.some((photo) => photo.kind === "draft");

  const isDirty =
    title !== initialTitle ||
    content !== initialContent ||
    category !== initialCategory ||
    mood !== initialMood ||
    photosChanged;

  const canSave =
    title.trim().length > 0 || content.trim().length > 0 || photos.length > 0;

  const handleCancel = () => {
    const close = () => {
      if (draftSessionIdRef.current) {
        discardDraftSession(draftSessionIdRef.current);
        draftSessionIdRef.current = null;
      }
      router.back();
    };

    if (!isDirty) {
      close();
      return;
    }

    Alert.alert(
      "Discard this entry?",
      "Your changes have not been saved.",
      [
        { text: "Keep editing", style: "cancel" },
        {
          text: "Discard",
          style: "destructive",
          onPress: close,
        },
      ],
    );
  };

  const handleAddPhoto = async () => {
    const remaining = MAX_PHOTOS_PER_ENTRY - photos.length;

    if (remaining <= 0 || picking) {
      return;
    }

    setPicking(true);
    setError(null);

    try {
      const result = await pickPhotosFromLibrary(
        remaining,
        draftSessionIdRef.current ?? undefined,
      );

      if (result.photos.length > 0 && result.draftSessionId) {
        draftSessionIdRef.current = result.draftSessionId;
        setPhotos((current) => [
          ...current,
          ...result.photos.map((photo) => ({
            kind: "draft" as const,
            photo,
          })),
        ]);
      }
    } catch (photoError) {
      if (photoError instanceof PhotoAttachmentError) {
        if (photoError.code === "permission") {
          if (photoError.canAskAgain) {
            Alert.alert(
              "Photo access is needed",
              "Allow photo access to attach a photo to your entry.",
            );
          } else {
            Alert.alert(
              "Photo access is off",
              "Enable photo access in Settings to attach photos to your entries.",
              [
                { text: "Not now", style: "cancel" },
                {
                  text: "Open settings",
                  onPress: () => {
                    void Linking.openSettings().catch(() => {});
                  },
                },
              ],
            );
          }
        } else {
          Alert.alert("Couldn't add that photo", photoError.message);
        }
      } else {
        Alert.alert(
          "Couldn't add that photo",
          "Check your device storage and try again.",
        );
      }
    } finally {
      setPicking(false);
    }
  };

  const handleRemovePhoto = (target: EditorPhoto) => {
    const targetId = editorPhotoId(target);
    const nextPhotos = photos.filter(
      (photo) => editorPhotoId(photo) !== targetId,
    );

    if (target.kind === "draft") {
      deleteDraftPhoto(target.photo);

      if (!nextPhotos.some((photo) => photo.kind === "draft")) {
        if (draftSessionIdRef.current) {
          discardDraftSession(draftSessionIdRef.current);
          draftSessionIdRef.current = null;
        }
      }
    } else {
      setRemovedPhotoIds((current) => [...current, target.attachment.id]);
    }

    setPhotos(nextPhotos);
  };

  const handleSave = async () => {
    if (!canSave || saving || picking) {
      return;
    }

    setSaving(true);
    setError(null);
    setSavingLabel(null);

    const savedPhotos = photos.flatMap((photo) =>
      photo.kind === "saved" ? [photo.attachment] : [],
    );
    const removedPhotos = initialPhotos.filter((photo) =>
      removedPhotoIds.includes(photo.id),
    );

    try {
      await onSubmit(
        {
          title: title.trim(),
          content: content.trim(),
          category,
          mood,
        },
        {
          draftSessionId: draftSessionIdRef.current,
          kept: savedPhotos,
          added: photos.flatMap((photo) =>
            photo.kind === "draft" ? [photo.photo] : [],
          ),
          removed: removedPhotos,
        },
        (completed, total) => {
          setSavingLabel(
            total > 0
              ? `Saving photo ${Math.min(completed + 1, total)} of ${total}…`
              : null,
          );
        },
      );
    } catch (saveError) {
      setError(
        saveError instanceof PhotoStorageError
          ? saveError.message
          : describeFirestoreError(
              saveError,
              "We couldn't save this entry. Please try again.",
            ),
      );
      setSaving(false);
      setSavingLabel(null);
    }
  };

  const handleCategoryLayout = (option: CategoryId, x: number) => {
    if (didScrollToCategory.current || option !== category) {
      return;
    }

    didScrollToCategory.current = true;
    requestAnimationFrame(() => {
      categoryScrollRef.current?.scrollTo({
        x: Math.max(0, x - spacing.xl),
        animated: false,
      });
    });
  };

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-background"
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <View
        className="flex-row items-start px-xl"
        style={{ paddingTop: insets.top + 8 }}
      >
        <Pressable
          onPress={handleCancel}
          accessibilityRole="button"
          accessibilityLabel="Close"
          accessibilityHint="Discards unsaved changes after confirmation"
          hitSlop={8}
          className="h-11 w-11 items-center justify-center rounded-pill border active:opacity-70"
          style={[
            shadows.card,
            {
              backgroundColor: colors.surface.DEFAULT,
              borderColor: colors.border,
            },
          ]}
        >
          <X color={colors.content.primary} size={21} strokeWidth={2} />
        </Pressable>

        <View className="flex-1 items-center px-md pt-xs">
          <Text className="text-center text-section font-heading text-content-primary">
            {heading}
          </Text>
          <Text className="mt-xs text-center text-secondary font-body text-content-secondary">
            {formatEntryStamp(entryDate, entryTimestamp)}
          </Text>
        </View>

        <View style={{ width: 44, height: 44 }} />
      </View>

      <ScrollView
        className="flex-1"
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: spacing.xl,
          paddingTop: spacing.xl,
          paddingBottom: insets.bottom + spacing.xxxl,
        }}
      >
        {promptText ? (
          <View className="flex-row items-center rounded-xxl border border-primary-soft bg-primary-apricot px-lg py-md">
            <Text className="mr-md text-caption font-body-medium uppercase tracking-widest text-accent-text">
              Prompt
            </Text>
            <Text className="flex-1 text-body font-heading text-content-primary">
              {promptText}
            </Text>
          </View>
        ) : null}

        <View
          className="rounded-xxl border border-border bg-surface px-lg"
          style={[
            shadows.card,
            promptText ? { marginTop: spacing.lg } : null,
          ]}
        >
          <TextInput
            value={title}
            onChangeText={setTitle}
            placeholder="Title"
            placeholderTextColor={colors.content.muted}
            accessibilityLabel="Entry title"
            className="text-section font-heading text-content-primary"
            style={{ minHeight: 56, paddingVertical: spacing.lg }}
            returnKeyType="next"
            submitBehavior="submit"
            onSubmitEditing={() => bodyInputRef.current?.focus()}
          />
        </View>

        <View className="mt-xl">
          <Text className="text-caption font-body-medium uppercase tracking-widest text-accent-text">
            How are you feeling?
          </Text>
          <MoodSelector value={mood} onChange={setMood} />
        </View>

        <View className="mt-lg rounded-xxl border border-border bg-surface p-lg">
          <TextInput
            ref={bodyInputRef}
            value={content}
            onChangeText={setContent}
            placeholder="Write about this moment…"
            placeholderTextColor={colors.content.muted}
            accessibilityLabel="Entry body"
            multiline
            textAlignVertical="top"
            className="min-h-[220px] text-body font-body text-content-primary"
            style={{ padding: 0, lineHeight: 26 }}
          />
        </View>

        <ScrollView
          ref={categoryScrollRef}
          horizontal
          showsHorizontalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          style={{ marginHorizontal: -spacing.xl, marginTop: spacing.lg }}
          contentContainerStyle={{
            columnGap: spacing.sm,
            paddingHorizontal: spacing.xl,
          }}
        >
          {CATEGORIES.map((option) => {
            const isSelected = option.id === category;

            return (
              <Pressable
                key={option.id}
                onPress={() => setCategory(option.id)}
                onLayout={(event) =>
                  handleCategoryLayout(option.id, event.nativeEvent.layout.x)
                }
                accessibilityRole="button"
                accessibilityState={{ selected: isSelected }}
                accessibilityLabel={`Category ${option.label}`}
                className={`min-h-[44px] items-center justify-center rounded-pill border px-lg active:opacity-80 ${
                  isSelected
                    ? "border-primary bg-primary-apricot"
                    : "border-border bg-surface"
                }`}
              >
                <Text
                  className={`text-secondary font-body-medium ${
                    isSelected ? "text-accent-text" : "text-content-secondary"
                  }`}
                >
                  {option.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <View className="mt-xl">
          <EditorPhotoRow
            photos={photos}
            picking={picking}
            onAdd={handleAddPhoto}
            onRemove={handleRemovePhoto}
          />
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
          disabled={!canSave || saving || picking}
          accessibilityRole="button"
          accessibilityLabel="Save entry"
          accessibilityState={{
            disabled: !canSave || saving || picking,
            busy: saving,
          }}
          className={`mt-xxxl min-h-[56px] items-center justify-center rounded-pill bg-primary ${
            !canSave || saving || picking ? "opacity-40" : "active:opacity-80"
          }`}
          style={
            canSave && !saving && !picking
              ? {
                  shadowColor: colors.primary.dark,
                  shadowOpacity: scheme === "dark" ? 0.42 : 0.28,
                  shadowRadius: 18,
                  shadowOffset: { width: 0, height: 8 },
                  elevation: 6,
                }
              : undefined
          }
        >
          {saving ? (
            <ActivityIndicator color={colors.content.onPrimary} />
          ) : (
            <Text className="text-body font-heading text-content-on-primary">
              Save entry
            </Text>
          )}
        </Pressable>

        {savingLabel ? (
          <Text
            accessibilityRole="alert"
            className="mt-sm text-center text-secondary font-body text-content-secondary"
          >
            {savingLabel}
          </Text>
        ) : null}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
