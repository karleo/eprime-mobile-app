import { useState } from 'react';
import { Platform, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Icon, type IconName } from '@/components/brand/icon';
import { ScreenHeader } from '@/components/brand/screen-header';
import { BottomTabInset, Brand } from '@/constants/theme';
import { useBrand } from '@/hooks/use-brand';
import { useAuth } from '@/providers/auth-provider';

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

export default function DashboardScreen() {
  const c = useBrand();
  const { user, context, policiesRequired, refresh } = useAuth();
  const [refreshing, setRefreshing] = useState(false);

  async function onRefresh() {
    setRefreshing(true);
    try {
      await refresh();
    } catch {
      // keep showing the last known data
    } finally {
      setRefreshing(false);
    }
  }

  const firstName = user?.name.split(' ')[0] ?? '';
  const stats: { icon: IconName; label: string; value: string; accent: string }[] = [
    {
      icon: 'badge',
      label: 'Role',
      value: user?.roles.length ? user.roles.join(', ') : 'Member',
      accent: Brand.blue,
    },
    {
      icon: 'building',
      label: 'Branches',
      value: String(context?.branches.length ?? 0),
      accent: Brand.gold,
    },
    {
      icon: 'box',
      label: 'Warehouses',
      value: String(context?.warehouses.length ?? 0),
      accent: Brand.blue,
    },
  ];

  return (
    <ScrollView
      style={{ backgroundColor: c.surface }}
      contentContainerStyle={{ paddingBottom: BottomTabInset + 96 }}
      refreshControl={
        Platform.OS !== 'web' ? (
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Brand.gold} />
        ) : undefined
      }>
      <ScreenHeader>
        <Text style={styles.greet}>{greeting()},</Text>
        <Text style={styles.name} numberOfLines={1}>
          {firstName}
        </Text>
        <Text style={styles.org} numberOfLines={2}>
          {context?.organization?.legal_name ?? 'Prime Logistics'}
        </Text>
        {context?.branch ? (
          <View style={styles.chip}>
            <Icon name="pin" size={14} color={Brand.navy} />
            <Text style={styles.chipText}>
              {context.branch.name} · {context.branch.code}
            </Text>
          </View>
        ) : null}
      </ScreenHeader>

      <View style={styles.body}>
        {policiesRequired ? (
          <View style={[styles.notice, { backgroundColor: c.card, borderColor: Brand.gold }]}>
            <Icon name="warning" size={18} color={Brand.gold} />
            <Text style={[styles.noticeText, { color: c.text }]}>
              Company policies are waiting for your acceptance. Some features stay locked until
              they are accepted.
            </Text>
          </View>
        ) : null}

        <View style={styles.grid}>
          {stats.map((s) => (
            <View
              key={s.label}
              style={[styles.stat, { backgroundColor: c.card, borderColor: c.border }]}>
              <View style={[styles.statBar, { backgroundColor: s.accent }]} />
              <View style={[styles.statIcon, { backgroundColor: c.surface }]}>
                <Icon name={s.icon} size={20} color={s.accent} />
              </View>
              <Text style={[styles.statLabel, { color: c.textMuted }]}>{s.label}</Text>
              <Text style={[styles.statValue, { color: c.text }]} numberOfLines={2}>
                {s.value}
              </Text>
            </View>
          ))}
        </View>

        {context?.warehouses.length ? (
          <View style={[styles.section, { backgroundColor: c.card, borderColor: c.border }]}>
            <Text style={[styles.sectionTitle, { color: c.text }]}>Your warehouses</Text>
            {context.warehouses.map((w, i) => (
              <View
                key={w.id}
                style={[
                  styles.row,
                  i > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: c.border },
                ]}>
                <View style={styles.codePill}>
                  <Text style={styles.codePillText}>{w.code}</Text>
                </View>
                <Text style={[styles.rowText, { color: c.text }]} numberOfLines={1}>
                  {w.name}
                </Text>
              </View>
            ))}
          </View>
        ) : null}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  greet: { color: '#B9C6DE', fontSize: 16 },
  name: { color: '#FFFFFF', fontSize: 30, fontWeight: '800', marginTop: 2 },
  org: { color: Brand.goldSoft, fontSize: 14, marginTop: 8, fontWeight: '600' },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    backgroundColor: Brand.gold,
    borderRadius: 999,
    paddingVertical: 6,
    paddingHorizontal: 12,
    marginTop: 14,
  },
  chipText: { color: Brand.navy, fontSize: 13, fontWeight: '700' },
  body: {
    marginTop: -40,
    paddingHorizontal: 16,
    gap: 16,
    width: '100%',
    maxWidth: 752,
    alignSelf: 'center',
  },
  notice: {
    flexDirection: 'row',
    gap: 10,
    padding: 14,
    borderRadius: 16,
    borderWidth: 1.5,
  },
  noticeText: { flex: 1, fontSize: 14, lineHeight: 20 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  stat: {
    flexGrow: 1,
    flexBasis: 140,
    borderRadius: 18,
    borderWidth: 1,
    padding: 16,
    gap: 6,
    overflow: 'hidden',
    boxShadow: '0 6px 18px rgba(15, 30, 58, 0.08)',
  },
  statBar: { position: 'absolute', top: 0, left: 0, right: 0, height: 4 },
  statIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  statLabel: { fontSize: 12, fontWeight: '600', letterSpacing: 0.5, textTransform: 'uppercase' },
  statValue: { fontSize: 20, fontWeight: '800', textTransform: 'capitalize' },
  section: { borderRadius: 18, borderWidth: 1, padding: 16 },
  sectionTitle: { fontSize: 17, fontWeight: '800', marginBottom: 8 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 },
  codePill: {
    backgroundColor: Brand.blueSoft,
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  codePillText: { color: Brand.blue, fontSize: 12, fontWeight: '800' },
  rowText: { flex: 1, fontSize: 15 },
});
