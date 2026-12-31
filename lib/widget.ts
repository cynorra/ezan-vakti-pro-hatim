import { NativeModules, Platform } from 'react-native';
import i18n from './i18n';
import type { PrayerTimes } from './prayer-times';

const { WidgetModule } = NativeModules;

const KEYS = [
  ['fajr', 'imsak'],
  ['sunrise', 'gunes'],
  ['dhuhr', 'ogle'],
  ['asr', 'ikindi'],
  ['maghrib', 'aksam'],
  ['isha', 'yatsi'],
] as const;

// Enough for the widget to stay right for a month without the app being opened.
const DAYS = 31;

/**
 * Hands the widget a month of prayer times, so it can move on to the next prayer by itself.
 * `timezone` is the location's UTC offset in hours; undefined means the device timezone.
 */
export function updateWidget(getTimes: (date: Date) => PrayerTimes, city: string, timezone?: number) {
  if (Platform.OS !== 'android' || !WidgetModule?.setSchedule) return;
  const today = new Date();
  const days = [];
  // Starts yesterday: the location's day may still be behind the device's.
  for (let offset = -1; offset < DAYS; offset++) {
    const date = new Date(today.getFullYear(), today.getMonth(), today.getDate() + offset);
    const times = getTimes(date);
    days.push(
      KEYS.flatMap(([key]) => {
        const match = /^(\d{2}):(\d{2})$/.exec(times[key]);
        if (!match) return [];
        const [hours, minutes] = [Number(match[1]), Number(match[2])];
        const at =
          timezone === undefined
            ? new Date(date.getFullYear(), date.getMonth(), date.getDate(), hours, minutes).getTime()
            : Date.UTC(date.getFullYear(), date.getMonth(), date.getDate(), hours, minutes) - timezone * 3600_000;
        return [{ i: KEYS.findIndex((k) => k[0] === key), time: times[key], at }];
      })
    );
  }
  const names = KEYS.map(([, name]) => i18n.t(`prayerTimes.${name}`));
  WidgetModule.setSchedule(JSON.stringify({ city, names, days, label: i18n.t('more.countdown') }));
}

/** Android only: the permanent notification counting down to the next prayer. */
export async function getCountdown(): Promise<boolean> {
  if (Platform.OS !== 'android' || !WidgetModule?.getCountdown) return false;
  return WidgetModule.getCountdown();
}

export function setCountdown(enabled: boolean) {
  if (Platform.OS === 'android') WidgetModule?.setCountdown?.(enabled);
}

export interface AlarmStatus {
  /** Android lets the alerts fire on the minute. */
  exact: boolean;
  /** Battery optimisation will not hold the app back. */
  unrestricted: boolean;
}

export async function getAlarmStatus(): Promise<AlarmStatus> {
  if (Platform.OS !== 'android' || !WidgetModule?.getAlarmStatus) return { exact: true, unrestricted: true };
  try {
    return await WidgetModule.getAlarmStatus();
  } catch {
    return { exact: true, unrestricted: true };
  }
}
