import { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, useColorScheme } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { Colors, Spacing, FontSize, BorderRadius, Shadows } from '@/constants/theme';
import { screenHeader } from '@/components/screenHeader';
import { InlineBanner } from '@/components/InlineBanner';
import { getHijriDate } from '@/lib/hijri';

type Mode = 'gregorian' | 'hijri';
interface Parts {
  day: number;
  month: number;
  year: number;
}

const DAY_MS = 24 * 60 * 60 * 1000;

/** Finds the Gregorian day of a Hijri date; null when that month has no such day. */
function fromHijri({ day, month, year }: Parts): Date | null {
  const approx = Date.UTC(622, 6, 19) + ((year - 1) * 354.367 + (month - 1) * 29.53 + day - 1) * DAY_MS;
  const center = new Date(approx);
  for (let offset = -45; offset <= 45; offset++) {
    const date = new Date(center.getUTCFullYear(), center.getUTCMonth(), center.getUTCDate() + offset);
    const h = getHijriDate(date);
    if (h.day === day && h.month === month && h.year === year) return date;
  }
  return null;
}

export default function ConverterScreen() {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const colors = Colors[useColorScheme() ?? 'light'];
  const now = new Date();
  const [mode, setMode] = useState<Mode>('gregorian');
  const [parts, setParts] = useState<Parts>({ day: now.getDate(), month: now.getMonth() + 1, year: now.getFullYear() });

  const switchMode = (next: Mode) => {
    if (next === mode) return;
    const today = getHijriDate(now);
    setParts(
      next === 'hijri'
        ? { day: today.day, month: today.month, year: today.year }
        : { day: now.getDate(), month: now.getMonth() + 1, year: now.getFullYear() }
    );
    setMode(next);
  };

  const maxDay = mode === 'gregorian' ? new Date(parts.year, parts.month, 0).getDate() : 30;
  const step = (key: keyof Parts, by: number) => {
    const next = { ...parts, [key]: parts[key] + by };
    if (next.month < 1) next.month = 12;
    if (next.month > 12) next.month = 1;
    const limit = mode === 'gregorian' ? new Date(next.year, next.month, 0).getDate() : 30;
    if (key === 'day' && next.day > limit) next.day = 1;
    if (key === 'day' && next.day < 1) next.day = limit;
    next.day = Math.min(next.day, limit);
    setParts(next);
  };

  const gregorianLabel = (date: Date) =>
    date.toLocaleDateString(i18n.language, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

  let result = '—';
  if (mode === 'gregorian') {
    const h = getHijriDate(new Date(parts.year, parts.month - 1, Math.min(parts.day, maxDay)));
    result = `${h.day} ${t(`hijriMonths.${h.month}`)} ${h.year}`;
  } else {
    const date = fromHijri(parts);
    if (date) result = gregorianLabel(date);
  }

  const monthName =
    mode === 'hijri'
      ? t(`hijriMonths.${parts.month}`)
      : new Date(2000, parts.month - 1, 15).toLocaleDateString(i18n.language, { month: 'long' });

  return (
    <ScrollView style={{ backgroundColor: colors.background }} contentContainerStyle={styles.content}>
      <Stack.Screen options={screenHeader(t('more.converter'), router, colors.primary)} />

      <View style={[styles.tabs, { backgroundColor: colors.surface }]}>
        {(['gregorian', 'hijri'] as const).map((m) => (
          <TouchableOpacity
            key={m}
            onPress={() => switchMode(m)}
            style={[styles.tab, mode === m && { backgroundColor: colors.primary }]}
          >
            <Text style={{ color: mode === m ? '#fff' : colors.text, fontWeight: '700' }}>{t(`more.${m}`)}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {(
        [
          ['day', String(parts.day)],
          ['month', monthName],
          ['year', String(parts.year)],
        ] as const
      ).map(([key, value]) => (
        <View key={key} style={[styles.stepper, { backgroundColor: colors.surface }, Shadows.light]}>
          <TouchableOpacity onPress={() => step(key, -1)} onLongPress={() => step(key, -10)} hitSlop={12}>
            <Ionicons name="remove-circle-outline" size={32} color={colors.primary} />
          </TouchableOpacity>
          <Text style={[styles.value, { color: colors.text }]}>{value}</Text>
          <TouchableOpacity onPress={() => step(key, 1)} onLongPress={() => step(key, 10)} hitSlop={12}>
            <Ionicons name="add-circle-outline" size={32} color={colors.primary} />
          </TouchableOpacity>
        </View>
      ))}

      <View style={[styles.result, { backgroundColor: colors.primary }]}>
        <Text style={styles.resultText}>{result}</Text>
      </View>
      <InlineBanner />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: Spacing.md },
  tabs: { flexDirection: 'row', padding: 4, borderRadius: BorderRadius.lg, marginBottom: Spacing.md },
  tab: { flex: 1, padding: Spacing.sm, alignItems: 'center', borderRadius: BorderRadius.md },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    borderRadius: BorderRadius.lg,
  },
  value: { fontSize: FontSize.xl, fontWeight: '700' },
  result: { padding: Spacing.lg, borderRadius: BorderRadius.xl, marginTop: Spacing.md, marginBottom: Spacing.md },
  resultText: { color: '#fff', fontSize: FontSize.xl, fontWeight: '800', textAlign: 'center' },
});
