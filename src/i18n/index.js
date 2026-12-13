import React, { createContext, useContext, useMemo } from 'react';
import { NativeModules, Platform } from 'react-native';
import L_en from './locales/en';
const en = L_en;
import L_af from './locales/af';
import L_sq from './locales/sq';
import L_am from './locales/am';
import L_ar from './locales/ar';
import L_hy from './locales/hy';
import L_az from './locales/az';
import L_eu from './locales/eu';
import L_be from './locales/be';
import L_bn from './locales/bn';
import L_bs from './locales/bs';
import L_bg from './locales/bg';
import L_ca from './locales/ca';
import L_ceb from './locales/ceb';
import L_zh_CN from './locales/zh-CN';
import L_zh_TW from './locales/zh-TW';
import L_hr from './locales/hr';
import L_cs from './locales/cs';
import L_da from './locales/da';
import L_nl from './locales/nl';
import L_et from './locales/et';
import L_fil from './locales/fil';
import L_fi from './locales/fi';
import L_fr from './locales/fr';
import L_gl from './locales/gl';
import L_ka from './locales/ka';
import L_de from './locales/de';
import L_el from './locales/el';
import L_gu from './locales/gu';
import L_ht from './locales/ht';
import L_ha from './locales/ha';
import L_he from './locales/he';
import L_hi from './locales/hi';
import L_hu from './locales/hu';
import L_is from './locales/is';
import L_ig from './locales/ig';
import L_id from './locales/id';
import L_ga from './locales/ga';
import L_it from './locales/it';
import L_ja from './locales/ja';
import L_jv from './locales/jv';
import L_kn from './locales/kn';
import L_kk from './locales/kk';
import L_km from './locales/km';
import L_rw from './locales/rw';
import L_ko from './locales/ko';
import L_ku from './locales/ku';
import L_ky from './locales/ky';
import L_lo from './locales/lo';
import L_lv from './locales/lv';
import L_lt from './locales/lt';
import L_lb from './locales/lb';
import L_mk from './locales/mk';
import L_mg from './locales/mg';
import L_ms from './locales/ms';
import L_ml from './locales/ml';
import L_mt from './locales/mt';
import L_mr from './locales/mr';
import L_mn from './locales/mn';
import L_my from './locales/my';
import L_ne from './locales/ne';
import L_no from './locales/no';
import L_ny from './locales/ny';
import L_or from './locales/or';
import L_ps from './locales/ps';
import L_fa from './locales/fa';
import L_pl from './locales/pl';
import L_pt from './locales/pt';
import L_pa from './locales/pa';
import L_ro from './locales/ro';
import L_ru from './locales/ru';
import L_sr from './locales/sr';
import L_st from './locales/st';
import L_sn from './locales/sn';
import L_sd from './locales/sd';
import L_si from './locales/si';
import L_sk from './locales/sk';
import L_sl from './locales/sl';
import L_so from './locales/so';
import L_es from './locales/es';
import L_su from './locales/su';
import L_sw from './locales/sw';
import L_sv from './locales/sv';
import L_tg from './locales/tg';
import L_ta from './locales/ta';
import L_tt from './locales/tt';
import L_te from './locales/te';
import L_th from './locales/th';
import L_tr from './locales/tr';
import L_tk from './locales/tk';
import L_uk from './locales/uk';
import L_ur from './locales/ur';
import L_ug from './locales/ug';
import L_uz from './locales/uz';
import L_vi from './locales/vi';
import L_cy from './locales/cy';
import L_xh from './locales/xh';
import L_yo from './locales/yo';
import L_zu from './locales/zu';

