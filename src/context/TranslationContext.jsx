import { createContext, useContext, useState, useEffect } from "react";
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Localization from 'expo-localization';

const TranslationContext = createContext(null);

export const useTranslation = () => {
  const context = useContext(TranslationContext);
  if (!context) {
    throw new Error("useTranslation must be used within TranslationProvider");
  }
  return context;
};

const STORAGE_KEY = "olympiad_auto_translate";
const STORAGE_LANGUAGE_KEY = "olympiad_translate_language";

// Map locale to language code
const mapLocaleToLanguage = (locale) => {
  if (!locale) return "en";
  const localeLower = locale.toLowerCase();
  const langCode = localeLower.split("-")[0];
  return langCode || "en";
};

export const TranslationProvider = ({ children }) => {
  const [autoTranslate, setAutoTranslate] = useState(true);
  const [targetLanguage, setTargetLanguage] = useState("en");
  const [isTranslating, setIsTranslating] = useState(false);

  // Load settings from AsyncStorage on mount
  useEffect(() => {
    const loadSettings = async () => {
      try {
        const savedAutoTranslate = await AsyncStorage.getItem(STORAGE_KEY);
        const savedLanguage = await AsyncStorage.getItem(STORAGE_LANGUAGE_KEY);
        
        if (savedAutoTranslate !== null) {
          setAutoTranslate(savedAutoTranslate === "true");
        }
        
        if (savedLanguage) {
          setTargetLanguage(savedLanguage);
        } else {
          // Fallback to device language
          const deviceLang = mapLocaleToLanguage(Localization.locale);
          setTargetLanguage(deviceLang);
        }
      } catch (error) {
        console.error("Error loading translation settings:", error);
      }
    };

    loadSettings();
  }, []);

  // Toggle auto-translate
  const toggleAutoTranslate = async (enabled) => {
    setAutoTranslate(enabled);
    try {
      await AsyncStorage.setItem(STORAGE_KEY, enabled.toString());
    } catch (error) {
      console.error("Error saving auto-translate setting:", error);
    }
  };

  // Change target language
  const changeLanguage = async (lang) => {
    if (lang === targetLanguage) return;
    
    setTargetLanguage(lang);
    try {
      await AsyncStorage.setItem(STORAGE_LANGUAGE_KEY, lang);
    } catch (error) {
      console.error("Error saving language setting:", error);
    }
  };

  // Initialize from Google locale (for OAuth)
  const initializeFromGoogleLocale = async (googleLocale) => {
    if (googleLocale) {
      const mappedLang = mapLocaleToLanguage(googleLocale);
      setTargetLanguage(mappedLang);
      try {
        await AsyncStorage.setItem(STORAGE_LANGUAGE_KEY, mappedLang);
      } catch (error) {
        console.error("Error saving Google locale:", error);
      }
    }
  };

  // Translate page (simplified for React Native - would need translation service)
  const translatePage = async (lang) => {
    if (!lang || lang === "en") return;
    
    setIsTranslating(true);
    // In React Native, translation would need to be handled differently
    // This is a placeholder for future implementation
    setTimeout(() => {
      setIsTranslating(false);
    }, 1000);
  };

  const value = {
    autoTranslate,
    targetLanguage,
    isTranslating,
    toggleAutoTranslate,
    changeLanguage,
    translatePage,
    initializeFromGoogleLocale,
    availableLanguages: [
      { code: "en", name: "English" },
      { code: "es", name: "Español" },
      { code: "fr", name: "Français" },
      { code: "de", name: "Deutsch" },
      { code: "ru", name: "Русский" },
      { code: "zh", name: "中文" },
      { code: "ja", name: "日本語" },
      { code: "ar", name: "العربية" },
      { code: "pt", name: "Português" },
      { code: "it", name: "Italiano" },
      { code: "ko", name: "한국어" },
      { code: "hi", name: "हिन्दी" },
      { code: "tr", name: "Türkçe" },
      { code: "uz", name: "Oʻzbek" },
    ],
  };

  return (
    <TranslationContext.Provider value={value}>
      {children}
    </TranslationContext.Provider>
  );
};

