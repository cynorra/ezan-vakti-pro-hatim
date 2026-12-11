/**
 * Simple and relatively accurate Hijri date calculation (Kuwaiti Algorithm)
 */
export interface HijriDate {
  day: number;
  month: number;
  monthName: string;
  year: number;
}

const hijriMonths = [
  'Muharrem', 'Safer', 'Rebiulevvel', 'Rebiulahir',
  'Cemaziyelevvel', 'Cemaziyelahir', 'Recep', 'Şaban',
  'Ramazan', 'Şevval', 'Zilkade', 'Zilhicce'
];

// Month starts of the Diyanet calendar around the dates in religious-days.ts, where the
// arithmetic calendar can be a day or two off. [gregorian first day, hijri month, hijri year]
const DIYANET_MONTH_STARTS: [string, number, number][] = [
  ['2026-02-19', 9, 1447],
  ['2026-03-20', 10, 1447],
  ['2026-12-10', 7, 1448],
  ['2027-01-09', 8, 1448],
  ['2027-02-08', 9, 1448],
  ['2027-03-09', 10, 1448],
];

const DAY_MS = 24 * 60 * 60 * 1000;

/** Standard tabular (arithmetic) Islamic calendar from a Julian day number. */
function tabularHijri(jdn: number) {
  let l = jdn - 1948440 + 10632;
  const n = Math.floor((l - 1) / 10631);
  l = l - 10631 * n + 354;
  const j =
    Math.floor((10985 - l) / 5316) * Math.floor((50 * l) / 17719) +
    Math.floor(l / 5670) * Math.floor((43 * l) / 15238);
  l = l - Math.floor((30 - j) / 15) * Math.floor((17719 * j) / 50) - Math.floor(j / 16) * Math.floor((15238 * j) / 43) + 29;
  const month = Math.floor((24 * l) / 709);
  return { day: l - Math.floor((709 * month) / 24), month, year: 30 * n + j - 30 };
}

export function getHijriDate(date: Date = new Date()): HijriDate {
  const dayNumber = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / DAY_MS;
  let result = tabularHijri(dayNumber + 2440588); // 2440588 = Julian day of 1970-01-01

  for (const [start, month, year] of DIYANET_MONTH_STARTS) {
    const [y, m, d] = start.split('-').map(Number);
    const offset = dayNumber - Date.UTC(y, m - 1, d) / DAY_MS;
    // Later rows win; a month has at most 30 days.
    if (offset >= 0 && offset < 30) result = { day: offset + 1, month, year };
  }

  return { ...result, monthName: hijriMonths[result.month - 1] };
}
