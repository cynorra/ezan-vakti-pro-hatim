import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getDailyDua, localizeDua } from './data/duas';
import { getDailyHealingVerse, localizeVerse } from './data/quran-verses';
import { getCurrentStreak } from './streak';
import i18n from './i18n';
import { SCREENSHOT_MODE } from './screenshot';
import type { PrayerTimes } from './prayer-times';
import { localWeekStartKey } from './date-keys';
import { religiousDays, TURKEY_ONLY_DAYS, ReligiousDay } from './data/religious-days';
import { getHijriDate } from './hijri';

// SettingsModal, her namaz için ayrı aç/kapa tercihini bu anahtar altında saklıyor
// (fajr/sunrise/dhuhr/asr/maghrib/isha). Türkçe vakit adları burada dahili anahtar
// olarak kullanılıyor (kimlik/identifier üretimi ve ayar eşlemesi için) — bunlar
// görüntülenen metin DEĞİL, sadece kod içi sabitler; kullanıcıya gösterilen isim
// PRAYER_NAME_TO_I18N_KEY üzerinden ayrıca çevriliyor.
const PRAYER_SETTINGS_KEY = 'prayer_notifications';
const PRAYER_NAME_TO_SETTINGS_KEY: Record<string, string> = {
  'İmsak': 'fajr',
  'Güneş': 'sunrise',
  'Öğle': 'dhuhr',
  'İkindi': 'asr',
  'Akşam': 'maghrib',
  'Yatsı': 'isha',
};
const PRAYER_NAME_TO_I18N_KEY: Record<string, string> = {
  'İmsak': 'imsak',
  'Güneş': 'gunes',
  'Öğle': 'ogle',
  'İkindi': 'ikindi',
  'Akşam': 'aksam',
  'Yatsı': 'yatsi',
};

