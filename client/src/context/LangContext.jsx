import {extensionLabel} from '../i18n/extension.js'
import {shopLabel} from '../i18n/shop.js'
import {formLabel} from '../i18n/forms.js'
import {publicLabel} from '../i18n/public.js';
import { createContext, useContext, useEffect, useState } from 'react';
import { strings } from '../i18n/strings.js';

const Ctx = createContext({ lang: 'en', setLang() {}, t: (k) => k });
export const useLang = () => useContext(Ctx);

export function LangProvider({ children }) {
  const [lang, setLang] = useState(() => {
    try { return localStorage.getItem('lang') || 'en'; } catch { return 'en'; }
  });
  useEffect(() => {
    document.documentElement.lang = lang;
    try { localStorage.setItem('lang', lang); } catch { /* ignore */ }
  }, [lang]);
  const t = (key) => extensionLabel(lang,key) ?? shopLabel(lang,key) ?? formLabel(lang,key) ?? publicLabel(lang,key) ?? strings[lang]?.[key] ?? strings.en[key] ?? key;
  return <Ctx.Provider value={{ lang, setLang, t }}>{children}</Ctx.Provider>;
}
