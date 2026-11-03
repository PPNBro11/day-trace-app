const colors = {
  primary: {
    DEFAULT: "#C8754D",
    dark: "#A95C3D",
    light: "#F2D5C5",
    soft: "#F2D5C5",
    apricot: "#FAE9DE",
  },
  background: "#F8F5EF",
  surface: {
    DEFAULT: "#FFFCF7",
    elevated: "#FFFFFF",
    secondary: "#F3ECE3",
  },
  accent: "#F2D5C5",
  content: {
    primary: "#292723",
    secondary: "#77736C",
    muted: "#AAA49B",
  },
  border: "#E9E3DA",
  divider: "#EFEAE2",
  glass: {
    tint: "#FFFFFF",
    border: "#FFFFFF",
    borderStrong: "rgba(255, 255, 255, 0.75)",
    opacity: 0.65,
    fallback: "rgba(255, 252, 247, 0.94)",
  },
  tabBar: {
    activeLabel: "#9A4E31",
  },
  success: "#64866A",
  error: "#C75B52",
};

const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  huge: 40,
};

const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 26,
  pill: 999,
};

const typography = {
  families: {
    display: "Poppins_700Bold",
    displayHeavy: "Poppins_800ExtraBold",
    heading: "Poppins_600SemiBold",
    body: "Poppins_400Regular",
    bodyMedium: "Poppins_500Medium",
    semiBold: "Poppins_600SemiBold",
    bold: "Poppins_700Bold",
  },
  sizes: {
    hero: { fontSize: 40, lineHeight: 48 },
    display: { fontSize: 32, lineHeight: 40 },
    heading: { fontSize: 28, lineHeight: 36 },
    section: { fontSize: 22, lineHeight: 30 },
    card: { fontSize: 18, lineHeight: 26 },
    body: { fontSize: 16, lineHeight: 24 },
    secondary: { fontSize: 14, lineHeight: 20 },
    caption: { fontSize: 12, lineHeight: 16 },
  },
};

const shadows = {
  card: {
    shadowColor: colors.content.primary,
    shadowOpacity: 0.06,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 3,
  },
  floating: {
    shadowColor: colors.primary.dark,
    shadowOpacity: 0.28,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 10 },
    elevation: 8,
  },
  tabBar: {
    boxShadow: "0px 10px 32px rgba(0, 0, 0, 0.12)",
    elevation: 12,
  },
};

export { colors, spacing, radius, typography, shadows };
