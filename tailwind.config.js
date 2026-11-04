const {
  themeColors,
  spacing,
  radius,
  typography,
} = require("./src/theme/tokens");

const toPx = (value) => `${value}px`;

const pxScale = (scale) =>
  Object.fromEntries(Object.entries(scale).map(([key, value]) => [key, toPx(value)]));

const fontSizeScale = Object.fromEntries(
  Object.entries(typography.sizes).map(([key, value]) => [
    key,
    [toPx(value.fontSize), { lineHeight: toPx(value.lineHeight) }],
  ]),
);

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  darkMode: "class",
  theme: {
    extend: {
      colors: themeColors,
      spacing: pxScale(spacing),
      borderRadius: pxScale(radius),
      fontFamily: {
        display: [typography.families.display],
        "display-heavy": [typography.families.displayHeavy],
        heading: [typography.families.heading],
        body: [typography.families.body],
        "body-medium": [typography.families.bodyMedium],
      },
      fontSize: fontSizeScale,
    },
  },
  plugins: [],
};
