import { createTheme, ThemeProvider as MuiThemeProvider, ThemeOptions } from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";
import { ReactNode } from "react";

// Extend Material Design 3 Theme Configuration
declare module "@mui/material/styles" {
  interface Palette {
    surface?: {
      main: string;
    };
  }
  interface PaletteOptions {
    surface?: {
      main: string;
    };
  }
  interface TypographyVariants {
    displayLarge?: React.CSSProperties;
    displayMedium?: React.CSSProperties;
    displaySmall?: React.CSSProperties;
    headlineLarge?: React.CSSProperties;
    headlineMedium?: React.CSSProperties;
    headlineSmall?: React.CSSProperties;
    titleLarge?: React.CSSProperties;
    titleMedium?: React.CSSProperties;
    titleSmall?: React.CSSProperties;
    bodyLarge?: React.CSSProperties;
    bodyMedium?: React.CSSProperties;
    bodySmall?: React.CSSProperties;
    labelLarge?: React.CSSProperties;
    labelMedium?: React.CSSProperties;
    labelSmall?: React.CSSProperties;
  }
  interface TypographyVariantsOptions {
    displayLarge?: React.CSSProperties;
    displayMedium?: React.CSSProperties;
    displaySmall?: React.CSSProperties;
    headlineLarge?: React.CSSProperties;
    headlineMedium?: React.CSSProperties;
    headlineSmall?: React.CSSProperties;
    titleLarge?: React.CSSProperties;
    titleMedium?: React.CSSProperties;
    titleSmall?: React.CSSProperties;
    bodyLarge?: React.CSSProperties;
    bodyMedium?: React.CSSProperties;
    bodySmall?: React.CSSProperties;
    labelLarge?: React.CSSProperties;
    labelMedium?: React.CSSProperties;
    labelSmall?: React.CSSProperties;
  }
}

