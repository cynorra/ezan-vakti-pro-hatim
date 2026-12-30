import { Platform, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { useRouter } from 'expo-router';

/** Header shared by the screens opened from the home shortcuts. */
export function screenHeader(title: string, router: ReturnType<typeof useRouter>, primary: string) {
  return {
    headerShown: true,
    title,
    headerStyle: { backgroundColor: primary },
    headerTintColor: '#ffffff',
    headerShadowVisible: false,
    headerLeft: () => (
      <TouchableOpacity onPress={() => router.back()} style={{ marginLeft: Platform.OS === 'ios' ? 0 : 16, marginRight: 8 }}>
        <Ionicons name="arrow-back" size={24} color={Platform.OS === 'ios' ? primary : '#ffffff'} />
      </TouchableOpacity>
    ),
  };
}