async function getEnabledPrayerNames(): Promise<Record<string, boolean> | null> {
  try {
    const raw = await AsyncStorage.getItem(PRAYER_SETTINGS_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

// Ezan ses dosyaları assets/sounds/ ve android/app/src/main/res/raw/ içerisine eklenmiştir.
export const SOUND_FILES_READY = true;
export const EZAN_SOUND_KEY = 'ezan_sound';
// Gentle by default: a calm notification, no full-screen pop-up. Adhan recordings stay opt-in.
export const SOFT_SOUND = 'Hafif Bildirim';
export const SILENT_SOUND = 'Sessiz';
export const DEFAULT_EZAN_SOUND = SOFT_SOUND;

// 'Ezan 1'-'4' are openly licensed (see ADHAN_CREDITS). The four older recordings have no
// documented licence, so the iOS app neither ships nor offers them.
const LICENSED_ADHANS = ['Ezan 1', 'Ezan 2', 'Ezan 3', 'Ezan 4'];
export const SOUND_OPTIONS =
  Platform.OS === 'ios'
    ? [SOFT_SOUND, SILENT_SOUND, ...LICENSED_ADHANS]
    : [SOFT_SOUND, SILENT_SOUND, ...LICENSED_ADHANS, 'İstanbul Ezanı', 'Mekke Ezanı', 'Medine Ezanı', 'Mısır Ezanı'];

// CC BY and CC BY-SA require the credit; the clips are shortened and volume-levelled.
export const ADHAN_CREDITS = [
  'Ezan 1: Atcovi (Aaqib Azeez), CC0',
  'Ezan 2: ejaz215, CC BY 3.0',
  'Ezan 3: daSupremo, CC BY-SA 4.0',
  'Ezan 4: daSupremo, CC BY-SA 4.0',
  '',
  'Wikimedia Commons. Shortened and volume-levelled; Ezan 3 and 4 remain CC BY-SA 4.0.',
  'creativecommons.org/licenses/by/3.0 · creativecommons.org/licenses/by-sa/4.0',
].join('\n');

export interface EzanChannelConfig {
  id: string;
  name: string;
  sound: string;
}

// Calm chime for the "X minutes before the prayer" reminder (synthesised, no licensing issue).
// The iOS build ships CAF copies (iOS cannot play mp3 notification sounds).
const soundFile = (name: string) => (Platform.OS === 'ios' ? `${name}.caf` : `${name}.mp3`);

export const REMINDER_CHANNEL = { id: 'prayer-reminder', name: 'Vakit Öncesi Hatırlatma', sound: soundFile('prayer_reminder') };

export const EZAN_CHANNELS: Record<string, EzanChannelConfig> = {
  [SOFT_SOUND]: { id: 'prayer-soft', name: 'Hafif Bildirim', sound: 'default' },
  [SILENT_SOUND]: { id: 'prayer-silent', name: 'Sessiz', sound: '' },
  'Ezan 1': { id: 'adhan-1', name: 'Ezan 1', sound: soundFile('adhan_1') },
  'Ezan 2': { id: 'adhan-2', name: 'Ezan 2', sound: soundFile('adhan_2') },
  'Ezan 3': { id: 'adhan-3', name: 'Ezan 3', sound: soundFile('adhan_3') },
  'Ezan 4': { id: 'adhan-4', name: 'Ezan 4', sound: soundFile('adhan_4') },
  'İstanbul Ezanı': { id: 'ezan-istanbul', name: 'İstanbul Ezanı', sound: 'ezan_istanbul.mp3' },
  'Mekke Ezanı': { id: 'ezan-mekke', name: 'Mekke Ezanı', sound: 'ezan_mekke.mp3' },
  'Medine Ezanı': { id: 'ezan-medine', name: 'Medine Ezanı', sound: 'ezan_medine.mp3' },
  'Mısır Ezanı': { id: 'ezan-misir', name: 'Mısır Ezanı', sound: 'ezan_misir.mp3' },
};

export async function getSelectedEzanSound(): Promise<string> {
  try {
    const selected = await AsyncStorage.getItem(EZAN_SOUND_KEY);
    return (selected && SOUND_OPTIONS.includes(selected)) ? selected : DEFAULT_EZAN_SOUND;
  } catch {
    return DEFAULT_EZAN_SOUND;
  }
}

export async function getPrayerNotificationSound(): Promise<string | true> {
  try {
    const selected = await getSelectedEzanSound();
    return EZAN_CHANNELS[selected]?.sound || true;
  } catch {
    return true;
  }
}

const PRAYER_PREFIX = 'prayer-';
const ENGAGEMENT_PREFIX = 'engagement-evening';

const EVENING_MESSAGE_KEYS = [
  'notifications.eveningMsg1',
  'notifications.eveningMsg2',
  'notifications.eveningMsg3',
  'notifications.eveningMsg4',
];

// Uygulama önplandayken de bildirim banner'ı ve sesi gösterilsin (varsayılan davranış sessizdir)
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export async function configureNotificationChannel() {
  if (Platform.OS !== 'android') return;

  // Standart bildirim kanalı (hatırlatıcılar, dualar, ayetler için)
  await Notifications.setNotificationChannelAsync('default', {
    name: 'Ezan Vakti + Hatim (Genel)',
    importance: Notifications.AndroidImportance.HIGH,
    vibrationPattern: [0, 200, 100, 200],
    lightColor: '#D4AF37',
    sound: 'default',
  });

  try {
    await Notifications.setNotificationChannelAsync(REMINDER_CHANNEL.id, {
      name: REMINDER_CHANNEL.name,
      importance: Notifications.AndroidImportance.DEFAULT,
      vibrationPattern: [0, 120],
      lightColor: '#0d7a3e',
      sound: REMINDER_CHANNEL.sound,
      lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
    });
  } catch (err) {
    console.warn('[notifications] failed to create reminder channel:', err);
  }

  // Ezan seslerine özel yüksek öncelikli bildirim kanalları
  for (const config of Object.values(EZAN_CHANNELS)) {
    try {
      if (config.id === 'prayer-soft' || config.id === 'prayer-silent') {
        const silent = config.id === 'prayer-silent';
        await Notifications.setNotificationChannelAsync(config.id, {
          name: `Namaz Vakti (${config.name})`,
          // DEFAULT = sound but no heads-up pop-up; LOW = completely quiet
          importance: silent ? Notifications.AndroidImportance.LOW : Notifications.AndroidImportance.DEFAULT,
          vibrationPattern: silent ? undefined : [0, 120],
          lightColor: '#0d7a3e',
          sound: silent ? null : 'default',
          bypassDnd: false,
          lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
        });
        continue;
      }
      await Notifications.setNotificationChannelAsync(config.id, {
        name: `Ezan Vakti (${config.name})`,
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 500, 250, 500],
        lightColor: '#0d7a3e',
        sound: config.sound,
        bypassDnd: false,
        lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
      });
    } catch (err) {
      console.warn(`[notifications] failed to create channel ${config.id}:`, err);
    }
  }
}

/** Kullanıcının Ayarlar modalından ezan sesini anında test etmesi için bildirim çalar */
export async function playTestEzanSound(soundName?: string) {
  if (Platform.OS === 'web') return;
  const soundKey = soundName && SOUND_OPTIONS.includes(soundName) ? soundName : await getSelectedEzanSound();
  const channelConfig = EZAN_CHANNELS[soundKey] || EZAN_CHANNELS[DEFAULT_EZAN_SOUND];

  await safeSchedule({
    identifier: `test-ezan-${Date.now()}`,
    content: {
      title: `🕌 ${i18n.t('notifications.testTitle')}`,
      body: i18n.t('notifications.testBody'),
      channelId: channelConfig.id,
      sound: channelConfig.sound,
      data: { screen: 'home' },
    } as any,
    trigger: null,
  });
}

export async function requestNotificationPermissions() {
  if (SCREENSHOT_MODE) return false;
  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;
  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }
  return finalStatus === 'granted';
}

// İzin istemeden sadece mevcut durumu okur; uygulama açılışında anahtarın
// gerçek durumu yansıtması için kullanılır (daha önce reset oluyordu).
export async function hasNotificationPermission() {
  if (Platform.OS === 'web') return false;
  const { status } = await Notifications.getPermissionsAsync();
  return status === 'granted';
}

// Settings stores labels like "Kapalı", "5 dk önce", "10 dk önce", "15 dk önce", "30 dk önce".
async function getReminderMinutes(): Promise<number> {
  try {
    const raw = await AsyncStorage.getItem('reminder_time');
    if (!raw) return 15;
    const minutes = parseInt(raw.match(/\d+/)?.[0] ?? '', 10);
    return Number.isFinite(minutes) ? minutes : 0; // "Kapalı" (off) has no number
  } catch {
    return 15;
  }
}

/** Sanitizes notification content so Android's native bundle serializer won't throw NotSerializableException */
function buildNotificationInput(request: Notifications.NotificationRequestInput): Notifications.NotificationRequestInput {
  const content = { ...request.content };
  let trigger = request.trigger;

  if (Platform.OS === 'android') {
    // Android controls sound via Notification Channels; boolean `sound: true` or custom sounds inside content
    // crash with NotSerializableException: org.json.JSONObject on various Android versions.
    delete (content as any).sound;
    // expo-notifications reads the channel from the trigger only; a channel left in
    // `content` is ignored and the alert lands on the silent-ish fallback channel.
    const channelId: string = (content as any).channelId ?? 'default';
    delete (content as any).channelId;
    trigger = { ...(trigger as object | null), channelId } as Notifications.NotificationTriggerInput;
  }

  if (Platform.OS === 'ios') {
    // No channels on iOS: the sound travels with each notification, and mp3 is not supported
    // (CI converts the recordings to .caf).
    const sound = (content as any).sound;
    if ((content as any).channelId === EZAN_CHANNELS[SILENT_SOUND].id) {
      content.sound = false;
    } else if (typeof sound === 'string') {
      content.sound = sound.replace('.mp3', '.caf');
    }
  }

  // Ensure data payload is purely flat string key-values to prevent JSON serialization crash
  if (content.data && typeof content.data === 'object') {
    const safeData: Record<string, string> = {};
    for (const [k, v] of Object.entries(content.data)) {
      if (v != null) {
        safeData[k] = typeof v === 'string' ? v : String(v);
      }
    }
    content.data = safeData;
  }

  return {
    ...request,
    content,
    trigger,
  };
}

/** Schedules one notification; a failure is logged instead of aborting the others. */
async function safeSchedule(request: Notifications.NotificationRequestInput) {
  try {
    await Notifications.scheduleNotificationAsync(buildNotificationInput(request));
  } catch (error) {
    console.warn(`[notifications] could not schedule ${request.identifier}:`, error);
  }
}

/**
 * "HH:MM" on `day` at the prayer location, as an absolute Date. `timezone` is the
 * location's UTC offset in hours (Turkish cities are fixed at +3); undefined means
 * the device timezone.
 */
function prayerDate(day: Date, time: string, timezone?: number): Date | null {
  if (!/^\d{2}:\d{2}$/.test(time)) return null; // "--:--" at extreme latitudes
  const [hours, minutes] = time.split(':').map(Number);
  if (timezone === undefined) {
    return new Date(day.getFullYear(), day.getMonth(), day.getDate(), hours, minutes, 0, 0);
  }
  return new Date(Date.UTC(day.getFullYear(), day.getMonth(), day.getDate(), hours, minutes) - timezone * 3600_000);
}

async function schedulePrayerNotification(
  prayerName: string,
  at: Date,
  city: string,
  reminderMins: number,
  sound: string | true,
  selectedEzanName?: string,
  next?: { name: string; time: string }
): Promise<Notifications.NotificationRequestInput[]> {
  const planned: Notifications.NotificationRequestInput[] = [];
  const i18nKey = PRAYER_NAME_TO_I18N_KEY[prayerName];
  const displayName = i18nKey ? i18n.t(`prayerTimes.${i18nKey}`) : prayerName;
  const dayKey = `${at.getFullYear()}-${at.getMonth() + 1}-${at.getDate()}`;
  const now = Date.now();

  const isEzanPrayer = ['İmsak', 'Öğle', 'İkindi', 'Akşam', 'Yatsı'].includes(prayerName);
  const activeEzan = selectedEzanName || (await getSelectedEzanSound());
  const selectedConfig = EZAN_CHANNELS[activeEzan] ?? EZAN_CHANNELS[SOFT_SOUND];
  const isGentleMode = selectedConfig.id === 'prayer-soft' || selectedConfig.id === 'prayer-silent';
  // Adhan recordings only for the five prayers; sunrise and every gentle mode use the calm channel.
  const ezanConfig = isEzanPrayer || isGentleMode ? selectedConfig : EZAN_CHANNELS[SOFT_SOUND];
  const reminderConfig = selectedConfig.id === 'prayer-silent' ? selectedConfig : REMINDER_CHANNEL;

  if (at.getTime() > now) {
    planned.push({
      identifier: `${PRAYER_PREFIX}${dayKey}-${prayerName}`,
      content: {
        title: i18n.t('notifications.prayerTitle', { prayer: displayName }),
        body: next
          ? i18n.t('notifications.prayerBodyNext', {
              prayer: displayName,
              city,
              next: PRAYER_NAME_TO_I18N_KEY[next.name] ? i18n.t(`prayerTimes.${PRAYER_NAME_TO_I18N_KEY[next.name]}`) : next.name,
              time: next.time,
              defaultValue: '{{city}} • Next: {{next}} {{time}}',
            })
          : i18n.t('notifications.prayerBody', { prayer: displayName, city }),
        sound: ezanConfig.sound || 'default',
        channelId: ezanConfig.id,
        data: { screen: 'home', prayerName, city },
      } as any,
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: at },
    });
  }

  const reminderAt = new Date(at.getTime() - reminderMins * 60_000);
  if (reminderMins > 0 && reminderAt.getTime() > now) {
    planned.push({
      identifier: `${PRAYER_PREFIX}pre-${dayKey}-${prayerName}`,
      content: {
        title: i18n.t('notifications.prayerPreReminderTitle', { prayer: displayName, minutes: reminderMins }),
        body: i18n.t('notifications.prayerPreReminderBody', { prayer: displayName, city, minutes: reminderMins }),
        sound: reminderConfig.sound || 'default',
        channelId: reminderConfig.id,
        data: { screen: 'home', prayerName, city },
      } as any,
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: reminderAt },
    });
  }
  return planned;
}

