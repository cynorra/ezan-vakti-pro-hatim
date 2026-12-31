import { Modal, View, StyleSheet, TouchableOpacity, useColorScheme } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Text } from '@/components/AppText';
import { BorderRadius, Colors, FontSize, Spacing } from '@/constants/theme';
import { openPlayStoreReview } from '@/lib/reviewPrompt';
import { logEvent } from '@/lib/analytics';

/** "Rate us" pop-up, shown to people who have not opened the store page from the app yet. */
export function RatePrompt({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const { t } = useTranslation();
  const colors = Colors[useColorScheme() ?? 'light'];

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={[styles.box, { backgroundColor: colors.surface }]}>
          <Text style={[styles.stars, { color: colors.accent }]}>★★★★★</Text>
          <Text style={[styles.title, { color: colors.text }]}>{t('more.rateTitle')}</Text>
          <Text style={[styles.body, { color: colors.textSecondary }]}>{t('more.rateBody')}</Text>
          <TouchableOpacity
            style={[styles.button, { backgroundColor: colors.primary }]}
            onPress={() => {
              onClose();
              logEvent('rate_popup_tapped');
              openPlayStoreReview();
            }}
          >
            <Text style={styles.buttonText}>{t('settings.rateApp')}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.button} onPress={onClose}>
            <Text style={{ color: colors.textSecondary, fontWeight: '700' }}>{t('reliability.later')}</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.55)', justifyContent: 'center', padding: Spacing.xl },
  box: { borderRadius: BorderRadius.lg, padding: Spacing.lg, gap: Spacing.sm, alignItems: 'stretch' },
  stars: { fontSize: 32, letterSpacing: 4, textAlign: 'center' },
  title: { fontSize: FontSize.lg, fontWeight: '800', textAlign: 'center' },
  body: { fontSize: FontSize.sm, textAlign: 'center' },
  button: { borderRadius: BorderRadius.lg, paddingVertical: Spacing.md, alignItems: 'center' },
  buttonText: { color: '#fff', fontWeight: '800' },
});
