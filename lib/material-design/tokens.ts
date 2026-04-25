/**
 * Material Design 3 Color System
 * Plan Karo Admin Panel - Material Design Theme
 * 
 * This file defines the Material Design tokens that follow Google's Material Design 3
 * guidelines while maintaining compatibility with the existing Tailwind setup.
 */

export const materialDesignTokens = {
  // Primary Color - Deep Blue (Professional & Trustworthy)
  primary: {
    0: "#000000",
    10: "#001d3d",
    20: "#003366",
    25: "#004c99",
    30: "#0059b3",
    35: "#0066cc",
    40: "#0073e6",
    50: "#4da6ff",
    60: "#80bfff",
    70: "#b3d9ff",
    80: "#e6f2ff",
    90: "#f2f9ff",
    95: "#f9faff",
    99: "#fffbfe",
    100: "#ffffff",
  },

  // Secondary Color - Teal (Professional accent)
  secondary: {
    0: "#000000",
    10: "#001f26",
    20: "#00363d",
    25: "#004d56",
    30: "#00636f",
    35: "#007a89",
    40: "#0091a3",
    50: "#4db8cc",
    60: "#7fe0f0",
    70: "#a3ebf8",
    80: "#c7f7ff",
    90: "#e0f8ff",
    95: "#effaff",
    99: "#f9fffe",
    100: "#ffffff",
  },

  // Tertiary Color - Orange (Warm accent for CTAs)
  tertiary: {
    0: "#000000",
    10: "#331400",
    20: "#663300",
    25: "#805c00",
    30: "#998800",
    35: "#b3a600",
    40: "#cccc00",
    50: "#ffeb99",
    60: "#fff4cc",
    70: "#fffde6",
    80: "#fffff0",
    90: "#fffff7",
    95: "#fffffa",
    99: "#fffffe",
    100: "#ffffff",
  },

  // Error Color - Red (For destructive actions)
  error: {
    0: "#000000",
    10: "#410002",
    20: "#690005",
    25: "#7e0007",
    30: "#93000a",
    35: "#a80710",
    40: "#b3261e",
    50: "#f9dedc",
    60: "#f2b8b5",
    70: "#ec988f",
    80: "#f2b8b5",
    90: "#f9dedc",
    95: "#fceeee",
    99: "#fffbf9",
    100: "#ffffff",
  },

  // Neutral Color - Gray (Backgrounds and text)
  neutral: {
    0: "#000000",
    10: "#1c1b1f",
    20: "#313033",
    25: "#3f3d42",
    30: "#49454f",
    35: "#54505a",
    40: "#5f5b66",
    50: "#79747e",
    60: "#938f99",
    70: "#aca7b0",
    80: "#c5bcc4",
    90: "#ddd7e1",
    95: "#ede7f0",
    99: "#fffbfe",
    100: "#ffffff",
  },

  // Neutral Variant Color (Gray tint)
  neutralVariant: {
    0: "#000000",
    10: "#201a1f",
    20: "#352f37",
    25: "#413740",
    30: "#4a424b",
    35: "#534d56",
    40: "#5d5661",
    50: "#79747e",
    60: "#938f99",
    70: "#aca7b0",
    80: "#c5bcc4",
    90: "#ddd7e1",
    95: "#ede7f0",
    99: "#fffbfe",
    100: "#ffffff",
  },
};

/**
 * Material Design Semantic Colors
 * Maps abstract concepts to Material color palette
 */
