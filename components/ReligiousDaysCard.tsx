import { View, StyleSheet, useColorScheme, TouchableOpacity, Share } from 'react-native';
import { Text } from '@/components/AppText';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, FontSize, BorderRadius, Shadows } from '@/constants/theme';
import { getUpcomingReligiousDays, ReligiousDay } from '@/lib/data/religious-days';
import { STORE_URL } from '@/lib/share';

export function ReligiousDaysCard() {
  const { t, i18n } = useTranslation();
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme];

  const upcomingDays = getUpcomingReligiousDays(i18n.language);

  if (upcomingDays.length === 0) return null;

  const handleShareDay = async (day: ReligiousDay, name: string, dateFormatted: string) => {
    try {
      await Share.share({
        message: `📅 ${name} (${dateFormatted})\n\n🌙 Dini gün ve kandil takvimi, namaz vakitleri ve ortak hatim için Ezan Vakti Pro+ uygulamasını ücretsiz indirin:\n${STORE_URL}`,
      });
    } catch {}
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.surface }, Shadows.medium]}>
      <View style={styles.header}>
        <View style={styles.headerTitleRow}>
          <View style={[styles.titleDot, { backgroundColor: colors.accent }]} />
          <Text style={[styles.title, { color: colors.text }]}>{t('religiousDays.title')}</Text>
        </View>
        <Ionicons name="calendar-sharp" size={18} color={colors.primary} />
      </View>

      <View style={styles.list}>
        {upcomingDays.map((day, index) => {
          const [year, month, dayOfMonth] = day.date.split('-').map(Number);
          const date = new Date(year, month - 1, dayOfMonth);
          const dayStr = String(dayOfMonth).padStart(2, '0');
          let monthStr: string;
          try {
            monthStr = date.toLocaleString(i18n.language, { month: 'short' }).toUpperCase();
          } catch {
            monthStr = String(month).padStart(2, '0');
          }
          const name = t(`religiousDays.names.${day.key}`, { day: day.day });
          
          return (
            <View 
              key={day.key + day.date} 
              style={[
                styles.dayRow, 
                index !== upcomingDays.length - 1 && { borderBottomWidth: 1, borderBottomColor: colors.border }
              ]}
            >
              <View style={[styles.dateBadge, { backgroundColor: colors.primary + '10' }]}>
                <Text style={[styles.dateDay, { color: colors.primary }]}>{dayStr}</Text>
                <Text style={[styles.dateMonth, { color: colors.primary }]}>{monthStr}</Text>
              </View>
              
              <View style={styles.content}>
                <Text style={[styles.dayName, { color: colors.text }]}>{name}</Text>
                <View style={styles.typeRow}>
                  <Ionicons 
                    name={day.type === 'eid' ? "star" : "bookmark"} 
                    size={10} 
                    color={day.type === 'eid' ? colors.accent : colors.textMuted} 
                  />
                  <Text style={[styles.dayType, { color: colors.textSecondary }]}>
                    {t(`religiousDays.types.${day.type}`)}
                    {day.estimated ? ` · ${t('religiousDays.estimated')}` : ''}
                  </Text>
                </View>
              </View>

              <TouchableOpacity
                onPress={() => handleShareDay(day, name, `${dayStr} ${monthStr} ${year}`)}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                style={{ padding: 4 }}
              >
                <Ionicons name="share-social-outline" size={18} color={colors.primary} />
              </TouchableOpacity>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginHorizontal: Spacing.md,
    borderRadius: BorderRadius.xl,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.03)',
  },
  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  titleDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  title: {
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1.5,
  },
  list: {
    paddingVertical: Spacing.xs,
  },
  dayRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    gap: Spacing.md,
  },
  dateBadge: {
    width: 54,
    height: 54,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dateDay: {
    fontSize: 20,
    fontWeight: '800',
  },
  dateMonth: {
    fontSize: 10,
    fontWeight: '900',
    marginTop: -2,
  },
  content: {
    flex: 1,
  },
  dayName: {
    fontSize: FontSize.md,
    fontWeight: '700',
    marginBottom: 2,
  },
  typeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  dayType: {
    fontSize: 11,
    fontWeight: '600',
  },
});
