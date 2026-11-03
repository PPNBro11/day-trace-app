export const FLOATING_TAB_BAR_HEIGHT = 68;
export const FLOATING_TAB_BAR_BOTTOM_OFFSET = 24;
export const FLOATING_TAB_BAR_HORIZONTAL_INSET = 20;
export const FLOATING_TAB_BAR_BUBBLE_HEIGHT = 52;
export const FLOATING_TAB_BAR_BUBBLE_INSET = 5;

export function getFloatingTabBarSpace(
  bottomInset: number,
  breathingRoom = 32,
): number {
  return (
    FLOATING_TAB_BAR_HEIGHT +
    FLOATING_TAB_BAR_BOTTOM_OFFSET +
    Math.max(bottomInset, 0) +
    Math.max(breathingRoom, 0)
  );
}
