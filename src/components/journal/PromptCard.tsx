import { Pressable, Text, View } from "react-native";
import ArrowRight from "lucide-react-native/icons/arrow-right";

import { useTheme } from "@/theme/ThemeProvider";

type PromptCardProps = {
  prompt: string;
  onWrite: () => void;
  /** "inline" is the Journal treatment, "filled" is the Home treatment. */
  variant?: "inline" | "filled";
};

export function PromptCard({
  prompt,
  onWrite,
  variant = "inline",
}: PromptCardProps) {
  const { colors } = useTheme();

  return (
    <View className="rounded-xxl border border-primary-soft bg-primary-apricot p-xl">
      <Text className="text-caption font-body-medium uppercase tracking-widest text-content-primary">
        Today&rsquo;s prompt
      </Text>

      {variant === "filled" ? (
        <View className="mt-sm flex-row items-center">
          <Text className="flex-1 pr-lg text-card font-heading text-content-primary">
            {prompt}
          </Text>
          <Pressable
            onPress={onWrite}
            accessibilityRole="button"
            accessibilityLabel="Write about today's prompt"
            className="min-h-[44px] min-w-[88px] items-center justify-center rounded-pill bg-primary-dark px-lg active:opacity-80"
          >
            <Text className="text-secondary font-heading text-content-on-primary">
              Write
            </Text>
          </Pressable>
        </View>
      ) : (
        <View className="mt-xs flex-row items-center">
          <Text className="flex-1 pr-md text-card font-heading text-content-primary">
            {prompt}
          </Text>
          <Pressable
            onPress={onWrite}
            accessibilityRole="button"
            accessibilityLabel="Write about today's prompt"
            hitSlop={8}
            className="min-h-[44px] flex-row items-center justify-center px-sm active:opacity-70"
          >
            <Text className="text-secondary font-heading text-content-primary">
              Write
            </Text>
            <ArrowRight
              color={colors.primary.dark}
              size={18}
              strokeWidth={2}
              style={{ marginLeft: 4 }}
            />
          </Pressable>
        </View>
      )}
    </View>
  );
}
