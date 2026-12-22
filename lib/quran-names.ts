// Surah and juz names in the reader's script: Turkish spelling for tr/az, Arabic for
// Arabic-script languages, the international transliteration for everyone else.
import i18n from '@/lib/i18n';
import { getQuran, Surah } from '@/lib/quran';
import { Juz } from '@/lib/data/quran-juz';

type Script = 'tr' | 'ar' | 'intl';

export function nameScript(): Script {
  const lang = (i18n.language || 'en').slice(0, 2);
  if (lang === 'tr' || lang === 'az') return 'tr';
  if (lang === 'ar' || lang === 'fa' || lang === 'ur') return 'ar';
  return 'intl';
}

export function surahName(s: Surah): string {
  const script = nameScript();
  return script === 'tr' ? s.tr : script === 'ar' ? s.ar : s.en;
}

const JUZ_AR = ['الم', 'سيقول', 'تلك الرسل', 'لن تنالوا', 'والمحصنات', 'لا يحب الله', 'وإذا سمعوا', 'ولو أننا', 'قال الملأ', 'واعلموا', 'يعتذرون', 'وما من دابة', 'وما أبرئ', 'ربما', 'سبحان الذي', 'قال ألم', 'اقترب', 'قد أفلح', 'وقال الذين', 'أمن خلق', 'اتل ما أوحي', 'ومن يقنت', 'وما لي', 'فمن أظلم', 'إليه يرد', 'حم', 'قال فما خطبكم', 'قد سمع الله', 'تبارك الذي', 'عم'];

const JUZ_INTL = ['Alif Lam Mim', 'Sayaqul', 'Tilkar-Rusul', 'Lan-Tanalu', 'Wal-Muhsanat', 'La-Yuhibbullah', 'Wa-Idha-Samiu', 'Wa-Law-Annana', 'Qalal-Malau', "Wa'lamu", "Ya'tadhirun", 'Wa-Ma-Min-Dabbah', "Wa-Ma-Ubarri'u", 'Rubama', 'Subhanalladhi', 'Qala-Alam', 'Iqtaraba', 'Qad-Aflaha', 'Wa-Qalalladhina', 'Amman-Khalaqa', 'Utlu-Ma-Uhiya', 'Wa-Man-Yaqnut', 'Wa-Mali', 'Faman-Azlam', 'Ilayhi-Yuraddu', 'Ha-Mim', 'Qala-Fama-Khatbukum', 'Qad-Sami-Allah', 'Tabarakalladhi', 'Amma'];

/** Short label for the juz grid (the opening words of the juz). */
export function juzLabel(juz: Juz): string {
  const script = nameScript();
  if (script === 'tr') return juz.name.split(' ')[0];
  return script === 'ar' ? JUZ_AR[juz.number - 1] : JUZ_INTL[juz.number - 1];
}

const fold = (s: string) =>
  s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ı/g, 'i').replace(/[^a-z]/g, '');

let byTurkishName: Map<string, Surah> | null = null;

function findSurah(turkishName: string): Surah | undefined {
  if (!byTurkishName) byTurkishName = new Map(getQuran().surahs.map((s) => [fold(s.tr), s]));
  const key = fold(turkishName);
  // The juz table spells two names differently from the reader.
  return byTurkishName.get({ saf: 'saff', kiyamet: 'kiyame' }[key] ?? key);
}

/** Rewrites "Fatiha, Bakara (1-141)" from the juz table into the reader's script. */
export function localizeSurahList(list: string): string {
  if (nameScript() === 'tr') return list;
  return list
    .split(', ')
    .map((part) => {
      const [, name, range = ''] = part.match(/^(.*?)(\s*\(.*\))?$/) ?? [];
      const surah = findSurah(name);
      return surah ? surahName(surah) + range : part;
    })
    .join(nameScript() === 'ar' ? '، ' : ', ');
}
