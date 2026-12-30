'use client';

import { createContext, useContext, useEffect, useState, type Dispatch, type ReactNode, type SetStateAction } from 'react';

export type SiteLanguage = 'prs' | 'en';

interface LanguageContextValue {
  lang: SiteLanguage;
  setLang: Dispatch<SetStateAction<SiteLanguage>>;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children, initialLang }: { children: ReactNode; initialLang: SiteLanguage }) {
  const [lang, setLang] = useState<SiteLanguage>(initialLang);

  useEffect(() => {
    document.documentElement.lang = lang === 'prs' ? 'fa-AF' : 'en';
    document.documentElement.dir = lang === 'prs' ? 'rtl' : 'ltr';
  }, [lang]);

  return <LanguageContext.Provider value={{ lang, setLang }}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const value = useContext(LanguageContext);
  if (!value) throw new Error('useLanguage must be used inside LanguageProvider');
  return value;
}
