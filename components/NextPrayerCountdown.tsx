import { useState, useEffect, useMemo, useRef } from 'react';
import { View, StyleSheet, useColorScheme, Platform, Animated } from 'react-native';
import { Text } from '@/components/AppText';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, Spacing, FontSize, BorderRadius, Shadows, Gradients } from '@/constants/theme';
import { PrayerTimes, getNextPrayer } from '@/lib/prayer-times';
import { updateWidget } from '@/lib/widget';
import { useTranslation } from 'react-i18next';

// Internal Turkish prayer names (from getNextPrayer) -> prayerTimes.* i18n keys.
const PRAYER_I18N_KEY: Record<string, string> = {
  'İmsak': 'imsak',
  'Güneş': 'gunes',
  'Öğle': 'ogle',
  'İkindi': 'ikindi',
  'Akşam': 'aksam',
  'Yatsı': 'yatsi',
};

interface NextPrayerCountdownProps {
  prayerTimes: PrayerTimes;
}

function getCountdown(time: string) {
  const now = new Date();
  const [hours, minutes] = time.split(':').map(Number);

  const targetTime = new Date();
  targetTime.setHours(hours, minutes, 0, 0);

  if (targetTime <= now) {
    targetTime.setDate(targetTime.getDate() + 1);
  }

  const diff = targetTime.getTime() - now.getTime();
  return {
    hours: Math.floor(diff / (1000 * 60 * 60)),
    minutes: Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60)),
    seconds: Math.floor((diff % (1000 * 60)) / 1000),
  };
}

export function NextPrayerCountdown({ prayerTimes }: NextPrayerCountdownProps) {
  const { t } = useTranslation();
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme];
  const nextPrayer = useMemo(() => getNextPrayer(prayerTimes), [prayerTimes]);
  // Computed on the first render: starting from 0:00 flashed the "prayer soon" state and its animation.
  const [countdown, setCountdown] = useState(() => getCountdown(nextPrayer.time));
  const pulseAnim = useRef(new Animated.Value(1)).current;

  const isSoon = countdown.hours === 0 && countdown.minutes < 30;

  useEffect(() => {
    let anim: Animated.CompositeAnimation | null = null;
    if (isSoon) {
      anim = Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.04,
            duration: 900,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 900,
            useNativeDriver: true,
          }),
        ])
      );
      anim.start();
    } else {
      pulseAnim.setValue(1);
    }
    return () => {
      if (anim) anim.stop();
    };
  }, [isSoon, pulseAnim]);

  useEffect(() => {
    updateWidget(t(`prayerTimes.${PRAYER_I18N_KEY[nextPrayer.name] ?? 'imsak'}`), nextPrayer.time);
    
    const calculateCountdown = () => setCountdown(getCountdown(nextPrayer.time));

    calculateCountdown();
    const interval = setInterval(calculateCountdown, 1000);
    return () => clearInterval(interval);
  }, [nextPrayer]);

  const formatNumber = (num: number) => num.toString().padStart(2, '0');

  return (
    <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
      <LinearGradient
        colors={Gradients.premium}
        style={[styles.container, Shadows.premium, isSoon && styles.containerSoon]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <View style={[styles.badge, isSoon && styles.badgeSoon]}>
          <Text style={styles.badgeText}>
            {isSoon ? t('home.prayerSoon') : t('home.nextPrayer')}
          </Text>
        </View>
        
        <Text style={styles.prayerName}>
          {t(`prayerTimes.${PRAYER_I18N_KEY[nextPrayer.name] ?? 'imsak'}`).toLocaleUpperCase()}
        </Text>
        <Text style={styles.prayerTime}>{nextPrayer.time}</Text>
        
        <View style={styles.countdownWrapper}>
          <View style={[styles.countdownBox, isSoon && styles.countdownBoxSoon]}>
            <Text style={styles.countdownNumber}>{formatNumber(countdown.hours)}</Text>
            <Text style={styles.countdownLabel}>{t('ramadan.hours')}</Text>
          </View>
          <Text style={styles.separator}>:</Text>
          <View style={[styles.countdownBox, isSoon && styles.countdownBoxSoon]}>
            <Text style={styles.countdownNumber}>{formatNumber(countdown.minutes)}</Text>
            <Text style={styles.countdownLabel}>{t('ramadan.minutes')}</Text>
          </View>
          <Text style={styles.separator}>:</Text>
          <View style={[styles.countdownBox, isSoon && styles.countdownBoxSoon]}>
            <Text style={styles.countdownNumber}>{formatNumber(countdown.seconds)}</Text>
            <Text style={styles.countdownLabel}>{t('ramadan.seconds')}</Text>
          </View>
        </View>
      </LinearGradient>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginHorizontal: Spacing.md,
    paddingVertical: Spacing.xl,
    paddingHorizontal: Spacing.lg,
    borderRadius: BorderRadius.xl,
    alignItems: 'center',
  },
  badge: {
    backgroundColor: 'rgba(255,255,255,0.15)',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: BorderRadius.full,
    marginBottom: Spacing.sm,
  },
  badgeText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1.5,
  },
  prayerName: {
    color: '#fff',
    fontSize: 42,
    fontWeight: '900',
    letterSpacing: 2,
    marginBottom: 2,
  },
  prayerTime: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: FontSize.lg,
    fontWeight: '700',
    letterSpacing: 1,
    marginBottom: Spacing.xl,
  },
  countdownWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  countdownBox: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: BorderRadius.lg,
    paddingHorizontal: 12,
    paddingVertical: 10,
    minWidth: 70,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  countdownNumber: {
    color: '#fff',
    fontSize: 28,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
  },
  countdownLabel: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
    marginTop: 2,
  },
  separator: {
    color: 'rgba(255,255,255,0.3)',
    fontSize: 24,
    fontWeight: '800',
  },
  containerSoon: {
    borderWidth: 1.5,
    borderColor: '#D4AF37',
  },
  badgeSoon: {
    backgroundColor: '#D4AF37',
  },
  countdownBoxSoon: {
    backgroundColor: 'rgba(212, 175, 55, 0.2)',
    borderColor: 'rgba(212, 175, 55, 0.4)',
  },
});