// 99 languages. English is the source; the others are machine-translated (see UPDATE_NOTES.md).
// To add a language: create ./locales/<code>.js (copy en.js), import it above and list it here.
const DICTS = {
  "en": L_en,
  "af": L_af,
  "sq": L_sq,
  "am": L_am,
  "ar": L_ar,
  "hy": L_hy,
  "az": L_az,
  "eu": L_eu,
  "be": L_be,
  "bn": L_bn,
  "bs": L_bs,
  "bg": L_bg,
  "ca": L_ca,
  "ceb": L_ceb,
  "zh-CN": L_zh_CN,
  "zh-TW": L_zh_TW,
  "hr": L_hr,
  "cs": L_cs,
  "da": L_da,
  "nl": L_nl,
  "et": L_et,
  "fil": L_fil,
  "fi": L_fi,
  "fr": L_fr,
  "gl": L_gl,
  "ka": L_ka,
  "de": L_de,
  "el": L_el,
  "gu": L_gu,
  "ht": L_ht,
  "ha": L_ha,
  "he": L_he,
  "hi": L_hi,
  "hu": L_hu,
  "is": L_is,
  "ig": L_ig,
  "id": L_id,
  "ga": L_ga,
  "it": L_it,
  "ja": L_ja,
  "jv": L_jv,
  "kn": L_kn,
  "kk": L_kk,
  "km": L_km,
  "rw": L_rw,
  "ko": L_ko,
  "ku": L_ku,
  "ky": L_ky,
  "lo": L_lo,
  "lv": L_lv,
  "lt": L_lt,
  "lb": L_lb,
  "mk": L_mk,
  "mg": L_mg,
  "ms": L_ms,
  "ml": L_ml,
  "mt": L_mt,
  "mr": L_mr,
  "mn": L_mn,
  "my": L_my,
  "ne": L_ne,
  "no": L_no,
  "ny": L_ny,
  "or": L_or,
  "ps": L_ps,
  "fa": L_fa,
  "pl": L_pl,
  "pt": L_pt,
  "pa": L_pa,
  "ro": L_ro,
  "ru": L_ru,
  "sr": L_sr,
  "st": L_st,
  "sn": L_sn,
  "sd": L_sd,
  "si": L_si,
  "sk": L_sk,
  "sl": L_sl,
  "so": L_so,
  "es": L_es,
  "su": L_su,
  "sw": L_sw,
  "sv": L_sv,
  "tg": L_tg,
  "ta": L_ta,
  "tt": L_tt,
  "te": L_te,
  "th": L_th,
  "tr": L_tr,
  "tk": L_tk,
  "uk": L_uk,
  "ur": L_ur,
  "ug": L_ug,
  "uz": L_uz,
  "vi": L_vi,
  "cy": L_cy,
  "xh": L_xh,
  "yo": L_yo,
  "zu": L_zu,
};

export const LANGUAGES = [
  { code: "en", name: "English" },
  { code: "af", name: "Afrikaans" },
  { code: "az", name: "Azərbaycan" },
  { code: "su", name: "Basa Sunda" },
  { code: "bs", name: "Bosanski" },
  { code: "ca", name: "Català" },
  { code: "ceb", name: "Cebuano" },
  { code: "cs", name: "Čeština" },
  { code: "ny", name: "Chichewa" },
  { code: "sn", name: "ChiShona" },
  { code: "cy", name: "Cymraeg" },
  { code: "da", name: "Dansk" },
  { code: "de", name: "Deutsch" },
  { code: "yo", name: "Èdè Yorùbá" },
  { code: "et", name: "Eesti" },
  { code: "es", name: "Español" },
  { code: "eu", name: "Euskara" },
  { code: "fil", name: "Filipino" },
  { code: "fr", name: "Français" },
  { code: "ga", name: "Gaeilge" },
  { code: "gl", name: "Galego" },
  { code: "ha", name: "Hausa" },
  { code: "hr", name: "Hrvatski" },
  { code: "ig", name: "Igbo" },
  { code: "rw", name: "Ikinyarwanda" },
  { code: "id", name: "Indonesia" },
  { code: "xh", name: "IsiXhosa" },
  { code: "zu", name: "IsiZulu" },
  { code: "is", name: "Íslenska" },
  { code: "it", name: "Italiano" },
  { code: "jv", name: "Jawa" },
  { code: "sw", name: "Kiswahili" },
  { code: "ht", name: "Kreyòl ayisyen" },
  { code: "ku", name: "Kurdî" },
  { code: "lv", name: "Latviešu" },
  { code: "lb", name: "Lëtzebuergesch" },
  { code: "lt", name: "Lietuvių" },
  { code: "hu", name: "Magyar" },
  { code: "mg", name: "Malagasy" },
  { code: "mt", name: "Malti" },
  { code: "ms", name: "Melayu" },
  { code: "nl", name: "Nederlands" },
  { code: "no", name: "Norsk" },
  { code: "uz", name: "O‘zbek" },
  { code: "pl", name: "Polski" },
  { code: "pt", name: "Português" },
  { code: "ro", name: "Română" },
  { code: "st", name: "Sesotho" },
  { code: "sq", name: "Shqip" },
  { code: "sk", name: "Slovenčina" },
  { code: "sl", name: "Slovenščina" },
  { code: "so", name: "Soomaali" },
  { code: "fi", name: "Suomi" },
  { code: "sv", name: "Svenska" },
  { code: "vi", name: "Tiếng Việt" },
  { code: "tr", name: "Türkçe" },
  { code: "tk", name: "Türkmen dili" },
  { code: "el", name: "Ελληνικά" },
  { code: "be", name: "Беларуская" },
  { code: "bg", name: "Български" },
  { code: "ky", name: "Кыргызча" },
  { code: "kk", name: "Қазақ тілі" },
  { code: "mk", name: "Македонски" },
  { code: "mn", name: "Монгол" },
  { code: "ru", name: "Русский" },
  { code: "sr", name: "Српски" },
  { code: "tt", name: "Татар" },
  { code: "tg", name: "Тоҷикӣ" },
  { code: "uk", name: "Українська" },
  { code: "ka", name: "Ქართული" },
  { code: "hy", name: "Հայերեն" },
  { code: "he", name: "עברית" },
  { code: "ug", name: "ئۇيغۇرچە" },
  { code: "ur", name: "اردو" },
  { code: "ar", name: "العربية" },
  { code: "ps", name: "پښتو" },
  { code: "sd", name: "سنڌي" },
  { code: "fa", name: "فارسی" },
  { code: "am", name: "አማርኛ" },
  { code: "ne", name: "नेपाली" },
  { code: "mr", name: "मराठी" },
  { code: "hi", name: "हिन्दी" },
  { code: "bn", name: "বাংলা" },
  { code: "pa", name: "ਪੰਜਾਬੀ" },
  { code: "gu", name: "ગુજરાતી" },
  { code: "or", name: "ଓଡ଼ିଆ" },
  { code: "ta", name: "தமிழ்" },
  { code: "te", name: "తెలుగు" },
  { code: "kn", name: "ಕನ್ನಡ" },
  { code: "ml", name: "മലയാളം" },
  { code: "si", name: "සිංහල" },
  { code: "th", name: "ไทย" },
  { code: "lo", name: "ລາວ" },
  { code: "my", name: "မြန်မာ" },
  { code: "km", name: "ខ្មែរ" },
  { code: "ko", name: "한국어" },
  { code: "ja", name: "日本語" },
  { code: "zh-CN", name: "简体中文" },
  { code: "zh-TW", name: "繁體中文" },
];

