import { StyleSheet } from "react-native";
import Svg, { Circle, Path, Rect } from "react-native-svg";

import { useTheme } from "@/theme/ThemeProvider";

/**
 * Decorative hills-and-sun scene behind the quote card, and the fallback
 * thumbnail on "On this day". Purely decorative: hide it from screen readers
 * at the call site.
 */
export function HillsScene() {
  const { colors } = useTheme();

  return (
    <Svg
      width="100%"
      height="100%"
      viewBox="0 0 120 100"
      preserveAspectRatio="xMidYMid slice"
      style={StyleSheet.absoluteFill}
    >
      <Rect width={120} height={100} fill={colors.scene.sky} />
      <Circle cx={92} cy={23} r={11} fill={colors.scene.sun} />
      <Path
        d="M0 52 C 14 42 30 40 44 47 C 58 54 72 56 86 51 C 98 47 108 43 120 41 L120 100 L0 100 Z"
        fill={colors.scene.hillBack}
      />
      <Path
        d="M0 74 C 16 64 32 62 48 69 C 64 76 82 80 98 76 C 106 74 113 70 120 67 L120 100 L0 100 Z"
        fill={colors.scene.hillFront}
      />
    </Svg>
  );
}
