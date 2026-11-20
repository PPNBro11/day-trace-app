import { useState } from "react";
import { type StyleProp, type ImageStyle, View } from "react-native";
import { Image } from "expo-image";
import ImageOff from "lucide-react-native/icons/image-off";

import { useTheme } from "@/theme/ThemeProvider";

type JournalPhotoProps = {
  uri: string | null;
  style: StyleProp<ImageStyle>;
  accessibilityLabel: string;
  contentFit?: "cover" | "contain";
};

/**
 * Renders a locally stored journal photo and degrades to a clear placeholder
 * when the file has gone missing instead of showing an empty box or crashing.
 */
export function JournalPhoto({
  uri,
  style,
  accessibilityLabel,
  contentFit = "cover",
}: JournalPhotoProps) {
  const { colors } = useTheme();
  // Track which URI failed instead of a boolean. A new URI therefore renders
  // normally without a state-resetting effect.
  const [failedUri, setFailedUri] = useState<string | null>(null);
  const missing = failedUri !== null && failedUri === uri;

  if (!uri || missing) {
    return (
      <View
        accessible
        accessibilityRole="image"
        accessibilityLabel="Photo is missing from this device"
        style={[
          style,
          {
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: colors.surface.secondary,
          },
        ]}
      >
        <ImageOff color={colors.content.muted} size={24} />
      </View>
    );
  }

  return (
    <Image
      source={{ uri }}
      style={style}
      contentFit={contentFit}
      transition={150}
      onError={() => setFailedUri(uri)}
      accessibilityLabel={accessibilityLabel}
    />
  );
}
