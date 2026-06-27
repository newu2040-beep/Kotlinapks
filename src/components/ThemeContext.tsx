import React, { createContext, useContext, useState, useEffect } from "react";
import { AppSettings } from "../types.ts";

interface ThemeContextType {
  settings: AppSettings;
  updateSetting: <K extends keyof AppSettings>(key: K, value: AppSettings[K]) => void;
  isDark: boolean;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<AppSettings>(() => {
    const cached = localStorage.getItem("kotlinapk_settings");
    if (cached) {
      try {
        return JSON.parse(cached);
      } catch (e) {
        // Fallback
      }
    }
    return {
      theme: "dark",
      pastelTheme: "blue",
      animations: true,
      notifications: true,
      language: "en",
    };
  });

  const [isDark, setIsDark] = useState(true);

  useEffect(() => {
    localStorage.setItem("kotlinapk_settings", JSON.stringify(settings));
    
    // Calculate Dark Mode
    if (settings.theme === "system") {
      const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
      setIsDark(prefersDark);
    } else {
      setIsDark(settings.theme === "dark");
    }
  }, [settings]);

  useEffect(() => {
    // Add dark/light class to root element
    const root = document.documentElement;
    if (isDark) {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    
    // Set pastel accent variable on document
    const pastelColors: Record<AppSettings["pastelTheme"], string> = {
      pink: "244, 63, 94",     // Rose
      blue: "59, 130, 246",    // Blue
      purple: "139, 92, 246",  // Violet
      mint: "16, 185, 129",    // Emerald
      peach: "249, 115, 22",   // Orange
      lavender: "168, 85, 247",// Purple
      sky: "14, 165, 233",     // Sky
      coral: "239, 68, 68",     // Red
      green: "34, 197, 94",    // Green
    };

    root.style.setProperty("--accent-rgb", pastelColors[settings.pastelTheme]);
  }, [isDark, settings.pastelTheme]);

  const updateSetting = <K extends keyof AppSettings>(key: K, value: AppSettings[K]) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <ThemeContext.Provider value={{ settings, updateSetting, isDark }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useAppTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useAppTheme must be used within a ThemeProvider");
  }
  return context;
};
