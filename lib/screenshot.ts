// CI-only build that takes App Store screenshots: no permission dialogs, no ads.
export const SCREENSHOT_MODE = process.env.EXPO_PUBLIC_SCREENSHOTS === '1';
