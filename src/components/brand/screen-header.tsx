import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Brand } from '@/constants/theme';

import { WingStreaks } from './wing-streaks';

/** Navy branded header band used at the top of signed-in screens. */
export function ScreenHeader({ children }: { children: ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.header, { paddingTop: insets.top + 20 }]}>
      <WingStreaks style={styles.streaks} opacity={0.12} />
      <View style={styles.inner}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    backgroundColor: Brand.navy,
    paddingHorizontal: 20,
    paddingBottom: 64,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
    overflow: 'hidden',
    alignItems: 'center',
  },
  streaks: { position: 'absolute', right: -40, top: 24, transform: [{ scaleX: -1 }] },
  inner: { width: '100%', maxWidth: 720 },
});
