import { useEffect, useState } from 'react';
import { View, Text, TextInput, StyleSheet, TouchableOpacity, FlatList, Alert, useColorScheme } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useTranslation } from 'react-i18next';
import { Colors, Spacing, FontSize, BorderRadius } from '@/constants/theme';
import { screenHeader } from '@/components/screenHeader';
import { InlineBanner } from '@/components/InlineBanner';

const KEY = 'good_deeds_v1';

interface Deed {
  id: number; // creation time
  text: string;
}

/** A private notebook of charity and good deeds; nothing leaves the phone. */
export default function DeedsScreen() {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const colors = Colors[useColorScheme() ?? 'light'];
  const [deeds, setDeeds] = useState<Deed[]>([]);
  const [text, setText] = useState('');
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        if (raw) setDeeds(JSON.parse(raw));
        setLoaded(true);
      })
      // Saving stays off after a failed read, so the stored notebook is not overwritten.
      .catch((error) => console.warn('[deeds] could not load:', error));
  }, []);

  const update = (next: Deed[]) => {
    setDeeds(next);
    AsyncStorage.setItem(KEY, JSON.stringify(next)).catch(() => {});
  };

  const add = () => {
    if (!loaded || !text.trim()) return;
    update([{ id: Date.now(), text: text.trim() }, ...deeds]);
    setText('');
  };

  const remove = (id: number) =>
    Alert.alert(t('more.delete'), undefined, [
      { text: t('common.cancel'), style: 'cancel' },
      { text: t('more.delete'), style: 'destructive', onPress: () => update(deeds.filter((d) => d.id !== id)) },
    ]);

  const now = new Date();
  const thisMonth = deeds.filter((d) => {
    const date = new Date(d.id);
    return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
  }).length;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Stack.Screen options={screenHeader(t('more.deeds'), router, colors.primary)} />
      <View style={styles.inputRow}>
        <TextInput
          style={[styles.input, { color: colors.text, borderColor: colors.border, backgroundColor: colors.surface }]}
          placeholder={t('more.deedsPlaceholder')}
          placeholderTextColor={colors.textMuted}
          value={text}
          onChangeText={setText}
          onSubmitEditing={add}
        />
        <TouchableOpacity onPress={add} style={[styles.add, { backgroundColor: colors.primary }]} accessibilityLabel={t('more.add')}>
          <Ionicons name="add" size={24} color="#fff" />
        </TouchableOpacity>
      </View>
      <Text style={[styles.count, { color: colors.textSecondary }]}>{t('more.deedsCount', { count: thisMonth })}</Text>
      <FlatList
        data={deeds}
        keyExtractor={(d) => String(d.id)}
        contentContainerStyle={{ padding: Spacing.md }}
        ListEmptyComponent={<Text style={[styles.empty, { color: colors.textSecondary }]}>{t('more.deedsEmpty')}</Text>}
        ListFooterComponent={<InlineBanner />}
        renderItem={({ item }) => (
          <View style={[styles.row, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <View style={{ flex: 1 }}>
              <Text style={{ color: colors.text, fontSize: FontSize.md }}>{item.text}</Text>
              <Text style={{ color: colors.textMuted, fontSize: FontSize.xs, marginTop: 4 }}>
                {new Date(item.id).toLocaleDateString(i18n.language)}
              </Text>
            </View>
            <TouchableOpacity onPress={() => remove(item.id)} hitSlop={10}>
              <Ionicons name="trash-outline" size={20} color={colors.textMuted} />
            </TouchableOpacity>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  inputRow: { flexDirection: 'row', gap: Spacing.sm, padding: Spacing.md, paddingBottom: Spacing.sm },
  input: { flex: 1, borderWidth: 1, borderRadius: BorderRadius.lg, paddingHorizontal: Spacing.md },
  add: { width: 48, height: 48, borderRadius: BorderRadius.lg, alignItems: 'center', justifyContent: 'center' },
  count: { paddingHorizontal: Spacing.md, fontSize: FontSize.sm, fontWeight: '700' },
  empty: { textAlign: 'center', marginTop: Spacing.xl },
  row: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, padding: Spacing.md, marginBottom: Spacing.sm, borderWidth: 1, borderRadius: BorderRadius.lg },
});
