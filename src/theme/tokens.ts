import type { ViewStyle } from "react-native";

export type ThemeScheme = "light" | "dark";

export interface AppColors {
  primary: {
    DEFAULT: string;
    dark: string;
    light: string;
    soft: string;
    apricot: string;
  };
  background: string;
  surface: {
    DEFAULT: string;
    elevated: string;
    secondary: string;
  };
  accent: {
    DEFAULT: string;
    text: string;
  };
  content: {
    primary: string;
    secondary: string;
    muted: string;
    onPrimary: string;
    onTint: string;
  };
  border: string;
  divider: string;
  glass: {
    tint: string;
    border: string;
    borderStrong: string;
    opacity: number;
    fallback: string;
  };
  tabBar: {
    activeLabel: string;
    bubble: string;
    activeIcon: string;
  };
  scene: {
    sky: string;
    sun: string;
    hillBack: string;
    hillFront: string;
  };
  quotePanel: {
    authorText: string;
  };
  mood: {
    selectedBackground: string;
    selectedBorder: string;
    selectedLabel: string;
  };
  success: string;
  error: string;
}

export interface ShadowSet {
  card: ViewStyle;
  floating: ViewStyle;
  tabBar: {
    boxShadow: string;
    elevation: number;
  };
}

const lightColors: AppColors = {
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
  accent: {
    DEFAULT: "#F2D5C5",
    text: "#A95C3D",
  },
  content: {
    primary: "#292723",
    secondary: "#77736C",
    muted: "#AAA49B",
    onPrimary: "#FFFCF7",
    onTint: "#292723",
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
    bubble: "#FAE9DE",
    activeIcon: "#C8754D",
  },
  // Hills-and-sun scene behind the quote card, sampled from the light mockup.
  scene: {
    sky: "#FAE9DE",
    sun: "#F2D5C5",
    hillBack: "#C8754D",
    hillFront: "#A95C3D",
  },
  quotePanel: {
    // Darker than content.secondary so the author line keeps 4.5:1 on the frosted panel.
    authorText: "#5A544D",
  },
  mood: {
    selectedBackground: "#FAE9DE",
    selectedBorder: "#C8754D",
    selectedLabel: "#9A4E31",
  },
  success: "#64866A",
  error: "#C75B52",
};

const darkColors: AppColors = {
  primary: {
    DEFAULT: "#C8754D",
    dark: "#C8754D",
    light: "#E39A72",
    soft: "#4C3326",
    apricot: "#382920",
  },
  background: "#1C1A17",
  surface: {
    DEFAULT: "#262320",
    elevated: "#2F2B27",
    secondary: "#2F2B27",
  },
  accent: {
    DEFAULT: "#4C3326",
    text: "#E39A72",
  },
  content: {
    primary: "#F5EFE6",
    secondary: "#B5AEA3",
    muted: "#968F85",
    onPrimary: "#1C1A17",
    onTint: "#F2D5C5",
  },
  border: "#3A352F",
  divider: "#322E29",
  glass: {
    tint: "#23201D",
    border: "#3A352F",
    borderStrong: "rgba(58, 53, 47, 0.9)",
    opacity: 0.9,
    fallback: "rgba(35, 32, 29, 0.96)",
  },
  tabBar: {
    activeLabel: "#F2D5C5",
    bubble: "#4C3326",
    activeIcon: "#C8754D",
  },
  // Same scene as light mode, sampled from the dark mockup (tints over Deep Cocoa).
  scene: {
    sky: "#382920",
    sun: "#603E2D",
    hillBack: "#AB6442",
    hillFront: "#673B28",
  },
  quotePanel: {
    authorText: "#B5AEA3",
  },
  mood: {
    selectedBackground: "#4C3326",
    selectedBorder: "#C8754D",
    selectedLabel: "#F2D5C5",
  },
  success: "#A9C4A9",
  error: "#E8A19A",
};

export const palette: Record<ThemeScheme, AppColors> = {
  light: lightColors,
  dark: darkColors,
};

export const colors = lightColors;

