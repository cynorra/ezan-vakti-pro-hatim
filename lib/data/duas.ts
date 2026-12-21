import { duaTranslations } from './dua-translations';
import { ARABIC_SCRIPT_LANGUAGES, baseLanguage, contentLanguage, contentPack } from './content-translations';

export interface Dua {
  id: string;
  title: string;
  arabic: string;
  turkish: string;
  transliteration: string;
  source: string;
  category: 'daily' | 'worship' | 'protection' | 'family' | 'other';
}

export const dailyDuas: Dua[] = [
  {
    id: "morning-1",
    title: "Sabah Duası",
    arabic: "اللَّهُمَّ بِكَ أَصْبَحْنَا وَبِكَ أَمْسَيْنَا وَبِكَ نَحْيَا وَبِكَ نَمُوتُ وَإِلَيْكَ النُّشُورُ",
    turkish: "Allah'ım! Senin sayende sabaha ulaştık, senin sayende akşama ulaştık. Senin sayende yaşıyoruz, senin sayende ölüyoruz. Dönüş ancak sanadır.",
    transliteration: "Allahumme bike asbahna ve bike emseyna ve bike nahya ve bike nemutu ve ileyken nusur",
    source: "Tirmizi",
    category: 'daily'
  },
  {
    id: "protection-1",
    title: "Korunma Duası",
    arabic: "بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ",
    turkish: "Allah'ın adıyla ki O'nun adıyla birlikte ne yerde ne de gökte hiçbir şey zarar veremez. O her şeyi işiten ve bilendir.",
    transliteration: "Bismillahillezi la yedurru me'asmihi sey'un fil ardi vela fis-semai ve huves-semi'ul alim",
    source: "Ebu Davud",
    category: 'protection'
  },
  {
    id: "forgiveness-1",
    title: "İstiğfar Duası",
    arabic: "أَسْتَغْفِرُ اللَّهَ الْعَظِيمَ الَّذِي لَا إِلَهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ وَأَتُوبُ إِلَيْهِ",
    turkish: "Kendisinden başka ilah olmayan, diri ve her şeyi ayakta tutan Yüce Allah'tan bağışlanmamı diler ve O'na tövbe ederim.",
    transliteration: "Estagfirullahel azimellezi la ilahe illa huvel hayyul kayyume ve etubu ileyh",
    source: "Tirmizi",
    category: 'worship'
  },
  {
    id: "gratitude-1",
    title: "Şükür Duası",
    arabic: "الْحَمْدُ لِلَّهِ الَّذِي أَطْعَمَنَا وَسَقَانَا وَكَفَانَا وَآوَانَا",
    turkish: "Bizi yediren, içiren, ihtiyaçlarımızı gideren ve bize barınma yeri veren Allah'a hamd olsun.",
    transliteration: "Elhamdulillahillezi at'amena ve sekana ve kefana ve avana",
    source: "Müslim",
    category: 'daily'
  },
  {
    id: "evening-1",
    title: "Akşam Duası",
    arabic: "اللَّهُمَّ إِنِّي أَسْأَلُكَ خَيْرَ هَذِهِ اللَّيْلَةِ وَخَيْرَ مَا فِيهَا وَأَعُوذُ بِكَ مِنْ شَرِّهَا وَشَرِّ مَا فِيهَا",
    turkish: "Allah'ım! Senden bu gecenin ve içindeki şeylerin hayrını isterim. Bu gecenin ve içindeki şeylerin şerrinden sana sığınırım.",
    transliteration: "Allahumme inni es'eluke hayra hazihil leyleti ve hayra ma fiha ve euzu bike min serriha ve serri ma fiha",
    source: "Ebu Davud",
    category: 'daily'
  },
  {
    id: "sleep-1",
    title: "Uyku Öncesi Duası",
    arabic: "بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا",
    turkish: "Allah'ım! Senin adınla ölür, senin adınla dirilirim.",
    transliteration: "Bismikallahume emutu ve ahya",
    source: "Buhari",
    category: 'daily'
  },
  {
    id: "wakeup-1",
    title: "Uyanınca Okunacak Dua",
    arabic: "الْحَمْدُ لِلَّهِ الَّذِي أَحْيَانَا بَعْدَ مَا أَمَاتَنَا وَإِلَيْهِ النُّشُورُ",
    turkish: "Bizi öldürdükten sonra dirilten Allah'a hamd olsun. Dönüş O'nadır.",
    transliteration: "Elhamdulillahillezi ahyana ba'de ma ematena ve ileyhinnusur",
    source: "Buhari",
    category: 'daily'
  },
  {
    id: "stress-1",
    title: "Sıkıntı Duası",
    arabic: "لَا إِلَهَ إِلَّا أَنْتَ سُبْحَانَكَ إِنِّي كُنْتُ مِنَ الظَّالِمِينَ",
    turkish: "Senden başka ilah yoktur. Seni tenzih ederim. Şüphe yok ki ben zalimlerden oldum.",
    transliteration: "La ilahe illa ente subhaneke inni kuntu minezzalimin",
    source: "Tirmizi",
    category: 'protection'
  },
  {
    id: "travel-1",
    title: "Yolculuk Duası",
    arabic: "سُبْحَانَ الَّذِي سَخَّرَ لَنَا هَذَا وَمَا كُنَّا لَهُ مُقْرِنِينَ وَإِنَّا إِلَى رَبِّنَا لَمُنْقَلِبُونَ",
    turkish: "Bunu bizim hizmetimize veren Allah'ı tenzih ederiz. Yoksa biz buna güç yetiremezdik. Şüphe yok ki biz Rabbimize döneceğiz.",
    transliteration: "Subhanellezi sehhara lena haza ve ma kunna lehu mukrinin ve inna ila rabbina lemunkalibun",
    source: "Tirmizi",
    category: 'family'
  },
  {
    id: "health-1",
    title: "Sağlık Duası",
    arabic: "اللَّهُمَّ عَافِنِي فِي بَدَنِي اللَّهُمَّ عَافِنِي فِي سَمْعِي اللَّهُمَّ عَافِنِي فِي بَصَرِي",
    turkish: "Allah'ım! Bedenime afiyet ver. Allah'ım! Kulağıma afiyet ver. Allah'ım! Gözüme afiyet ver.",
    transliteration: "Allahumme afini fi bedeni, Allahumme afini fi sem'i, Allahumme afini fi basari",
    source: "Ebu Davud",
    category: 'protection'
  },
  {
    id: "knowledge-1",
    title: "İlim Duası",
    arabic: "رَبِّ زِدْنِي عِلْمًا",
    turkish: "Rabbim! İlmimi artır.",
    transliteration: "Rabbi zidni ilma",
    source: "Taha Suresi, 114",
    category: 'worship'
  },
  {
    id: "guidance-1",
    title: "Hidayet Duası",
    arabic: "اللَّهُمَّ اهْدِنِي وَسَدِّدْنِي",
    turkish: "Allah'ım! Beni doğru yola ilet ve doğru yolda sabit kıl.",
    transliteration: "Allahummehdini ve seddidni",
    source: "Müslim",
    category: 'worship'
  },
  {
    id: "patience-1",
    title: "Sabır Duası",
    arabic: "رَبَّنَا أَفْرِغْ عَلَيْنَا صَبْرًا وَثَبِّتْ أَقْدَامَنَا",
    turkish: "Rabbimiz! Üzerimize sabır yağdır ve ayaklarımızı sabit kıl.",
    transliteration: "Rabbena efrigh aleyna sabran ve sebbit akdamena",
    source: "Bakara Suresi, 250",
    category: 'worship'
  },
  {
    id: "food-1",
    title: "Yemek Duası",
    arabic: "اللَّهُمَّ بَارِكْ لَنَا فِيمَا رَزَقْتَنَا وَقِنَا عَذَابَ النَّارِ بِسْمِ اللَّهِ",
    turkish: "Allah'ım! Bize verdiklerini bereketli kıl ve bizi cehennem azabından koru. Bismillah.",
    transliteration: "Allahumme barik lena fima razaktena ve kina azabennar, bismillah",
    source: "İbn Mace",
    category: 'family'
  },
  {
    id: "parents-1",
    title: "Anne Baba Duası",
    arabic: "رَبِّ ارْحَمْهُمَا كَمَا رَبَّيَانِي صَغِيرًا",
    turkish: "Rabbim! Beni küçükken terbiye ettikleri gibi onlara merhamet et.",
    transliteration: "Rabbirhamhuma kema rabbeyani sagira",
    source: "İsra Suresi, 24",
    category: 'family'
  },
  {
    id: "success-1",
    title: "Başarı Duası",
    arabic: "رَبِّ اشْرَحْ لِي صَدْرِي وَيَسِّرْ لِي أَمْرِي",
    turkish: "Rabbim! Göğsümü aç ve işimi kolaylaştır.",
    transliteration: "Rabbisrahli sadri ve yessirli emri",
    source: "Taha Suresi, 25-26",
    category: 'worship'
  },
  {
    id: "anger-1",
    title: "Öfke Duası",
    arabic: "أَعُوذُ بِاللَّهِ مِنَ الشَّيْطَانِ الرَّجِيمِ",
    turkish: "Kovulmuş şeytandan Allah'a sığınırım.",
    transliteration: "Euzubillahi minesseytanirracim",
    source: "Buhari",
    category: 'protection'
  },
  {
    id: "mosque-1",
    title: "Camiye Giriş Duası",
    arabic: "اللَّهُمَّ افْتَحْ لِي أَبْوَابَ رَحْمَتِكَ",
    turkish: "Allah'ım! Bana rahmet kapılarını aç.",
    transliteration: "Allahummeftah li ebvabe rahmetik",
    source: "Müslim",
    category: 'worship'
  },
  {
    id: "mosque-2",
    title: "Camiden Çıkış Duası",
    arabic: "اللَّهُمَّ إِنِّي أَسْأَلُكَ مِنْ فَضْلِكَ",
    turkish: "Allah'ım! Senden fazlından isterim.",
    transliteration: "Allahumme inni es'eluke min fadlik",
    source: "Müslim",
    category: 'worship'
  },
  {
    id: "rain-1",
    title: "Yağmur Duası",
    arabic: "اللَّهُمَّ صَيِّبًا نَافِعًا",
    turkish: "Allah'ım! Faydalı yağmur ver.",
    transliteration: "Allahumme sayyiben nafia",
    source: "Buhari",
    category: 'other'
  },
  {
    id: "fear-1",
    title: "Korku Duası",
    arabic: "حَسْبِيَ اللَّهُ لَا إِلَهَ إِلَّا هُوَ عَلَيْهِ تَوَكَّلْتُ وَهُوَ رَبُّ الْعَرْشِ الْعَظِيمِ",
    turkish: "Allah bana yeter. O'ndan başka ilah yoktur. O'na tevekkül ettim. O, büyük arşın Rabbidir.",
    transliteration: "Hasbiyallahu la ilahe illa hu aleyhi tevekeltu ve huve rabbul arsil azim",
    source: "Ebu Davud",
    category: 'protection'
  },
  {
    id: "exam-1",
    title: "Sınav Duası",
    arabic: "رَبِّ زِدْنِي عِلْمًا وَفَهْمًا وَأَلْحِقْنِي بِالصَّالِحِينَ",
    turkish: "Rabbim! Zihnimi aç, ilmimi ve fehmimi artır ve beni salih kulların arasına kat.",
    transliteration: "Rabbi zidni ilmen ve fehmen ve elhikni bissalihin",
    source: "Taha Suresi, 114 (Geliştirilmiş)",
    category: 'worship'
  },
  {
    id: "illness-1",
    title: "Şifa Duası",
    arabic: "أَذْهِبِ الْبَاسَ رَبَّ النَّاسِ اشْفِ وَأَنْتَ الشَّافِي لَا شِفَاءَ إِلَّا شِفَاؤُكَ شِفَاءً لَا يُغَادِرُ سَقَمًا",
    turkish: "Ey insanların Rabbi! Acıyı gider, şifa ver, şifa veren Sensin. Senin şifandan başka şifa yoktur. Öyle bir şifa ver ki hiçbir hastalık bırakmasın.",
    transliteration: "Ezhibil-be'se rabben-nasi isfi ve entes-safi la sifae illa sifauke sifaen la yugadiru sekama",
    source: "Buhari",
    category: 'protection'
  },
  {
    id: "debt-1",
    title: "Borçtan Kurtulma Duası",
    arabic: "اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْهَمِّ وَالْحَزَنِ وَالْعَجْزِ وَالْكَسَلِ وَالْبُخْلِ وَالْجُبْنِ وَضَلَعِ الدَّيْنِ وَغَلَبَةِ الرِّجَالِ",
    turkish: "Allah'ım! Gam ve kederden, acizlikten, tembellikten, korkaklıktan, cimrilikten, borç yükünden ve insanların kahrından sana sığınırım.",
    transliteration: "Allahumme inni euzu bike minel-hemmi vel-hazen vel-aczi vel-kesel vel-buhli vel-cubni ve daleid-deyni ve galebetir-rical",
    source: "Buhari",
    category: 'other'
  },
  {
    id: "repentance-1",
    title: "Seyyidül İstiğfar",
    arabic: "اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَهَ إِلَّا أَنْتَ خَلَقْتَنِي وَأَنَا عَبْدُكَ وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ",
    turkish: "Allah'ım! Sen benim Rabbimsin. Senden başka ilah yoktur. Beni Sen yarattın ve ben Senin kulunum. Gücüm yettiğince Sana verdiğim söz ve vaad üzereyim.",
    transliteration: "Allahumme ente rabbi la ilahe illa ente halakteni ve ene abduke ve ene ala ahdike ve va'dike mesteta'tu",
    source: "Buhari",
    category: 'worship'
  }
];