// Scheduling and cancelling run one at a time. Overlapping runs (saved location, then the
// GPS fix, then a settings change) used to cancel each other's alerts or leave old times behind.
let queue: Promise<unknown> = Promise.resolve();
function enqueue<T>(job: () => Promise<T>): Promise<T> {
  const run = queue.then(job);
  queue = run.catch(() => {});
  return run;
}

export function cancelAllNotifications() {
  return enqueue(async () => {
    if (Platform.OS === 'web') return;
    await Notifications.cancelAllScheduledNotificationsAsync();
  });
}

// Dua, verse and evening reminders repeat weekly with a different text per weekday, so
// they keep arriving even if the app is never opened again. Every app open (and the
// background refresh) replaces them with the next seven days' content.
async function cancelByPrefix(prefix: string) {
  const scheduled = await Notifications.getAllScheduledNotificationsAsync();
  await Promise.all(
    scheduled
      .filter((n) => n.identifier.startsWith(prefix))
      .map((n) => Notifications.cancelScheduledNotificationAsync(n.identifier))
  );
}

const WEEKLY_DAYS = Platform.OS === 'ios' ? 3 : 7;

async function scheduleWeekly(
  prefix: string,
  hour: number,
  minute: number,
  contentFor: (date: Date, isNext: boolean) => Notifications.NotificationContentInput
) {
  if (Platform.OS === 'web') return;
  await cancelByPrefix(prefix);

  const now = new Date();
  let scheduled = 0;
  // Eight days, because today's time may already have passed.
  for (let i = 0; i < 8 && scheduled < WEEKLY_DAYS; i++) {
    const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i, hour, minute);
    if (date.getTime() <= now.getTime()) continue;
    const weekday = date.getDay() + 1; // 1 = Sunday
    await safeSchedule({
      identifier: `${prefix}-w${weekday}`,
      content: contentFor(date, scheduled === 0),
      trigger: { type: Notifications.SchedulableTriggerInputTypes.WEEKLY, weekday, hour, minute },
    });
    scheduled++;
  }
}