/** Device language code such as "en" or "sw" (Android reports e.g. "sw_KE"). */
export function deviceLanguage() {
  try {
    const raw =
      Platform.OS === 'android'
        ? NativeModules.I18nManager?.localeIdentifier
        : NativeModules.SettingsManager?.settings?.AppleLocale || NativeModules.SettingsManager?.settings?.AppleLanguages?.[0];
    const parts = String(raw || 'en').replace(/-/g, '_').split('_');
    const code = parts[0].toLowerCase();
    if (code === 'zh') {
      // zh_TW, zh_HK, zh_MO, zh_#Hant... -> Traditional; everything else -> Simplified
      return parts.some((p) => /^(TW|HK|MO|#?Hant)$/i.test(p)) ? 'zh-TW' : 'zh-CN';
    }
    // Old / alternative ISO codes Android still reports
    const ALIAS = { in: 'id', iw: 'he', ji: 'yi', tl: 'fil', nb: 'no', nn: 'no', jw: 'jv' };
    return ALIAS[code] || code;
  } catch {
    return 'en';
  }
}

export function resolveLanguage(pref) {
  const code = !pref || pref === 'system' ? deviceLanguage() : pref;
  return DICTS[code] ? code : 'en';
}

let current = resolveLanguage('system');

export const currentLanguage = () => current;
export const setLanguage = (pref) => {
  current = resolveLanguage(pref);
  return current;
};

function pluralCategory(lang, n) {
  try {
    return new Intl.PluralRules(lang).select(n);
  } catch {
    return n === 1 ? 'one' : 'other';
  }
}

function fill(str, vars) {
  if (!vars) return str;
  return str.replace(/\{(\w+)\}/g, (m, k) => (vars[k] === undefined || vars[k] === null ? m : String(vars[k])));
}

export function translate(lang, key, vars) {
  const dict = DICTS[lang] || en;
  let str;
  if (vars && vars.count !== undefined) {
    const cat = pluralCategory(lang, Number(vars.count));
    str = dict[`${key}_${cat}`] ?? dict[`${key}_other`] ?? en[`${key}_${cat === 'one' ? 'one' : 'other'}`];
  }
  if (str === undefined) str = dict[key] ?? en[key] ?? key;
  return fill(str, vars);
}

/** Use outside React components (helpers, native callbacks). Inside components prefer useT(). */
export const tr = (key, vars) => translate(current, key, vars);

const I18nContext = createContext({ t: tr, lang: 'en' });

export function I18nProvider({ language, children }) {
  const lang = setLanguage(language); // keeps tr() in sync during render
  const value = useMemo(() => ({ lang, t: (key, vars) => translate(lang, key, vars) }), [lang]);
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export const useI18n = () => useContext(I18nContext);
export const useT = () => useContext(I18nContext).t;
