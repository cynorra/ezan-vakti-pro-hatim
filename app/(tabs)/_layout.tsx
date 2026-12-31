import { Tabs } from 'expo-router';
import { BottomTabBar } from '@react-navigation/bottom-tabs';
import { useColorScheme, View, Platform, Keyboard } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Shadows, BorderRadius } from '@/constants/theme';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useEffect, useState } from 'react';
import { initializeAds } from '@/lib/ads';
import { BannerAd } from '@/components/BannerAd';

export default function TabLayout() {
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme];
  const { t, i18n } = useTranslation();
  const insets = useSafeAreaInsets();

  useEffect(() => {
    initializeAds();
  }, []);

  // No banner next to an open keyboard: it invites accidental taps.
  const [keyboardOpen, setKeyboardOpen] = useState(false);
  useEffect(() => {
    const show = Keyboard.addListener('keyboardDidShow', () => setKeyboardOpen(true));
    const hide = Keyboard.addListener('keyboardDidHide', () => setKeyboardOpen(false));
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);

  const bottomInset = insets.bottom > 0 ? insets.bottom : (Platform.OS === 'ios' ? 24 : 8);
  const tabBarHeight = 62 + bottomInset;

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <Tabs
        // The banner sits above the tab bar in the layout, never on top of screen content.
        tabBar={(props) => (
          <View style={{ backgroundColor: colors.background }}>
            {!keyboardOpen && <BannerAd />}
            <BottomTabBar {...props} />
          </View>
        )}
        screenOptions={{
          tabBarActiveTintColor: colors.primary,
          tabBarInactiveTintColor: colors.textMuted,
          headerShown: false,
          tabBarHideOnKeyboard: true,
          tabBarStyle: {
            backgroundColor: colors.surface,
            borderTopWidth: 1,
            borderTopColor: colors.border,
            height: tabBarHeight,
            paddingBottom: bottomInset,
            paddingTop: 8,
            ...Shadows.medium,
            elevation: 16,
            zIndex: 50,
          },
          tabBarItemStyle: {
            paddingVertical: 2,
          },
          tabBarAllowFontScaling: false,
          tabBarLabelStyle: {
            fontSize: 9,
            fontWeight: '700',
            marginTop: 2,
            textTransform: 'uppercase',
            letterSpacing: /^(ar|fa|ur|hi|bn)/.test(i18n.language) ? 0 : 0.2,
          },
        }}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: t('tabs.home'),
            tabBarIcon: ({ color, focused }: { color: string; focused: boolean }) => (
              <Ionicons name={focused ? "time" : "time-outline"} size={24} color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="kible"
          options={{
            title: t('tabs.qibla'),
            tabBarIcon: ({ color, focused }: { color: string; focused: boolean }) => (
              <Ionicons name={focused ? "compass" : "compass-outline"} size={24} color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="tesbih"
          options={{
            title: t('tabs.dhikr'),
            tabBarIcon: ({ color, focused }: { color: string; focused: boolean }) => (
              <Ionicons name={focused ? "radio-button-on" : "radio-button-on-outline"} size={24} color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="hatim"
          options={{
            title: t('tabs.hatim'),
            tabBarIcon: ({ color, focused }: { color: string; focused: boolean }) => (
              <Ionicons name={focused ? "book" : "book-outline"} size={24} color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="dua"
          options={{
            title: t('tabs.dua'),
            tabBarIcon: ({ color, focused }: { color: string; focused: boolean }) => (
              <Ionicons name={focused ? "heart" : "heart-outline"} size={24} color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="kaza"
          options={{
            title: t('tabs.kaza') || 'Kaza',
            tabBarIcon: ({ color, focused }: { color: string; focused: boolean }) => (
              <Ionicons name={focused ? "checkbox" : "checkbox-outline"} size={24} color={color} />
            ),
          }}
        />
      </Tabs>
    </View>
  );
}