const DAILY_DUA_HOUR = 9;

export async function scheduleDailyDuaReminders() {
  await scheduleWeekly('daily-dua', DAILY_DUA_HOUR, 0, (date) => {
    const dua = localizeDua(getDailyDua(date), i18n.language);
    return {
      title: i18n.t('notifications.dailyDuaTitle'),
      body: i18n.t('notifications.dailyDuaBody', { title: dua.title }),
      data: { screen: 'dua', duaId: dua.id },
    };
  });
}

export async function scheduleDailyVerseReminders() {
  await scheduleWeekly('daily-verse', 16, 30, (date) => {
    const verse = getDailyHealingVerse(date);
    const { text, surah } = localizeVerse(verse, i18n.language);
    return {
      title: i18n.t('notifications.verseTitle'),
      body: `"${text}" — ${surah}, ${verse.verseNumber} ✨`,
      data: { screen: 'home', verseId: verse.id },
    };
  });
}

function getWeekStartISO(date = new Date()) {
  return localWeekStartKey(date);
}

// Sabit dönen mesajlar yerine gerçek ilerlemeye bakar: bu hafta hiç cüz işlenmemişse,
// kaza borç varsa ya da seri devam ediyorsa buna uygun, daha etkili bir metin üretir.
// Not: yerel bildirimler zamanlamada sabitlendiği için bu, uygulama her açıldığında
// (scheduleAllPrayers her prayerTimes değişiminde tekrar çağrılıyor) yeniden hesaplanır.
async function getPersonalizedEveningMessage(): Promise<string> {
  try {
    const weekStart = getWeekStartISO();
    const hatimRaw = await AsyncStorage.getItem(`hatim_progress_${weekStart}`);
    const hatimProgress = hatimRaw ? JSON.parse(hatimRaw) : {};
    const hatimCount = Object.values(hatimProgress).filter(Boolean).length;

    const kazaRaw = await AsyncStorage.getItem('kaza_data');
    const kazaData = kazaRaw ? JSON.parse(kazaRaw) : null;
    const kazaTotal: number = kazaData
      ? Object.values(kazaData).reduce((sum: number, v) => sum + (Number(v) || 0), 0)
      : 0;

    const streak = await getCurrentStreak();

    if (hatimCount === 0) {
      return i18n.t('notifications.noJuzThisWeek');
    }
    if (kazaTotal > 0) {
      return i18n.t('notifications.kazaDebtReminder', { count: kazaTotal });
    }
    if (streak >= 3) {
      return i18n.t('notifications.streakReminder', { streak });
    }
  } catch (error) {
    console.log('Personalized reminder error:', error);
  }

  const dayOfYear = Math.floor(
    (Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / (1000 * 60 * 60 * 24)
  );
  return i18n.t(EVENING_MESSAGE_KEYS[dayOfYear % EVENING_MESSAGE_KEYS.length]);
}

export async function scheduleEveningEngagementReminder() {
  const personal = await getPersonalizedEveningMessage();

  await scheduleWeekly(ENGAGEMENT_PREFIX, 20, 30, (date, isNext) => ({
    title: i18n.t('notifications.eveningTitle'),
    // Only the next one is based on today's progress; later ones rotate.
    body: isNext ? personal : i18n.t(EVENING_MESSAGE_KEYS[date.getDay() % EVENING_MESSAGE_KEYS.length]),
  }));
}

const FRIDAY_REMINDER_ID = 'friday-morning-reminder';

export async function scheduleFridayReminder() {
  if (Platform.OS === 'web') return;

  await Notifications.cancelScheduledNotificationAsync(FRIDAY_REMINDER_ID).catch(() => {});

  await safeSchedule({
    identifier: FRIDAY_REMINDER_ID,
    content: {
      title: i18n.t('notifications.fridayTitle'),
      body: i18n.t('notifications.fridayBody'),
      sound: true,
      data: { screen: 'dua' },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
      weekday: 6, // Cuma (1 = Pazar, 6 = Cuma)
      hour: 10,
      minute: 0,
    },
  });
}

const RELIGIOUS_PREFIX = 'religious-';

// Local time of day for each kind of notice. A kandil is the evening of its listed date.
function religiousHour(day: ReligiousDay): number {
  if (day.type === 'kandil') return 17;
  return day.type === 'eid' ? 8 : 10;
}

/** All upcoming kandils, Ramadan and eids, scheduled months ahead. */
export async function scheduleReligiousDayReminders() {
  if (Platform.OS === 'web') return;
  await cancelByPrefix(RELIGIOUS_PREFIX);

  const turkish = i18n.language.startsWith('tr');
  const now = Date.now();
  let left = Platform.OS === 'ios' ? 3 : Infinity;
  for (const day of religiousDays) {
    if (left <= 0) break;
    if (!turkish && TURKEY_ONLY_DAYS.has(day.key)) continue;
    if (day.type === 'eid' && day.day !== 1) continue;
    const [year, month, dayOfMonth] = day.date.split('-').map(Number);
    const at = new Date(year, month - 1, dayOfMonth, religiousHour(day), 0);
    if (at.getTime() <= now) continue;
    left--;

    const bodyKey = day.type === 'kandil' ? 'religiousKandil' : day.type === 'eid' ? 'religiousEid' : 'religiousOther';
    await safeSchedule({
      identifier: `${RELIGIOUS_PREFIX}${day.date}-${day.key}`,
      content: {
        title: `🌙 ${i18n.t(`religiousDays.names.${day.key}`, { day: day.day })}`,
        body: i18n.t(`notifications.${bodyKey}`),
        data: { screen: 'home' },
      },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: at },
    });
  }
}

