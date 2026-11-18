import { Platform } from "react-native";
import Svg, { Circle, Path, Rect } from "react-native-svg";

/**
 * The DayTrace brand mark. The orange tile and cream stroke are intentionally
 * fixed brand colours, not theme colours, so the icon reads the same in light
 * and dark mode.
 */
const TILE_COLOR = "#C8754D";
const STROKE_COLOR = "#FFFCF7";
const DOT_COLOR = "#F2D5C5";

type AuthLogoMarkProps = {
  size?: number;
};

export function AuthLogoMark({ size = 56 }: AuthLogoMarkProps) {
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 56 56"
      // React DOM warns when a boolean is passed to the non-boolean
      // `accessible` attribute, so on web we let the SVG use its own defaults.
      accessible={Platform.OS === "web" ? undefined : true}
      accessibilityRole="image"
      accessibilityLabel="DayTrace"
    >
      <Rect width={56} height={56} rx={16} fill={TILE_COLOR} />
      <Path
        d="M13.6 36.2 C16.8 27.8 20.6 21.2 25.4 21 C30.2 20.8 33.2 27.6 37.8 33.8 C40.2 37 43 36.6 44.7 23.4"
        stroke={STROKE_COLOR}
        strokeWidth={4.1}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      <Circle cx={44} cy={17} r={3.2} fill={DOT_COLOR} />
    </Svg>
  );
}
