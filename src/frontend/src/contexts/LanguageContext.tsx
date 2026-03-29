import type React from "react";
import { createContext, useContext, useState } from "react";

export interface Language {
  code: string;
  name: string;
  nativeName: string;
}

interface LanguageContextValue {
  language: Language;
  setLanguage: (lang: Language) => void;
}

const DEFAULT_LANGUAGE: Language = {
  code: "en",
  name: "English",
  nativeName: "English",
};

const LanguageContext = createContext<LanguageContextValue>({
  language: DEFAULT_LANGUAGE,
  setLanguage: () => {},
});

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>(() => {
    try {
      const stored = localStorage.getItem("gharbuilder_language");
      if (stored) return JSON.parse(stored) as Language;
    } catch {
      // ignore
    }
    return DEFAULT_LANGUAGE;
  });

  const setLanguage = (lang: Language) => {
    localStorage.setItem("gharbuilder_language", JSON.stringify(lang));
    setLanguageState(lang);
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
