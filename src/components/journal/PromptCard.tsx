import { Pressable, Text, View } from "react-native";
import ArrowRight from "lucide-react-native/icons/arrow-right";

import { colors } from "@/theme/tokens";

type PromptCardProps = {
  prompt: string;
  onWrite: () => void;
};

export function PromptCard({ prompt, onWrite }: PromptCardProps) {
  return (
    <View className="rounded-xxl border border-primary-soft bg-primary-apricot p-xl">
      <Text className="text-caption font-body-medium uppercase tracking-widest text-content-primary">
        Today&rsquo;s prompt
      </Text>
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
    </View>
  );
}
