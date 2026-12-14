/**
 * Filter for text that other users see (shared khatm titles and participant names).
 * Used both before sharing and when showing what others shared.
 */

// Matched as whole words.
const WORDS = new Set(
  [
    // en
    'shit', 'bitch', 'asshole', 'cunt', 'pussy', 'porn', 'porno', 'sex', 'nigger', 'nigga', 'faggot', 'whore', 'slut',
    'rape', 'penis', 'vagina', 'bastard',
    // tr (kept with Turkish letters so that "sık", "göz", "pic", "got" and the name "Amina" stay allowed)
    'amk', 'aq', 'amq', 'amcık', 'amcik', 'sik', 'sikik', 'piç', 'göt', 'ibne', 'kahpe', 'gavat', 'puşt', 'yavşak',
    'şerefsiz', 'serefsiz', 'oç',
    // de, fr, es, it
    'scheiße', 'scheisse', 'arschloch', 'hure', 'fotze', 'wichser', 'merde', 'putain', 'salope', 'connard', 'enculé',
    'pute', 'puta', 'puto', 'mierda', 'joder', 'coño', 'cabron', 'cabrón', 'pendejo', 'cazzo', 'stronzo', 'puttana',
    'vaffanculo',
    // id, ms
    'anjing', 'bangsat', 'kontol', 'memek', 'ngentot', 'pukimak',
    // ru
    'сука', 'хуй', 'пизда', 'блядь', 'блять',
    // ar, fa, ur
    'كس', 'زب', 'شرموطة', 'شرموط', 'قحبة', 'منيك', 'عرص', 'خول', 'کیر', 'کس', 'جنده',
  ]
);

// Matched at the start of a word, to catch suffixes.
const STEMS = [
  'fuck', 'motherfuck', 'orospu', 'orosbu', 'siktir', 'sikey', 'siker', 'sikim', 'amına', 'yarrak', 'yarak', 'pezeven',
  'хуе', 'пизд', 'бляд', 'ебал', 'ебат',
];

// Links and phone numbers have no place in a title or a name.
const SPAM = /(https?:\/\/|www\.|t\.me\/|wa\.me\/|\.(com|net|org)\b|\d[\d\s().-]{8,}\d)/i;

const SEPARATORS = /[\s.,;:!?'"()[\]{}<>_+*/\\|=~`^#%&،؛؟…“”‘’«»–—·•-]+/;

const LEET: Record<string, string> = { '0': 'o', '1': 'i', '3': 'e', '4': 'a', '5': 's', '@': 'a', $: 's' };

function words(text: string): string[] {
  const tokens = text
    .replace(/[013 45@$]/g, (c) => LEET[c] ?? c)
    .split(SEPARATORS)
    .filter(Boolean)
    .map((w) => w.replace(/(.)\1{2,}/g, '$1'));
  // "s.i.k" or "f u c k": join runs of single letters.
  const joined: string[] = [];
  let run = '';
  for (const token of [...tokens, '']) {
    if (token.length === 1) {
      run += token;
      continue;
    }
    if (run.length > 1) joined.push(run);
    run = '';
  }
  return [...tokens, ...joined];
}

export function isObjectionable(text: string | null | undefined): boolean {
  if (!text) return false;
  const value = text.normalize('NFKC');
  if (SPAM.test(value)) return true;
  // Lower-case both the Turkish and the default way: "I" differs between them.
  const variants = [value.toLowerCase(), value.replace(/I/g, 'ı').replace(/İ/g, 'i').toLowerCase()];
  return variants.some((v) => words(v).some((w) => WORDS.has(w) || STEMS.some((s) => w.startsWith(s))));
}
