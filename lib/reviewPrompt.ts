import AsyncStorage from '@react-native-async-storage/async-storage';
import * as StoreReview from 'expo-store-review';
import { AppState, Linking } from 'react-native';

const STORAGE_KEY = 'app_review_prompt_state_v1';
const PACKAGE_ID = 'com.cynnora.ezanvakti';
const PLAY_STORE_WEB_URL = `https://play.google.com/store/apps/details?id=${PACKAGE_ID}`;
const MIN_LAUNCHES = 3;
const MAX_PROMPTS = 3;
const COOLDOWN_MS = 21 * 24 * 60 * 60 * 1000; // 21 days

interface ReviewState {
  launchCount: number;
  // Set by the old custom prompt (up to v1.0.17); still respected so those users are not asked again.
  hasRated: boolean;
  neverAsk: boolean;
  promptCount: number;
  lastPromptAt: number;
}

const DEFAULT_STATE: ReviewState = {
  launchCount: 0,
  hasRated: false,
  neverAsk: false,
  promptCount: 0,
  lastPromptAt: 0,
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

export async function recordLaunchAndShouldPrompt(): Promise<boolean> {
  const state = await loadState();
  state.launchCount += 1;
  await saveState(state);

  if (state.hasRated || state.neverAsk) return false;
  if (state.launchCount < MIN_LAUNCHES) return false;
  if (state.promptCount >= MAX_PROMPTS) return false;
  if (state.lastPromptAt > 0 && Date.now() - state.lastPromptAt < COOLDOWN_MS) {
    return false;
  }
  return true;
}

/**
 * Shows Google Play's in-app rating sheet. Play decides whether it actually appears
 * (quota) and never reports whether the user rated, so we only count the attempt.
 */
export async function requestInAppReview(): Promise<void> {
  try {
    if (AppState.currentState !== 'active') return;
    if (!(await StoreReview.isAvailableAsync())) return;
    await StoreReview.requestReview();
    const state = await loadState();
    state.promptCount += 1;
    state.lastPromptAt = Date.now();
    await saveState(state);
  } catch {
    // A failed review request must never disturb the user
  }
}

// For the explicit "Rate" button in Settings: Play advises against using the in-app sheet from a button.
export async function openPlayStoreReview(): Promise<void> {
  Linking.openURL(`market://details?id=${PACKAGE_ID}`).catch(() => {
    Linking.openURL(PLAY_STORE_WEB_URL).catch(() => {});
  });
}
