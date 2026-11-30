import { useState } from 'react';
import { Alert, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';

import { BrandButton } from '@/components/brand/brand-button';
import { Icon, type IconName } from '@/components/brand/icon';
import { ScreenHeader } from '@/components/brand/screen-header';
import { BottomTabInset, Brand } from '@/constants/theme';
import { useBrand } from '@/hooks/use-brand';
import { useAuth } from '@/providers/auth-provider';

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join('');
}

function confirmSignOut(): Promise<boolean> {
  if (Platform.OS === 'web') {
    return Promise.resolve(window.confirm('Sign out of Prime Logistics?'));
  }
  return new Promise((resolve) =>
    Alert.alert('Sign out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel', onPress: () => resolve(false) },
      { text: 'Sign out', style: 'destructive', onPress: () => resolve(true) },
    ])
  );
}

export default function ProfileScreen() {
  const c = useBrand();
  const { user, context, signOut } = useAuth();
  const [signingOut, setSigningOut] = useState(false);

  async function onSignOut() {
    if (!(await confirmSignOut())) return;
    setSigningOut(true);
    await signOut(); // the route guard returns to the login screen
  }

  if (!user) return null;

  const details: { icon: IconName; label: string; value: string }[] = [
    { icon: 'mail', label: 'Email', value: user.email },
    { icon: 'badge', label: 'Role', value: user.roles.join(', ') || 'Member' },
    {
      icon: 'building',
      label: 'Organization',
      value: context?.organization?.legal_name ?? '—',
    },
    {
      icon: 'pin',
      label: 'Active branch',
      value: context?.branch ? `${context.branch.name} (${context.branch.code})` : '—',
    },
  ];

  return (
    <ScrollView
      style={{ backgroundColor: c.surface }}
      contentContainerStyle={{ paddingBottom: BottomTabInset + 96 }}>
      <ScreenHeader>
        <View style={styles.identity}>
          <View style={styles.avatarRing}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{initials(user.name)}</Text>
            </View>
          </View>
          <Text style={styles.name}>{user.name}</Text>
          <Text style={styles.email}>{user.email}</Text>
        </View>
      </ScreenHeader>

      <View style={styles.body}>
        <View style={[styles.card, { backgroundColor: c.card, borderColor: c.border }]}>
          {details.map((d, i) => (
            <View
              key={d.label}
              style={[
                styles.row,
                i > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: c.border },
              ]}>
              <View style={[styles.rowIcon, { backgroundColor: c.surface }]}>
                <Icon name={d.icon} size={18} color={Brand.blue} />
              </View>
              <View style={styles.rowTextWrap}>
                <Text style={[styles.rowLabel, { color: c.textMuted }]}>{d.label}</Text>
                <Text style={[styles.rowValue, { color: c.text }]}>{d.value}</Text>
              </View>
            </View>
          ))}
        </View>

        <BrandButton
          label="Sign out"
          icon="logout"
          variant="danger"
          onPress={onSignOut}
          loading={signingOut}
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  identity: { alignItems: 'center' },
  avatarRing: {
    padding: 4,
    borderRadius: 999,
    borderWidth: 3,
    borderColor: Brand.gold,
    marginBottom: 14,
  },
  avatar: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: Brand.blue,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { color: '#FFFFFF', fontSize: 30, fontWeight: '800', letterSpacing: 1 },
  name: { color: '#FFFFFF', fontSize: 22, fontWeight: '800', textAlign: 'center' },
  email: { color: '#B9C6DE', fontSize: 14, marginTop: 4, textAlign: 'center' },
  body: {
    marginTop: -40,
    paddingHorizontal: 16,
    gap: 20,
    width: '100%',
    maxWidth: 560,
    alignSelf: 'center',
  },
  card: {
    borderRadius: 18,
    borderWidth: 1,
    paddingHorizontal: 16,
    boxShadow: '0 6px 18px rgba(15, 30, 58, 0.08)',
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 14 },
  rowIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowTextWrap: { flex: 1, gap: 2 },
  rowLabel: { fontSize: 12, fontWeight: '600', letterSpacing: 0.5, textTransform: 'uppercase' },
  rowValue: { fontSize: 15, fontWeight: '600' },
});
