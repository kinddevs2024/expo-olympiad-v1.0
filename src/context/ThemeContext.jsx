import { createContext, useContext, useState, useEffect } from "react";
import AsyncStorage from '@react-native-async-storage/async-storage';

const ThemeContext = createContext(null);

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within ThemeProvider");
  }
  return context;
};

const THEMES = {
  dark: {
    name: "dark",
    bgPrimary: "#000000",
    bgSecondary: "#0a0a0a",
    bgTertiary: "#141414",
    textPrimary: "#ffffff",
    textSecondary: "#a0a0a0",
    textTertiary: "#666666",
    accent: "#ffffff",
    border: "rgba(255, 255, 255, 0.1)",
    borderHover: "rgba(255, 255, 255, 0.3)",
    glow: "rgba(255, 255, 255, 0.3)",
    glowStrong: "rgba(255, 255, 255, 0.5)",
    success: "#00ff00",
    error: "#ff0000",
    warning: "#ffff00",
  },
  light: {
    name: "light",
    bgPrimary: "#ffffff",
    bgSecondary: "#f5f5f5",
    bgTertiary: "#e8e8e8",
    textPrimary: "#000000",
    textSecondary: "#4a4a4a",
    textTertiary: "#888888",
    accent: "#000000",
    border: "rgba(0, 0, 0, 0.1)",
    borderHover: "rgba(0, 0, 0, 0.3)",
    glow: "rgba(0, 0, 0, 0.1)",
    glowStrong: "rgba(0, 0, 0, 0.2)",
    success: "#00aa00",
    error: "#cc0000",
    warning: "#ccaa00",
  },
};

const DEFAULT_CUSTOM_THEME = {
  name: "custom",
  bgPrimary: "#1a1a2e",
  bgSecondary: "#16213e",
  bgTertiary: "#0f3460",
  textPrimary: "#e94560",
  textSecondary: "#c4c4c4",
  textTertiary: "#8b8b8b",
  accent: "#e94560",
  border: "rgba(233, 69, 96, 0.2)",
  borderHover: "rgba(233, 69, 96, 0.4)",
  glow: "rgba(233, 69, 96, 0.3)",
  glowStrong: "rgba(233, 69, 96, 0.5)",
  success: "#00ff88",
  error: "#ff4444",
  warning: "#ffaa00",
};

const STORAGE_KEYS = {
  theme: "olympiad_theme",
  customTheme: "olympiad_custom_theme",
  itemsPerPage: "olympiad_items_per_page",
};

export const ThemeProvider = ({ children }) => {
  const [currentTheme, setCurrentTheme] = useState("light");
  const [customTheme, setCustomTheme] = useState(DEFAULT_CUSTOM_THEME);
  const [itemsPerPage, setItemsPerPage] = useState(12);

  // Load settings from AsyncStorage on mount
  useEffect(() => {
    const loadSettings = async () => {
      try {
        const savedTheme = await AsyncStorage.getItem(STORAGE_KEYS.theme) || "light";
        const savedCustomTheme = await AsyncStorage.getItem(STORAGE_KEYS.customTheme);
        const savedItemsPerPage = await AsyncStorage.getItem(STORAGE_KEYS.itemsPerPage);

        if (savedCustomTheme) {
          try {
            setCustomTheme(JSON.parse(savedCustomTheme));
          } catch (e) {
            console.error("Error parsing custom theme:", e);
          }
        }

        if (savedItemsPerPage) {
          const parsed = parseInt(savedItemsPerPage, 10);
          if (!isNaN(parsed) && parsed > 0) {
            setItemsPerPage(parsed);
          }
        }

        setCurrentTheme(savedTheme);
      } catch (error) {
        console.error("Error loading theme settings:", error);
      }
    };

    loadSettings();
  }, []);

  const changeTheme = async (themeName) => {
    if (THEMES[themeName] || themeName === "custom") {
      setCurrentTheme(themeName);
      try {
        await AsyncStorage.setItem(STORAGE_KEYS.theme, themeName);
      } catch (error) {
        console.error("Error saving theme:", error);
      }
    }
  };

  const updateCustomTheme = async (themeUpdates) => {
    const updated = { ...customTheme, ...themeUpdates };
    setCustomTheme(updated);
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.customTheme, JSON.stringify(updated));
    } catch (error) {
      console.error("Error saving custom theme:", error);
    }

    // If custom theme is active, apply changes immediately
    if (currentTheme === "custom") {
      setCurrentTheme("custom"); // Trigger re-render
    }
  };

  const updateItemsPerPage = async (count) => {
    const num = parseInt(count, 10);
    if (!isNaN(num) && num > 0) {
      setItemsPerPage(num);
      try {
        await AsyncStorage.setItem(STORAGE_KEYS.itemsPerPage, num.toString());
      } catch (error) {
        console.error("Error saving items per page:", error);
      }
    }
  };

  const resetCustomTheme = async () => {
    setCustomTheme(DEFAULT_CUSTOM_THEME);
    try {
      await AsyncStorage.setItem(
        STORAGE_KEYS.customTheme,
        JSON.stringify(DEFAULT_CUSTOM_THEME)
      );
    } catch (error) {
      console.error("Error resetting custom theme:", error);
    }
    if (currentTheme === "custom") {
      setCurrentTheme("custom"); // Trigger re-render
    }
  };

  const getTheme = () => {
    return currentTheme === "custom" ? customTheme : THEMES[currentTheme];
  };

  const value = {
    currentTheme,
    customTheme,
    itemsPerPage,
    changeTheme,
    updateCustomTheme,
    updateItemsPerPage,
    resetCustomTheme,
    getTheme,
    availableThemes: Object.keys(THEMES).concat("custom"),
  };

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
};