// Material Design 3 Theme Configuration
const createMaterialTheme = (darkMode: boolean) => {
  const themeOptions: ThemeOptions = {
    palette: {
      mode: darkMode ? "dark" : "light",
      primary: {
        main: darkMode ? "#b3d9ff" : "#0073e6",
        light: darkMode ? "#e6f2ff" : "#80bfff",
        dark: darkMode ? "#004d99" : "#0059b3",
        contrastText: darkMode ? "#001d3d" : "#ffffff",
      },
      secondary: {
        main: darkMode ? "#a3ebf8" : "#0091a3",
        light: darkMode ? "#c7f7ff" : "#4db8cc",
        dark: darkMode ? "#004d56" : "#00636f",
        contrastText: darkMode ? "#001f26" : "#ffffff",
      },
      success: {
        main: "#4caf50",
        light: "#81c784",
        dark: "#388e3c",
      },
      warning: {
        main: "#ff9800",
        light: "#ffb74d",
        dark: "#f57c00",
      },
      error: {
        main: darkMode ? "#f2b8b5" : "#b3261e",
        light: darkMode ? "#f9dedc" : "#f2b8b5",
        dark: darkMode ? "#8c1d18" : "#8b0000",
        contrastText: darkMode ? "#601410" : "#ffffff",
      },
      background: {
        default: darkMode ? "#1c1b1f" : "#fffbfe",
        paper: darkMode ? "#2b2530" : "#ede7f0",
      },
      text: {
        primary: darkMode ? "#e8e0eb" : "#1c1b1f",
        secondary: darkMode ? "#938f99" : "#79747e",
      },
      divider: darkMode ? "#49454f" : "#cac4cf",
    },
    typography: {
      fontFamily: [
        "var(--font-jost)",
        "-apple-system",
        "BlinkMacSystemFont",
        '"Segoe UI"',
        "Roboto",
        '"Helvetica Neue"',
        "Arial",
        "sans-serif",
        '"Apple Color Emoji"',
        '"Segoe UI Emoji"',
        '"Segoe UI Symbol"',
      ].join(","),
      h1: {
        fontSize: "3.5rem",
        lineHeight: "4rem",
        fontWeight: 400,
        letterSpacing: 0,
      },
      h2: {
        fontSize: "2.8rem",
        lineHeight: "3.25rem",
        fontWeight: 400,
        letterSpacing: 0,
      },
      h3: {
        fontSize: "2.25rem",
        lineHeight: "2.75rem",
        fontWeight: 400,
        letterSpacing: 0,
      },
      h4: {
        fontSize: "2rem",
        lineHeight: "2.5rem",
        fontWeight: 500,
        letterSpacing: "0.015625rem",
      },
      h5: {
        fontSize: "1.75rem",
        lineHeight: "2.25rem",
        fontWeight: 500,
        letterSpacing: "0.015625rem",
      },
      h6: {
        fontSize: "1.5rem",
        lineHeight: "2rem",
        fontWeight: 500,
        letterSpacing: "0.015625rem",
      },
      body1: {
        fontSize: "1rem",
        lineHeight: "1.5rem",
        fontWeight: 400,
        letterSpacing: "0.03125rem",
      },
      body2: {
        fontSize: "0.875rem",
        lineHeight: "1.25rem",
        fontWeight: 400,
        letterSpacing: "0.0125rem",
      },
      caption: {
        fontSize: "0.75rem",
        lineHeight: "1rem",
        fontWeight: 500,
        letterSpacing: "0.03125rem",
      },
      button: {
        fontSize: "0.875rem",
        lineHeight: "1.25rem",
        fontWeight: 600,
        letterSpacing: "0.0625rem",
        textTransform: "none",
      },
    },
    shape: {
      borderRadius: 8,
    },
    components: {
      MuiButton: {
        styleOverrides: {
          root: {
            textTransform: "none",
            fontWeight: 500,
            borderRadius: "8px",
            padding: "8px 24px",
            transition: "all 300ms cubic-bezier(0.4, 0, 0.2, 1)",
            "&:hover": {
              transform: "translateY(-2px)",
            },
          },
          contained: {
            boxShadow: "0px 3px 6px rgba(0, 0, 0, 0.15)",
            "&:hover": {
              boxShadow: "0px 10px 20px rgba(0, 0, 0, 0.15)",
            },
          },
        },
      },
      MuiTextField: {
        styleOverrides: {
          root: {
            "& .MuiOutlinedInput-root": {
              borderRadius: "8px",
              transition: "all 200ms cubic-bezier(0.4, 0, 0.2, 1)",
              "&:hover": {
                boxShadow: "0px 1px 3px rgba(0, 0, 0, 0.12)",
              },
              "&.Mui-focused": {
                boxShadow: "0px 3px 6px rgba(0, 0, 0, 0.15)",
              },
            },
          },
        },
      },
      MuiCard: {
        styleOverrides: {
          root: {
            borderRadius: "12px",
            boxShadow: "0px 1px 3px rgba(0, 0, 0, 0.12), 0px 1px 2px rgba(0, 0, 0, 0.24)",
            transition: "all 300ms cubic-bezier(0.4, 0, 0.2, 1)",
            "&:hover": {
              boxShadow: "0px 10px 20px rgba(0, 0, 0, 0.15)",
            },
          },
        },
      },
      MuiAppBar: {
        styleOverrides: {
          root: {
            backgroundImage: "none",
            boxShadow: "0px 1px 3px rgba(0, 0, 0, 0.12), 0px 1px 2px rgba(0, 0, 0, 0.24)",
          },
        },
      },
      MuiDrawer: {
        styleOverrides: {
          root: {
            "& .MuiDrawer-paper": {
              boxShadow: "0px 3px 6px rgba(0, 0, 0, 0.15), 0px 2px 4px rgba(0, 0, 0, 0.12)",
            },
          },
        },
      },
      MuiDialog: {
        styleOverrides: {
          paper: {
            borderRadius: "12px",
            boxShadow: "0px 20px 40px rgba(0, 0, 0, 0.20)",
          },
        },
      },
      MuiChip: {
        styleOverrides: {
          root: {
            borderRadius: "8px",
          },
        },
      },
    },
  };

  return createTheme(themeOptions);
};

interface MaterialThemeProviderProps {
  children: ReactNode;
  darkMode?: boolean;
}

export function MaterialThemeProvider({
  children,
  darkMode = false,
}: MaterialThemeProviderProps) {
  const theme = createMaterialTheme(darkMode);

  return (
    <MuiThemeProvider theme={theme}>
      <CssBaseline />
      {children}
    </MuiThemeProvider>
  );
}
