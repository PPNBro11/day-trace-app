import { Text, View } from "react-native";

import { getCategory } from "@/constants/categories";
import type { CategoryId } from "@/types/journal";

type CategoryChipProps = {
  category: CategoryId;
};

export function CategoryChip({ category }: CategoryChipProps) {
  const { label } = getCategory(category);

  return (
    <View className="self-start rounded-pill bg-primary-soft px-lg py-xs">
      <Text className="text-secondary font-body-medium text-content-primary">
        {label}
      </Text>
    </View>
  );
}