export const materialSemanticColors = {
  light: {
    // Surface colors
    surface: "#fffbfe",
    surfaceDim: "#ded8e1",
    surfaceBright: "#fffbfe",
    surfaceContainerLowest: "#ffffff",
    surfaceContainerLow: "#f7f2fa",
    surfaceContainer: "#ede7f0",
    surfaceContainerHigh: "#e8e0eb",
    surfaceContainerHighest: "#e2dce6",

    // Primary colors
    primary: "#0073e6",
    onPrimary: "#ffffff",
    primaryContainer: "#e6f2ff",
    onPrimaryContainer: "#001d3d",

    // Secondary colors
    secondary: "#0091a3",
    onSecondary: "#ffffff",
    secondaryContainer: "#c7f7ff",
    onSecondaryContainer: "#001f26",

    // Tertiary colors
    tertiary: "#b3a600",
    onTertiary: "#ffffff",
    tertiaryContainer: "#fffde6",
    onTertiaryContainer: "#331400",

    // Error colors
    error: "#b3261e",
    onError: "#ffffff",
    errorContainer: "#f9dedc",
    onErrorContainer: "#410002",

    // Neutral
    background: "#fffbfe",
    onBackground: "#1c1b1f",
    outline: "#79747e",
    outlineVariant: "#cac4cf",

    // Inverse
    inverseSurface: "#313033",
    inverseOnSurface: "#f5eff7",
    inversePrimary: "#b3d9ff",

    // Scrim
    scrim: "#000000",
  },

  dark: {
    // Surface colors
    surface: "#1c1b1f",
    surfaceDim: "#1c1b1f",
    surfaceBright: "#49454f",
    surfaceContainerLowest: "#0f0d13",
    surfaceContainerLow: "#241d26",
    surfaceContainer: "#2b2530",
    surfaceContainerHigh: "#36303a",
    surfaceContainerHighest: "#413740",

    // Primary colors
    primary: "#b3d9ff",
    onPrimary: "#001d3d",
    primaryContainer: "#004d99",
    onPrimaryContainer: "#e6f2ff",

    // Secondary colors
    secondary: "#a3ebf8",
    onSecondary: "#001f26",
    secondaryContainer: "#004d56",
    onSecondaryContainer: "#c7f7ff",

    // Tertiary colors
    tertiary: "#ffeb99",
    onTertiary: "#331400",
    tertiaryContainer: "#805c00",
    onTertiaryContainer: "#fffde6",

    // Error colors
    error: "#f2b8b5",
    onError: "#601410",
    errorContainer: "#8c1d18",
    onErrorContainer: "#f9dedc",

    // Neutral
    background: "#1c1b1f",
    onBackground: "#e8e0eb",
    outline: "#938f99",
    outlineVariant: "#49454f",

    // Inverse
    inverseSurface: "#e8e0eb",
    inverseOnSurface: "#313033",
    inversePrimary: "#0073e6",

    // Scrim
    scrim: "#000000",
  },
};

/**
 * Material Design Typography Scale
 * Following Material Design 3 type scale guidelines
 */
export const materialTypography = {
  displayLarge: {
    fontSize: "3.5rem",
    lineHeight: "4rem",
    letterSpacing: "0",
    fontWeight: 400,
  },
  displayMedium: {
    fontSize: "2.8rem",
    lineHeight: "3.25rem",
    letterSpacing: "0",
    fontWeight: 400,
  },
  displaySmall: {
    fontSize: "2.25rem",
    lineHeight: "2.75rem",
    letterSpacing: "0",
    fontWeight: 400,
  },

  headlineLarge: {
    fontSize: "2rem",
    lineHeight: "2.5rem",
    letterSpacing: "0",
    fontWeight: 400,
  },
  headlineMedium: {
    fontSize: "1.75rem",
    lineHeight: "2.25rem",
    letterSpacing: "0",
    fontWeight: 400,
  },
  headlineSmall: {
    fontSize: "1.5rem",
    lineHeight: "2rem",
    letterSpacing: "0",
    fontWeight: 400,
  },

  titleLarge: {
    fontSize: "1.375rem",
    lineHeight: "1.75rem",
    letterSpacing: "0.0125rem",
    fontWeight: 500,
  },
  titleMedium: {
    fontSize: "1rem",
    lineHeight: "1.5rem",
    letterSpacing: "0.009375rem",
    fontWeight: 500,
  },
  titleSmall: {
    fontSize: "0.875rem",
    lineHeight: "1.25rem",
    letterSpacing: "0.0071875rem",
    fontWeight: 500,
  },

  bodyLarge: {
    fontSize: "1rem",
    lineHeight: "1.5rem",
    letterSpacing: "0.03125rem",
    fontWeight: 400,
  },
  bodyMedium: {
    fontSize: "0.875rem",
    lineHeight: "1.25rem",
    letterSpacing: "0.0234375rem",
    fontWeight: 400,
  },
  bodySmall: {
    fontSize: "0.75rem",
    lineHeight: "1rem",
    letterSpacing: "0.0234375rem",
    fontWeight: 400,
  },

  labelLarge: {
    fontSize: "0.875rem",
    lineHeight: "1.25rem",
    letterSpacing: "0.0071875rem",
    fontWeight: 500,
  },
  labelMedium: {
    fontSize: "0.75rem",
    lineHeight: "1rem",
    letterSpacing: "0.0390625rem",
    fontWeight: 500,
  },
  labelSmall: {
    fontSize: "0.6875rem",
    lineHeight: "1rem",
    letterSpacing: "0.03125rem",
    fontWeight: 500,
  },
};

