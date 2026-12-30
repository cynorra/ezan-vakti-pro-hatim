import { useRef, useState } from 'react';
import { View, Text, TextInput, StyleSheet, TouchableOpacity, ScrollView, Share, useColorScheme } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useTranslation } from 'react-i18next';
import { captureRef } from 'react-native-view-shot';
import * as Sharing from 'expo-sharing';
import { Colors, Spacing, FontSize, BorderRadius } from '@/constants/theme';
import { screenHeader } from '@/components/screenHeader';
import { InlineBanner } from '@/components/InlineBanner';
import { logEvent } from '@/lib/analytics';

const CARDS = [
  { key: 'cardFriday', icon: 'moon', colors: ['#064e2b', '#032516'], arabic: 'جُمُعَة مُبَارَكَة' },
  { key: 'cardKandil', icon: 'star', colors: ['#1b2a5e', '#0b1029'], arabic: 'لَيْلَة مُبَارَكَة' },
  { key: 'cardEid', icon: 'sparkles', colors: ['#855A00', '#3E2A00'], arabic: 'عِيد مُبَارَك' },
  { key: 'cardRamadan', icon: 'moon', colors: ['#4a1d6b', '#1d0a2e'], arabic: 'رَمَضَان مُبَارَك' },
  { key: 'cardDua', icon: 'heart', colors: ['#0f5e63', '#05282b'], arabic: 'تَقَبَّلَ اللهُ مِنَّا وَمِنْكُم' },
] as const;

export default function CardsScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const colors = Colors[useColorScheme() ?? 'light'];
  const [index, setIndex] = useState(new Date().getDay() === 5 ? 0 : 4);
  const [from, setFrom] = useState('');
  const cardRef = useRef<View>(null);
  const card = CARDS[index];

  const share = async () => {
    logEvent('greeting_card_shared', { card: card.key });
    try {
      if (await Sharing.isAvailableAsync()) {
        const uri = await captureRef(cardRef, { format: 'png', quality: 1 });
        await Sharing.shareAsync(uri, { mimeType: 'image/png' });
        return;
      }
    } catch (error) {
      console.log('Card share error:', error);
    }
    Share.share({ message: `${t(`more.${card.key}`)} ${from}`.trim() }).catch(() => {});
  };

  return (
    <ScrollView style={{ backgroundColor: colors.background }} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <Stack.Screen options={screenHeader(t('more.cards'), router, colors.primary)} />

      <View ref={cardRef} collapsable={false}>
        <LinearGradient colors={card.colors} style={styles.card}>
          <Ionicons name={card.icon} size={44} color="#F4D03F" />
          <Text style={styles.arabic}>{card.arabic}</Text>
          <Text style={styles.message}>{t(`more.${card.key}`)}</Text>
          {from.trim() ? <Text style={styles.from}>{from.trim()}</Text> : null}
          <Text style={styles.brand}>Ezan Vakti + Hatim</Text>
        </LinearGradient>
      </View>

      <View style={styles.swatches}>
        {CARDS.map((c, i) => (
          <TouchableOpacity
            key={c.key}
            onPress={() => setIndex(i)}
            accessibilityLabel={t(`more.${c.key}`)}
            style={[styles.swatch, { backgroundColor: c.colors[0], borderColor: i === index ? colors.accent : 'transparent' }]}
          >
            <Ionicons name={c.icon} size={18} color="#fff" />
          </TouchableOpacity>
        ))}
      </View>

      <TextInput
        style={[styles.input, { color: colors.text, borderColor: colors.border, backgroundColor: colors.surface }]}
        placeholder={t('more.yourName')}
        placeholderTextColor={colors.textMuted}
        value={from}
        onChangeText={setFrom}
        maxLength={40}
      />
      <TouchableOpacity onPress={share} style={[styles.button, { backgroundColor: colors.primary }]}>
        <Ionicons name="share-social" size={20} color="#fff" />
        <Text style={styles.buttonText}>{t('more.share')}</Text>
      </TouchableOpacity>
      <InlineBanner />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: Spacing.md },
  card: { aspectRatio: 1, borderRadius: BorderRadius.xl, alignItems: 'center', justifyContent: 'center', padding: Spacing.lg },
  arabic: { color: '#F4D03F', fontSize: 34, marginTop: Spacing.md, textAlign: 'center' },
  message: { color: '#fff', fontSize: FontSize.xl, fontWeight: '800', marginTop: Spacing.md, textAlign: 'center' },
  from: { color: 'rgba(255,255,255,0.85)', fontSize: FontSize.md, marginTop: Spacing.md },
  brand: { position: 'absolute', bottom: 14, color: 'rgba(255,255,255,0.55)', fontSize: FontSize.xs },
  swatches: { flexDirection: 'row', justifyContent: 'center', gap: Spacing.sm, marginVertical: Spacing.md },
  swatch: { width: 48, height: 48, borderRadius: 24, borderWidth: 3, alignItems: 'center', justifyContent: 'center' },
  input: { borderWidth: 1, borderRadius: BorderRadius.lg, padding: Spacing.md, marginBottom: Spacing.sm },
  button: { flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center', padding: Spacing.md, borderRadius: BorderRadius.lg, marginBottom: Spacing.md },
  buttonText: { color: '#fff', fontWeight: '800', fontSize: FontSize.md },
});
