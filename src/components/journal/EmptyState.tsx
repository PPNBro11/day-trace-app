import type { ReactNode } from "react";
import { Pressable, Text, View } from "react-native";

type EmptyStateProps = {
  icon: ReactNode;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
};

export function EmptyState({
  icon,
  title,
  description,
  actionLabel,
  onAction,
}: EmptyStateProps) {
  return (
    <View className="items-center px-xxl py-huge">
      <View className="h-16 w-16 items-center justify-center rounded-full bg-primary-apricot">
        {icon}
      </View>
      <Text className="mt-lg text-center text-card font-heading text-content-primary">
        {title}
      </Text>
      <Text className="mt-sm max-w-[300px] text-center text-body text-content-secondary">
        {description}
      </Text>
      {actionLabel && onAction ? (
        <Pressable
          onPress={onAction}
          accessibilityRole="button"
          accessibilityLabel={actionLabel}
          className="mt-xl min-h-[44px] items-center justify-center rounded-pill bg-primary-dark px-xl active:opacity-80"
        >
          <Text className="text-secondary font-heading text-surface">
            {actionLabel}
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
}