export const duaCategories = [
  { id: 'all', name: 'Tümü' },
  { id: 'daily', name: 'Günlük' },
  { id: 'worship', name: 'İbadet' },
  { id: 'protection', name: 'Korunma' },
  { id: 'family', name: 'Aile' },
  { id: 'other', name: 'Diğer' },
];

export function getDailyDua(date: Date = new Date()): Dua {
  const utcNow = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
  const utcStartOfYear = Date.UTC(date.getFullYear(), 0, 1);
  const dayOfYear = Math.floor((utcNow - utcStartOfYear) / 86400000);
  const index = Math.abs(dayOfYear) % dailyDuas.length;
  return dailyDuas[index];
}

/**
 * Returns the dua with title, meaning (kept in the `turkish` field for
 * compatibility), source and transliteration in the given UI language.
 * Turkish returns the original; languages without a translation get English.
 */
export function localizeDua(dua: Dua, language: string): Dua {
  const lang = contentLanguage(language);
  const translation = duaTranslations[dua.id];
  if (lang === 'tr' || !translation) return dua;
  const base = baseLanguage(language);
  const packed = contentPack(language)?.duas?.[dua.id];
  const text = packed ?? translation[lang] ?? translation['en'];
  return {
    ...dua,
    title: text?.title || dua.title,
    // Arabic readers already see the dua itself; a restatement would only repeat it.
    turkish: base === 'ar' ? '' : (text?.meaning || dua.turkish),
    source: text?.source || dua.source,
    transliteration: ARABIC_SCRIPT_LANGUAGES.has(base) ? '' : (translation.latin || dua.transliteration),
  };
}

export function getDuaById(id: string): Dua | undefined {
  return dailyDuas.find(dua => dua.id === id);
}
