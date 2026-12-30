// Re-schedules notifications about twice a day while the app is closed, so prayer alerts
// do not run out after the scheduled window. Imported by index.js: the task must be
// defined before Android starts the app headless.
import * as BackgroundTask from 'expo-background-task';
import * as TaskManager from 'expo-task-manager';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { languageReady } from './i18n';
import {
  DEFAULT_LOCATION,
  loadMethodSetting,
  loadSavedLocation,
  locationLabel,
  prayerTimesFor,
} from './location-settings';
import { updateWidget } from './widget';
import { configureNotificationChannel, hasNotificationPermission, scheduleAllPrayers } from './notifications';

const REFRESH_TASK = 'refresh-notifications';
const REFRESH_INTERVAL_MINUTES = 12 * 60;

TaskManager.defineTask(REFRESH_TASK, async () => {
  try {
    await languageReady;
    const location = (await loadSavedLocation()) ?? DEFAULT_LOCATION;
    const method = await loadMethodSetting();
    const getTimes = (date: Date) => prayerTimesFor(location, method, date);
    updateWidget(getTimes, locationLabel(location), location.timezone);
    // Same switch as the Settings screen: '0' means the user turned notifications off.
    if ((await AsyncStorage.getItem('notifications_enabled')) !== '0' && (await hasNotificationPermission())) {
      await configureNotificationChannel();
      await scheduleAllPrayers(getTimes, locationLabel(location), location.timezone);
    }
    return BackgroundTask.BackgroundTaskResult.Success;
  } catch (error) {
    console.warn('[background] notification refresh failed:', error);
    return BackgroundTask.BackgroundTaskResult.Failed;
  }
});

export function registerBackgroundRefresh() {
  BackgroundTask.registerTaskAsync(REFRESH_TASK, { minimumInterval: REFRESH_INTERVAL_MINUTES }).catch((error) =>
    console.warn('[background] could not register refresh task:', error)
  );
}
