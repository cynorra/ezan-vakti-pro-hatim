import AsyncStorage from '@react-native-async-storage/async-storage';
import * as StoreReview from 'expo-store-review';
import { AppState, Linking, Platform } from 'react-native';
import { logEvent } from '@/lib/analytics';
import { APP_STORE_ID } from '@/lib/share';

const STORAGE_KEY = 'app_review_prompt_state_v1';
const PACKAGE_ID = 'com.cynnora.ezanvakti';
const PLAY_STORE_WEB_URL = `https://play.google.com/store/apps/details?id=${PACKAGE_ID}`;
const MIN_LAUNCHES = 2;
const MIN_LAUNCHES_FOR_CARD = 3;
const COOLDOWN_MS = 14 * 24 * 60 * 60 * 1000; // 14 days
const POPUP_COOLDOWN_MS = 3 * 24 * 60 * 60 * 1000; // 3 days
const ACTIVITY_DELAY_MS = 1200;

let sessionPrompted = false;
let requestInFlight = false;
let pendingActivityTimer: ReturnType<typeof setTimeout> | null = null;

interface ReviewState {
  launchCount: number;
  // Set by the old custom prompt (up to v1.0.17); still respected so those users are not asked again.
  hasRated: boolean;
  neverAsk: boolean;
  promptCount: number;
  lastPromptAt: number;
  cardDismissedAt: number;
  popupShownAt: number;
}

const DEFAULT_STATE: ReviewState = {
  launchCount: 0,
  hasRated: false,
  neverAsk: false,
  promptCount: 0,
  lastPromptAt: 0,
  cardDismissedAt: 0,
  popupShownAt: 0,
};

async function loadState(): Promise<ReviewState> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_STATE };
    const parsed = JSON.parse(raw);
    return { ...DEFAULT_STATE, ...parsed };
  } catch {
    return { ...DEFAULT_STATE };
  }
}

async function saveState(state: ReviewState): Promise<void> {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage errors silently
  }
}

function isStateEligible(state: ReviewState): boolean {
  if (state.hasRated || state.neverAsk) return false;
  if (state.lastPromptAt > 0 && Date.now() - state.lastPromptAt < COOLDOWN_MS) {
    return false;
  }
  return true;
}

/** Counts the launch and says whether the "rate us" pop-up is due. */
export async function recordLaunchAndShouldPrompt(): Promise<boolean> {
  const state = await loadState();
  state.launchCount += 1;
  await saveState(state);

  if (sessionPrompted || requestInFlight) return false;
  if (state.launchCount < MIN_LAUNCHES || state.hasRated || state.neverAsk) return false;
  return Date.now() - state.popupShownAt >= POPUP_COOLDOWN_MS;
}

/** The pop-up is on screen: no system rating sheet on top of it in this session. */
export async function markPopupShown(): Promise<void> {
  sessionPrompted = true;
  const state = await loadState();
  state.popupShownAt = Date.now();
  await saveState(state);
}

/**
 * Shows Google Play's in-app rating sheet. Play decides whether it actually appears
 * (quota) and never reports whether the user rated, so we only count the attempt.
 */
export async function requestInAppReview(source: string = 'launch'): Promise<void> {
  if (sessionPrompted || requestInFlight) return;
  requestInFlight = true;
  try {
    if (AppState.currentState !== 'active') return;
    const state = await loadState();
    if (!isStateEligible(state)) return;
    if (!(await StoreReview.isAvailableAsync())) return;

    sessionPrompted = true;
    await StoreReview.requestReview();
    state.promptCount += 1;
    state.lastPromptAt = Date.now();
    await saveState(state);
    logEvent('review_prompt_requested', { source, launch_count: state.launchCount, prompt_count: state.promptCount });
  } catch {
    // A failed review request must never disturb the user
  } finally {
    requestInFlight = false;
  }
}

/**
 * Triggers the Play in-app review sheet shortly after a positive user activity
 * (e.g., completing a tesbih target, marking a juz/hatim, sharing a dua, logging kaza),
 * even on the 1st launch. Safe to call repeatedly: guarded by session flag, cooldown, and max attempts.
 */
export function triggerReviewAfterActivity(source: string, delayMs: number = ACTIVITY_DELAY_MS): void {
  if (sessionPrompted || requestInFlight || pendingActivityTimer) return;
  pendingActivityTimer = setTimeout(() => {
    pendingActivityTimer = null;
    requestInAppReview(source);
  }, delayMs);
}

/**
 * The home screen's "rate us" card, for people who have not opened the store page from the
 * app yet. The system sheet above may silently show nothing, the card always works.
 */
export async function shouldShowRateCard(): Promise<boolean> {
  const state = await loadState();
  return (
    !state.hasRated &&
    !state.neverAsk &&
    state.launchCount >= MIN_LAUNCHES_FOR_CARD &&
    Date.now() - state.cardDismissedAt >= COOLDOWN_MS
  );
}

export async function dismissRateCard(): Promise<void> {
  const state = await loadState();
  state.cardDismissedAt = Date.now();
  await saveState(state);
}

// For the explicit "Rate" button in Settings: Play advises against using the in-app sheet from a button.
export async function openPlayStoreReview(): Promise<void> {
  sessionPrompted = true;
  const state = await loadState();
  state.hasRated = true;
  state.lastPromptAt = Date.now();
  await saveState(state);

  if (Platform.OS === 'ios') {
    Linking.openURL(`https://apps.apple.com/app/id${APP_STORE_ID}?action=write-review`).catch(() => {});
    return;
  }
  Linking.openURL(`market://details?id=${PACKAGE_ID}`).catch(() => {
    Linking.openURL(PLAY_STORE_WEB_URL).catch(() => {});
  });
}