export const TAHAJJUD_REMINDER_KEY = 'tahajjud_reminder';

/** Opt-in: when the last third of each night (Maghrib to Fajr) begins. */
function tahajjudAlerts(
  getTimes: (date: Date) => PrayerTimes,
  days: number,
  timezone?: number
): Notifications.NotificationRequestInput[] {
  const today = new Date();
  const alerts: Notifications.NotificationRequestInput[] = [];
  for (let offset = 0; offset < days; offset++) {
    const day = new Date(today.getFullYear(), today.getMonth(), today.getDate() + offset);
    const eve = new Date(day.getFullYear(), day.getMonth(), day.getDate() - 1);
    const maghrib = prayerDate(eve, getTimes(eve).maghrib, timezone);
    const fajr = prayerDate(day, getTimes(day).fajr, timezone);
    if (!maghrib || !fajr) continue;
    const at = new Date(fajr.getTime() - (fajr.getTime() - maghrib.getTime()) / 3);
    if (at.getTime() <= today.getTime()) continue;
    alerts.push({
      identifier: `${PRAYER_PREFIX}tahajjud-${day.getFullYear()}-${day.getMonth() + 1}-${day.getDate()}`,
      content: {
        title: i18n.t('more.tahajjudTitle'),
        body: i18n.t('more.tahajjudBody'),
        sound: REMINDER_CHANNEL.sound,
        channelId: REMINDER_CHANNEL.id,
        data: { screen: 'home' },
      } as any,
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: at },
    });
  }
  return alerts;
}

