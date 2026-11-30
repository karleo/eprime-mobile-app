import { StyleSheet, View, type ViewStyle } from 'react-native';

import { Brand } from '@/constants/theme';

/**
 * Decorative motif echoing the logo's swept wing: tapered gold streaks fanning
 * out at slightly different angles. Purely visual, hidden from screen readers.
 */
export function WingStreaks({ style, opacity = 1 }: { style?: ViewStyle; opacity?: number }) {
  return (
    <View
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[styles.wrap, { opacity }, style]}>
      <View style={[styles.streak, { width: 220, transform: [{ rotate: '-4deg' }] }]} />
      <View style={[styles.streak, { width: 180, marginLeft: 18, transform: [{ rotate: '-10deg' }] }]} />
      <View style={[styles.streak, { width: 140, marginLeft: 34, transform: [{ rotate: '-17deg' }] }]} />
      <View style={[styles.streak, { width: 100, marginLeft: 50, transform: [{ rotate: '-25deg' }] }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 14 },
  streak: {
    height: 7,
    backgroundColor: Brand.gold,
    borderTopLeftRadius: 8,
    borderBottomLeftRadius: 8,
    borderTopRightRadius: 2,
    borderBottomRightRadius: 2,
  },
});
