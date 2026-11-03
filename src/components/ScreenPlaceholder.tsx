import { Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { getFloatingTabBarSpace } from "@/constants/navigation";

type ScreenPlaceholderProps = {
  title: string;
  description: string;
};

export function ScreenPlaceholder({
  title,
  description,
}: ScreenPlaceholderProps) {
  const insets = useSafeAreaInsets();

  return (
    <View
      className="flex-1 items-center justify-center bg-background px-xxl"
      style={{ paddingBottom: getFloatingTabBarSpace(insets.bottom, 24) }}
    >
      <Text className="text-heading font-semibold text-content-primary">
        {title}
      </Text>
      <Text className="mt-sm text-center text-secondary text-content-secondary">
        {description}
      </Text>
    </View>
  );
}
