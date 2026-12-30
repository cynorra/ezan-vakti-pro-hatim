import { useEffect, useMemo, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, useColorScheme, Share } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { Colors, Spacing, FontSize } from '@/constants/theme';
import { screenHeader } from '@/components/screenHeader';
import { InlineBanner } from '@/components/InlineBanner';
import {
  DEFAULT_LOCATION,
  SavedLocation,
  MethodSetting,
  loadSavedLocation,
  loadMethodSetting,
  prayerTimesFor,
  locationLabel,
} from '@/lib/location-settings';
import { getHijriDate } from '@/lib/hijri';

const COLUMNS = ['imsak', 'gunes', 'ogle', 'ikindi', 'aksam', 'yatsi'] as const;

/** A month of prayer times for the saved place; in Ramadan this is the imsakiye. */
export default function CalendarScreen() {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const colors = Colors[useColorScheme() ?? 'light'];
  const [location, setLocation] = useState<SavedLocation>(DEFAULT_LOCATION);
  const [method, setMethod] = useState<MethodSetting>('auto');
  const [monthOffset, setMonthOffset] = useState(0);

  useEffect(() => {
    loadSavedLocation().then((saved) => saved && setLocation(saved));
    loadMethodSetting().then(setMethod);
  }, []);

  const today = new Date();
  const first = new Date(today.getFullYear(), today.getMonth() + monthOffset, 1);
  const monthTitle = first.toLocaleDateString(i18n.language, { month: 'long', year: 'numeric' });

  const rows = useMemo(() => {
    const count = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
    return Array.from({ length: count }, (_, i) => {
      const date = new Date(first.getFullYear(), first.getMonth(), i + 1);
      const p = prayerTimesFor(location, method, date);
      return { date, hijri: getHijriDate(date), times: [p.fajr, p.sunrise, p.dhuhr, p.asr, p.maghrib, p.isha] };
    });
  }, [location, method, first.getTime()]);

  const share = () => {
    const header = COLUMNS.map((c) => t(`prayerTimes.${c}`)).join(' | ');
    const body = rows.map((r) => `${r.date.getDate()}: ${r.times.join(' | ')}`).join('\n');
    Share.share({ message: `${locationLabel(location)} - ${monthTitle}\n${header}\n${body}` }).catch(() => {});
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Stack.Screen options={screenHeader(t('more.calendar'), router, colors.primary)} />

      <View style={[styles.monthBar, { backgroundColor: colors.surface }]}>
        <TouchableOpacity onPress={() => setMonthOffset((m) => m - 1)} hitSlop={12}>
          <Ionicons name="chevron-back" size={24} color={colors.primary} />
        </TouchableOpacity>
        <View style={{ flex: 1, alignItems: 'center' }}>
          <Text style={[styles.month, { color: colors.text }]}>{monthTitle}</Text>
          <Text style={{ color: colors.textSecondary, fontSize: FontSize.xs }}>{locationLabel(location)}</Text>
        </View>
        <TouchableOpacity onPress={() => setMonthOffset((m) => m + 1)} hitSlop={12}>
          <Ionicons name="chevron-forward" size={24} color={colors.primary} />
        </TouchableOpacity>
        <TouchableOpacity onPress={share} hitSlop={12} style={{ marginLeft: Spacing.md }}>
          <Ionicons name="share-social-outline" size={22} color={colors.primary} />
        </TouchableOpacity>
      </View>

      <View style={[styles.row, { backgroundColor: colors.primary }]}>
        <View style={styles.dayCell} />
        {COLUMNS.map((c) => (
          <Text key={c} style={[styles.cell, styles.head]} numberOfLines={1} adjustsFontSizeToFit>
            {t(`prayerTimes.${c}`)}
          </Text>
        ))}
      </View>

      <FlatList
        data={rows}
        keyExtractor={(r) => r.date.toISOString()}
        initialNumToRender={31}
        ListFooterComponent={<InlineBanner />}
        renderItem={({ item }) => {
          const isToday = item.date.toDateString() === today.toDateString();
          return (
            <View
              style={[
                styles.row,
                { borderBottomColor: colors.border, borderBottomWidth: StyleSheet.hairlineWidth },
                isToday && { backgroundColor: colors.accent + '33' },
              ]}
            >
              <View style={styles.dayCell}>
                <Text style={[styles.day, { color: colors.text }]}>{item.date.getDate()}</Text>
                <Text style={[styles.hijri, { color: colors.textMuted }]} numberOfLines={1} adjustsFontSizeToFit>
                  {item.hijri.day} {t(`hijriMonths.${item.hijri.month}`)}
                </Text>
              </View>
              {item.times.map((time, i) => (
                <Text key={i} style={[styles.cell, { color: colors.text }]}>
                  {time}
                </Text>
              ))}
            </View>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  monthBar: { flexDirection: 'row', alignItems: 'center', padding: Spacing.md },
  month: { fontSize: FontSize.lg, fontWeight: '700' },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 6, paddingHorizontal: 4 },
  dayCell: { width: 52, alignItems: 'center' },
  day: { fontSize: FontSize.sm, fontWeight: '700' },
  hijri: { fontSize: 9 },
  cell: { flex: 1, textAlign: 'center', fontSize: 12, fontVariant: ['tabular-nums'] },
  head: { color: '#ffffff', fontWeight: '700', fontSize: 11 },
});