/**
 * Material Design Spacing Scale (8px base unit)
 */
export const materialSpacing = {
  0: "0px",
  1: "4px",
  2: "8px",
  3: "12px",
  4: "16px",
  5: "20px",
  6: "24px",
  7: "28px",
  8: "32px",
  9: "36px",
  10: "40px",
  11: "44px",
  12: "48px",
  13: "52px",
  14: "56px",
  15: "60px",
  16: "64px",
};

/**
 * Material Design Shape/Corner Radius
 */
export const materialShape = {
  none: "0px",
  extraSmall: "4px",
  small: "8px",
  medium: "12px",
  large: "16px",
  extraLarge: "28px",
  full: "999px",
};

/**
 * Material Design Elevation (Shadows)
 * Following Material Design 3 elevation system
 */
export const materialElevation = {
  0: "none",
  1: "0px 1px 3px rgba(0, 0, 0, 0.12), 0px 1px 2px rgba(0, 0, 0, 0.24)",
  2: "0px 3px 6px rgba(0, 0, 0, 0.15), 0px 2px 4px rgba(0, 0, 0, 0.12)",
  3: "0px 10px 20px rgba(0, 0, 0, 0.15), 0px 3px 6px rgba(0, 0, 0, 0.10)",
  4: "0px 15px 25px rgba(0, 0, 0, 0.15), 0px 5px 10px rgba(0, 0, 0, 0.05)",
  5: "0px 20px 40px rgba(0, 0, 0, 0.20)",
};

/**
 * Material Design Motion
 * Timing for animations following Material Design principles
 */
export const materialMotion = {
  // Standard easing curves
  easing: {
    linear: "linear",
    standard: "cubic-bezier(0.4, 0, 0.2, 1)",
    decelerate: "cubic-bezier(0, 0, 0.2, 1)",
    accelerate: "cubic-bezier(0.4, 0, 1, 1)",
    emphasized: "cubic-bezier(0.2, 0, 0, 1)",
  },
  // Standard durations (in milliseconds)
  duration: {
    short1: 50,
    short2: 100,
    short3: 150,
    short4: 200,
    medium1: 250,
    medium2: 300,
    medium3: 350,
    medium4: 400,
    long1: 450,
    long2: 500,
    long3: 550,
    long4: 600,
    extraLong1: 700,
    extraLong2: 800,
    extraLong3: 900,
    extraLong4: 1000,
  },
};

/**
 * Material Design State System
 * Color modifications for interactive states
 */
export const materialStateColors = {
  hover: 0.08,    // 8% overlay
  focus: 0.12,    // 12% overlay
  pressed: 0.12,  // 12% overlay
  activated: 0.12, // 12% overlay
  disabled: 0.38,  // 38% opacity for disabled
};

export default {
  tokens: materialDesignTokens,
  semanticColors: materialSemanticColors,
  typography: materialTypography,
  spacing: materialSpacing,
  shape: materialShape,
  elevation: materialElevation,
  motion: materialMotion,
  stateColors: materialStateColors,
};