export const FASTING_REMINDER_KEY = 'fasting_reminder';
const FASTING_PREFIX = 'fasting-';

/** Opt-in: Sunday and Wednesday evening, before the Monday and Thursday fasts. */
export async function scheduleFastingReminders() {
  if (Platform.OS === 'web') return;
  await cancelByPrefix(FASTING_PREFIX);
  if ((await AsyncStorage.getItem(FASTING_REMINDER_KEY)) !== '1') return;
  if (getHijriDate().month === 9) return; // Ramadan is already fasted

  for (const weekday of [1, 4]) {
    await safeSchedule({
      identifier: `${FASTING_PREFIX}w${weekday}`,
      content: {
        title: i18n.t('notifications.fastingTitle'),
        body: i18n.t('notifications.fastingBody'),
        data: { screen: 'home' },
      },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.WEEKLY, weekday, hour: 20, minute: 0 },
    });
  }
}

// Prayer times shift every day, so one repeating "daily at HH:MM" notification drifts
// (by ~30 min over a month). Each of the next days gets its own dated notification;
// opening the app (or the
// background refresh) reschedules the window. iOS allows only 64 pending notifications:
// 5 days x 6 alerts (30) + 3 days x 6 pre-reminders (18) + 3x3 weekly texts (9)
// + 3 religious days + 2 fasting + 1 Friday + 1 "open the app" = 64.
// Android keeps up to ~500 alarms per app: 21 days x 6 prayers x (alert + pre-reminder) = 252.
const PRAYER_DAYS_AHEAD = Platform.OS === 'ios' ? 5 : 21;
const PRE_REMINDER_DAYS = Platform.OS === 'ios' ? 3 : PRAYER_DAYS_AHEAD;