const lightShadows: ShadowSet = {
  card: {
    shadowColor: lightColors.content.primary,
    shadowOpacity: 0.06,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 3,
  },
  floating: {
    shadowColor: lightColors.primary.dark,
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

const darkShadows: ShadowSet = {
  card: {
    shadowColor: "#000000",
    shadowOpacity: 0.24,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 10 },
    elevation: 4,
  },
  floating: {
    shadowColor: "#000000",
    shadowOpacity: 0.42,
    shadowRadius: 22,
    shadowOffset: { width: 0, height: 12 },
    elevation: 9,
  },
  tabBar: {
    boxShadow: "0px 12px 36px rgba(0, 0, 0, 0.42)",
    elevation: 12,
  },
};

export const themeShadows: Record<ThemeScheme, ShadowSet> = {
  light: lightShadows,
  dark: darkShadows,
};

export const shadows = lightShadows;

export type ThemeVariables = {
  "--color-primary": string;
  "--color-primary-dark": string;
  "--color-primary-light": string;
  "--color-primary-soft": string;
  "--color-primary-apricot": string;
  "--color-background": string;
  "--color-surface": string;
  "--color-surface-elevated": string;
  "--color-surface-secondary": string;
  "--color-accent": string;
  "--color-accent-text": string;
  "--color-content-primary": string;
  "--color-content-secondary": string;
  "--color-content-muted": string;
  "--color-content-on-primary": string;
  "--color-content-on-tint": string;
  "--color-border": string;
  "--color-divider": string;
  "--color-glass-tint": string;
  "--color-glass-border": string;
  "--color-glass-border-strong": string;
  "--color-glass-fallback": string;
  "--color-tab-bar-active-label": string;
  "--color-tab-bar-bubble": string;
  "--color-tab-bar-active-icon": string;
  "--color-scene-sky": string;
  "--color-scene-sun": string;
  "--color-scene-hill-back": string;
  "--color-scene-hill-front": string;
  "--color-quote-panel-author-text": string;
  "--color-success": string;
  "--color-error": string;
};

function createThemeVariables(paletteColors: AppColors): ThemeVariables {
  return {
    "--color-primary": paletteColors.primary.DEFAULT,
    "--color-primary-dark": paletteColors.primary.dark,
    "--color-primary-light": paletteColors.primary.light,
    "--color-primary-soft": paletteColors.primary.soft,
    "--color-primary-apricot": paletteColors.primary.apricot,
    "--color-background": paletteColors.background,
    "--color-surface": paletteColors.surface.DEFAULT,
    "--color-surface-elevated": paletteColors.surface.elevated,
    "--color-surface-secondary": paletteColors.surface.secondary,
    "--color-accent": paletteColors.accent.DEFAULT,
    "--color-accent-text": paletteColors.accent.text,
    "--color-content-primary": paletteColors.content.primary,
    "--color-content-secondary": paletteColors.content.secondary,
    "--color-content-muted": paletteColors.content.muted,
    "--color-content-on-primary": paletteColors.content.onPrimary,
    "--color-content-on-tint": paletteColors.content.onTint,
    "--color-border": paletteColors.border,
    "--color-divider": paletteColors.divider,
    "--color-glass-tint": paletteColors.glass.tint,
    "--color-glass-border": paletteColors.glass.border,
    "--color-glass-border-strong": paletteColors.glass.borderStrong,
    "--color-glass-fallback": paletteColors.glass.fallback,
    "--color-tab-bar-active-label": paletteColors.tabBar.activeLabel,
    "--color-tab-bar-bubble": paletteColors.tabBar.bubble,
    "--color-tab-bar-active-icon": paletteColors.tabBar.activeIcon,
    "--color-scene-sky": paletteColors.scene.sky,
    "--color-scene-sun": paletteColors.scene.sun,
    "--color-scene-hill-back": paletteColors.scene.hillBack,
    "--color-scene-hill-front": paletteColors.scene.hillFront,
    "--color-quote-panel-author-text": paletteColors.quotePanel.authorText,
    "--color-success": paletteColors.success,
    "--color-error": paletteColors.error,
  };
}

export const themeVariables: Record<ThemeScheme, ThemeVariables> = {
  light: createThemeVariables(lightColors),
  dark: createThemeVariables(darkColors),
};

const themeColors = {
  primary: {
    DEFAULT: "var(--color-primary)",
    dark: "var(--color-primary-dark)",
    light: "var(--color-primary-light)",
    soft: "var(--color-primary-soft)",
    apricot: "var(--color-primary-apricot)",
  },
  background: "var(--color-background)",
  surface: {
    DEFAULT: "var(--color-surface)",
    elevated: "var(--color-surface-elevated)",
    secondary: "var(--color-surface-secondary)",
  },
  accent: {
    DEFAULT: "var(--color-accent)",
    text: "var(--color-accent-text)",
  },
  content: {
    primary: "var(--color-content-primary)",
    secondary: "var(--color-content-secondary)",
    muted: "var(--color-content-muted)",
    onPrimary: "var(--color-content-on-primary)",
    onTint: "var(--color-content-on-tint)",
  },
  border: "var(--color-border)",
  divider: "var(--color-divider)",
  success: "var(--color-success)",
  error: "var(--color-error)",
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

export {
  themeColors,
  spacing,
  radius,
  typography,
};
