import { Image } from 'expo-image';
import { Tabs, TabList, TabTrigger, TabSlot, TabTriggerSlotProps, TabListProps } from 'expo-router/ui';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Icon, type IconName } from '@/components/brand/icon';
import { Brand, MaxContentWidth } from '@/constants/theme';
import { useBrand } from '@/hooks/use-brand';

export default function AppTabs() {
  return (
    <Tabs>
      <TabSlot style={{ height: '100%' }} />
      <TabList asChild>
        <CustomTabList>
          <TabTrigger name="index" href="/" asChild>
            <TabButton icon="home">Dashboard</TabButton>
          </TabTrigger>
          <TabTrigger name="profile" href="/profile" asChild>
            <TabButton icon="person">Profile</TabButton>
          </TabTrigger>
        </CustomTabList>
      </TabList>
    </Tabs>
  );
}

function TabButton({
  children,
  isFocused,
  icon,
  // The slot's ref is typed for View, not Pressable; the trigger works without it.
  ref: _ref,
  ...props
}: TabTriggerSlotProps & { icon: IconName }) {
  const c = useBrand();
  const color = isFocused ? Brand.navy : c.textMuted;
  return (
    <Pressable
      {...props}
      style={({ pressed }) => [
        styles.tabButton,
        isFocused && styles.tabButtonActive,
        pressed && styles.pressed,
      ]}>
      <Icon name={icon} size={16} color={color} />
      <Text style={[styles.tabLabel, { color }]}>{children}</Text>
    </Pressable>
  );
}

function CustomTabList(props: TabListProps) {
  const c = useBrand();
  return (
    <View {...props} style={styles.container}>
      <View style={[styles.inner, { backgroundColor: c.card, borderColor: c.border }]}>
        <View style={styles.brand}>
          <Image
            source={require('@/assets/images/prime-logo.png')}
            style={styles.logo}
            contentFit="contain"
          />
          <Text style={[styles.brandText, { color: c.text }]}>
            PRIME <Text style={{ color: Brand.blue }}>LOGISTICS</Text>
          </Text>
        </View>
        {props.children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 0,
    width: '100%',
    padding: 16,
    alignItems: 'center',
  },
  inner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    width: '100%',
    maxWidth: MaxContentWidth,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 20,
    borderWidth: 1,
    boxShadow: '0 8px 24px rgba(15, 30, 58, 0.12)',
  },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 8, marginRight: 'auto' },
  logo: { width: 28, height: 22 },
  brandText: { fontSize: 12, fontWeight: '800', letterSpacing: 1.5 },
  tabButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 12,
  },
  tabButtonActive: { backgroundColor: Brand.gold },
  tabLabel: { fontSize: 14, fontWeight: '600' },
  pressed: { opacity: 0.7 },
});
