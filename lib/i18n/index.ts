import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { getLocales } from 'expo-localization';
import AsyncStorage from '@react-native-async-storage/async-storage';
import tr from './locales/tr.json';
import en from './locales/en.json';
import ar from './locales/ar.json';
import ru from './locales/ru.json';
import de from './locales/de.json';
import fr from './locales/fr.json';
import es from './locales/es.json';
import it from './locales/it.json';
import ko from './locales/ko.json';
import ja from './locales/ja.json';
import zh from './locales/zh.json';
import hi from './locales/hi.json';
import nl from './locales/nl.json';
import pt from './locales/pt.json';
import pl from './locales/pl.json';
import sv from './locales/sv.json';
import uk from './locales/uk.json';
import bn from './locales/bn.json';
import ur from './locales/ur.json';
import id from './locales/id.json';
import el from './locales/el.json';
import fa from './locales/fa.json';
import hu from './locales/hu.json';
import bg from './locales/bg.json';
import ro from './locales/ro.json';
import ms from './locales/ms.json';
import uz from './locales/uz.json';
import kk from './locales/kk.json';
import az from './locales/az.json';
import bs from './locales/bs.json';

const resources = {
  tr: { translation: tr },
  en: { translation: en },
  ar: { translation: ar },
  ru: { translation: ru },
  de: { translation: de },
  fr: { translation: fr },
  es: { translation: es },
  it: { translation: it },
  ko: { translation: ko },
  ja: { translation: ja },
  zh: { translation: zh },
  hi: { translation: hi },
  nl: { translation: nl },
  pt: { translation: pt },
  pl: { translation: pl },
  sv: { translation: sv },
  uk: { translation: uk },
  bn: { translation: bn },
  ur: { translation: ur },
  id: { translation: id },
  el: { translation: el },
  fa: { translation: fa },
  hu: { translation: hu },
  bg: { translation: bg },
  ro: { translation: ro },
  ms: { translation: ms },
  uz: { translation: uz },
  kk: { translation: kk },
  az: { translation: az },
  bs: { translation: bs },
};

const deviceLanguage = getLocales()[0]?.languageCode ?? '';

// Must be synchronous: screens read i18n.language on their very first render.
// Waiting for AsyncStorage before init() left it undefined and crashed HomeScreen.
i18n.use(initReactI18next).init({
  resources,
  lng: Object.keys(resources).includes(deviceLanguage) ? deviceLanguage : 'en',
  fallbackLng: 'en',
  initAsync: false,
  interpolation: {
    escapeValue: false,
  },
});

// The language picked in Settings is applied as soon as it is read; screens re-render.
export const languageReady: Promise<unknown> = AsyncStorage.getItem('appLanguage')
  .then((saved) => (saved && saved !== i18n.language ? i18n.changeLanguage(saved) : undefined))
  .catch(() => {});

export default i18n;
