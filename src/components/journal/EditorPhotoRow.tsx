import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import Camera from "lucide-react-native/icons/camera";
import X from "lucide-react-native/icons/x";

import { JournalPhoto } from "@/components/journal/JournalPhoto";
import { useAuth } from "@/contexts/AuthContext";
import { MAX_PHOTOS_PER_ENTRY } from "@/services/attachmentService";
import { resolvePhotoUri } from "@/services/storage/photoService";
import { useTheme } from "@/theme/ThemeProvider";
import { radius, spacing } from "@/theme/tokens";
import type { EditorPhoto } from "@/types/journal";

const TILE_SIZE = 64;
const TILE_RADIUS = radius.lg;
const TILE_GAP = spacing.md;
const REMOVE_BADGE_SIZE = 24;

type EditorPhotoRowProps = {
  photos: EditorPhoto[];
  picking: boolean;
  onAdd: () => void;
  onRemove: (photo: EditorPhoto) => void;
};

function photoKey(photo: EditorPhoto): string {
  return photo.kind === "saved" ? photo.attachment.id : photo.photo.id;
}

function photoUri(photo: EditorPhoto, ownerUid: string | null): string | null {
  return photo.kind === "saved"
    ? resolvePhotoUri(photo.attachment, ownerUid)
    : photo.photo.localUri;
}

function PhotoTile({
  photo,
  index,
  total,
  ownerUid,
  onRemove,
}: {
  photo: EditorPhoto;
  index: number;
  total: number;
  ownerUid: string | null;
  onRemove: (photo: EditorPhoto) => void;
}) {
  const { colors } = useTheme();

  return (
    <View style={{ width: TILE_SIZE, height: TILE_SIZE }}>
      <JournalPhoto
        uri={photoUri(photo, ownerUid)}
        style={{
          width: TILE_SIZE,
          height: TILE_SIZE,
          borderRadius: TILE_RADIUS,
          backgroundColor: colors.surface.secondary,
        }}
        accessibilityLabel={`Attached photo ${index + 1} of ${total}`}
      />

      <Pressable
        onPress={() => onRemove(photo)}
        accessibilityRole="button"
        accessibilityLabel={`Remove photo ${index + 1} of ${total}`}
        hitSlop={10}
        className="absolute items-center justify-center rounded-pill border border-border active:opacity-70"
        style={{
          top: -REMOVE_BADGE_SIZE / 3,
          right: -REMOVE_BADGE_SIZE / 3,
          width: REMOVE_BADGE_SIZE,
          height: REMOVE_BADGE_SIZE,
          backgroundColor: colors.surface.elevated,
        }}
      >
        <X color={colors.content.primary} size={13} strokeWidth={2.4} />
      </Pressable>
    </View>
  );
}

export function EditorPhotoRow({
  photos,
  picking,
  onAdd,
  onRemove,
}: EditorPhotoRowProps) {
  const { colors } = useTheme();
  const { uid } = useAuth();
  const canAdd = photos.length < MAX_PHOTOS_PER_ENTRY;

  return (
    <View
      className="flex-row items-center"
      style={{ columnGap: TILE_GAP }}
      accessibilityRole="none"
    >
      {canAdd ? (
        <Pressable
          onPress={onAdd}
          disabled={picking}
          accessibilityRole="button"
          accessibilityLabel="Add a photo"
          accessibilityHint="Opens your photo library"
          accessibilityState={{ disabled: picking, busy: picking }}
          className="items-center justify-center active:opacity-70"
          style={{
            width: TILE_SIZE,
            height: TILE_SIZE,
            borderRadius: TILE_RADIUS,
            borderWidth: 1.5,
            borderStyle: "dashed",
            borderColor: colors.border,
            backgroundColor: colors.surface.DEFAULT,
          }}
        >
          {picking ? (
            <ActivityIndicator color={colors.primary.DEFAULT} />
          ) : (
            <Camera color={colors.content.secondary} size={22} strokeWidth={1.8} />
          )}
        </Pressable>
      ) : null}

      {photos.length === 0 ? (
        <Text className="flex-shrink text-body font-body text-content-secondary">
          Add a photo (optional)
        </Text>
      ) : (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={{ flexGrow: 1, flexShrink: 1 }}
          contentContainerStyle={{ columnGap: TILE_GAP, paddingRight: 4 }}
        >
          {photos.map((photo, index) => (
            <PhotoTile
              key={photoKey(photo)}
              photo={photo}
              index={index}
              total={photos.length}
              ownerUid={uid}
              onRemove={onRemove}
            />
          ))}
        </ScrollView>
      )}

      {photos.length >= MAX_PHOTOS_PER_ENTRY ? (
        <Text
          accessible
          accessibilityLabel={`Maximum of ${MAX_PHOTOS_PER_ENTRY} photos reached`}
          className="text-caption font-body-medium text-content-muted"
        >
          {MAX_PHOTOS_PER_ENTRY} max
        </Text>
      ) : null}
    </View>
  );
}