export function scheduleAllPrayers(
  getTimes: (date: Date) => PrayerTimes,
  city: string,
  timezone?: number
) {
  return enqueue(() => applySchedule(getTimes, city, timezone));
}

async function applySchedule(
  getTimes: (date: Date) => PrayerTimes,
  city: string,
  timezone?: number
) {
  if (Platform.OS === 'web') return;

  // Reminders only older versions scheduled.
  await Notifications.cancelScheduledNotificationAsync('midday-inspiration-reminder').catch(() => {});

  const enabledPrayers = await getEnabledPrayerNames();
  const reminderMins = await getReminderMinutes();
  const selectedEzan = await getSelectedEzanSound();
  const sound = await getPrayerNotificationSound();
  const today = new Date();
  const planned: Notifications.NotificationRequestInput[] = [];
  const tahajjud = (await AsyncStorage.getItem(TAHAJJUD_REMINDER_KEY)) === '1';
  // iOS has no room to spare: the night reminder takes the place of one day of pre-reminders.
  const preReminderDays = Platform.OS === 'ios' && tahajjud ? PRE_REMINDER_DAYS - 1 : PRE_REMINDER_DAYS;
  if (tahajjud) planned.push(...tahajjudAlerts(getTimes, preReminderDays, timezone));

  for (let offset = 0; offset < PRAYER_DAYS_AHEAD; offset++) {
    const day = new Date(today.getFullYear(), today.getMonth(), today.getDate() + offset);
    const times = getTimes(day);
    const prayers = [
      { name: 'İmsak', time: times.fajr },
      { name: 'Güneş', time: times.sunrise },
      { name: 'Öğle', time: times.dhuhr },
      { name: 'İkindi', time: times.asr },
      { name: 'Akşam', time: times.maghrib },
      { name: 'Yatsı', time: times.isha },
    ];
    for (let idx = 0; idx < prayers.length; idx++) {
      const prayer = prayers[idx];
      // "Next prayer" shown in the notification body; after Yatsı it is tomorrow's İmsak.
      const following = prayers[idx + 1] ?? { name: 'İmsak', time: getTimes(new Date(day.getFullYear(), day.getMonth(), day.getDate() + 1)).fajr };
      const next = /^\d{2}:\d{2}$/.test(following.time) ? following : undefined;
      const settingsKey = PRAYER_NAME_TO_SETTINGS_KEY[prayer.name];
      const isEnabled = !enabledPrayers || enabledPrayers[settingsKey] !== false;
      const at = prayerDate(day, prayer.time, timezone);
      const preMins = offset < preReminderDays ? reminderMins : 0;
      if (isEnabled && at) planned.push(...(await schedulePrayerNotification(prayer.name, at, city, preMins, sound, selectedEzan, next)));
    }
  }

  // iOS cannot plan further ahead, so ask the user to come back before the alerts run out.
  const anyPrayerEnabled = !enabledPrayers || Object.values(enabledPrayers).some(Boolean);
  if (Platform.OS === 'ios' && anyPrayerEnabled) {
    planned.push({
      identifier: `${PRAYER_PREFIX}refresh`,
      content: {
        title: i18n.t('notifications.refreshTitle'),
        body: i18n.t('notifications.refreshBody'),
        data: { screen: 'home' },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: new Date(today.getFullYear(), today.getMonth(), today.getDate() + PRAYER_DAYS_AHEAD - 1, 12, 0),
      },
    });
  }

  // Only remove alerts that are no longer wanted; the rest are replaced in place (same
  // identifier), so closing the app half-way never leaves the phone without alerts.
  const keep = new Set(planned.map((request) => request.identifier));
  const scheduled = await Notifications.getAllScheduledNotificationsAsync();
  await Promise.all(
    scheduled
      .filter((n) => n.identifier.startsWith(PRAYER_PREFIX) && !keep.has(n.identifier))
      .map((n) => Notifications.cancelScheduledNotificationAsync(n.identifier))
  );
  for (const request of planned) await safeSchedule(request);

  for (const schedule of [
    scheduleDailyDuaReminders,
    scheduleDailyVerseReminders,
    scheduleEveningEngagementReminder,
    scheduleFridayReminder,
    scheduleReligiousDayReminders,
    scheduleFastingReminders,
  ]) {
    try {
      await schedule();
    } catch (error) {
      console.warn('[notifications] reminder scheduling failed:', error);
    }
  }
}

