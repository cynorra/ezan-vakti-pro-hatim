import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Spacing, FontSize, BorderRadius, Shadows } from '@/constants/theme';
import { religiousDays } from '@/lib/data/religious-days';

const DAY_MS = 24 * 60 * 60 * 1000;
const RECEP_BARAKA_DUA = 'اَللّٰهُمَّ بَارِكْ لَنَا فِي رَجَبٍ وَشَعْبَانَ وَبَلِّغْنَا رَمَضَانَ';

function utcDay(isoDate: string): number {
  const [year, month, day] = isoDate.split('-').map(Number);
  return Date.UTC(year, month - 1, day) / DAY_MS;
}

/** Recep and Şaban according to the religious days table; null outside them. */
function currentThreeMonths(today: Date) {
  const now = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate()) / DAY_MS;
  const ramadan = religiousDays.find((d) => d.key === 'ramadanStart' && utcDay(d.date) > now);
  if (!ramadan) return null;
  const start = [...religiousDays].reverse().find((d) => d.key === 'threeMonths' && d.date < ramadan.date);
  const berat = religiousDays.find((d) => d.key === 'berat' && start && d.date > start.date);
  if (!start || !berat || now < utcDay(start.date)) return null;
  const shabanStart = utcDay(berat.date) - 13; // Berat's listed date is 14 Şaban (the night of the 15th)
  return { month: now < shabanStart ? 7 : 8, daysToRamadan: utcDay(ramadan.date) - now };
}

export function ThreeMonthsCard() {
  const { t } = useTranslation();
  const router = useRouter();
  const current = currentThreeMonths(new Date());
  if (!current) return null;

  return (
    <LinearGradient colors={['#1B2A5C', '#0B1330']} style={[styles.card, Shadows.premium]}>
      <View style={styles.header}>
        <Text style={styles.title}>🌙 {t('threeMonths.title')} · {t(`hijriMonths.${current.month}`)}</Text>
        <Text style={styles.countdown}>{t('threeMonths.ramadanIn', { days: current.daysToRamadan })}</Text>
      </View>
      <Text style={styles.arabic}>{RECEP_BARAKA_DUA}</Text>
      <Text style={styles.meaning}>{t('threeMonths.dua')}</Text>
      <TouchableOpacity style={styles.button} onPress={() => router.push('/(tabs)/tesbih')} accessibilityRole="button">
        <Text style={styles.buttonText}>📿 {t('threeMonths.zikr')}</Text>
      </TouchableOpacity>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: BorderRadius.lg, padding: Spacing.lg, marginBottom: Spacing.md },
  header: { marginBottom: Spacing.sm },
  title: { color: '#F4D03F', fontSize: FontSize.md, fontWeight: '700' },
  countdown: { color: '#fff', fontSize: FontSize.sm, marginTop: 2 },
  arabic: { color: '#fff', fontSize: 22, lineHeight: 38, textAlign: 'center', writingDirection: 'rtl' },
  meaning: { color: 'rgba(255,255,255,0.85)', fontSize: FontSize.sm, textAlign: 'center', marginTop: Spacing.sm },
  button: {
    alignSelf: 'center',
    marginTop: Spacing.md,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.lg,
    borderRadius: BorderRadius.lg,
    backgroundColor: 'rgba(255,255,255,0.12)',
  },
  buttonText: { color: '#fff', fontSize: FontSize.sm, fontWeight: '600' },
});
