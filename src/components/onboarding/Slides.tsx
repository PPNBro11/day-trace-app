import { Image } from "react-native";

export interface SlideIllustrationProps {
  width: number;
}

const ASPECT_RATIO = 800 / 684;

const illustrationStyle = (width: number) => ({
  width,
  height: width * ASPECT_RATIO,
  borderRadius: width * 0.11,
});

export function SlideOneIllustration({ width }: SlideIllustrationProps) {
  return (
    <Image
      source={require("../../../assets/images/onboarding/slide-1.png")}
      style={illustrationStyle(width)}
    />
  );
}

export function SlideTwoIllustration({ width }: SlideIllustrationProps) {
  return (
    <Image
      source={require("../../../assets/images/onboarding/slide-2.png")}
      style={illustrationStyle(width)}
    />
  );
}

export function SlideThreeIllustration({ width }: SlideIllustrationProps) {
  return (
    <Image
      source={require("../../../assets/images/onboarding/slide-3.png")}
      style={illustrationStyle(width)}
    />
  );
}
