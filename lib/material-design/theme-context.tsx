"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { ThemeProvider as MuiThemeProvider } from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";
import { createMaterialTheme } from "@/lib/material-design/theme-provider";

interface MaterialThemeContextType {
  darkMode: boolean;
  toggleDarkMode: () => void;
}

const MaterialThemeContext = createContext<MaterialThemeContextType | undefined>(
  undefined
);

export function useMaterialTheme() {
  const context = useContext(MaterialThemeContext);
  if (!context) {
    throw new Error("useMaterialTheme must be used within MaterialThemeProvider");
  }
  return context;
}

export function MaterialThemeContextProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [darkMode, setDarkMode] = useState(false);
  const [mounted, setMounted] = useState(false);

  // Load theme from localStorage on mount
  useEffect(() => {
    const savedTheme = localStorage.getItem("theme") || "light";
    setDarkMode(savedTheme === "dark");
    setMounted(true);
  }, []);

  const toggleDarkMode = () => {
    setDarkMode((prev) => {
      const newMode = !prev;
      localStorage.setItem("theme", newMode ? "dark" : "light");
      return newMode;
    });
  };

  if (!mounted) {
    return <>{children}</>;
  }

  const theme = createMaterialTheme(darkMode);

  return (
    <MaterialThemeContext.Provider value={{ darkMode, toggleDarkMode }}>
      <MuiThemeProvider theme={theme}>
        <CssBaseline />
        {children}
      </MuiThemeProvider>
    </MaterialThemeContext.Provider>
  );
}
