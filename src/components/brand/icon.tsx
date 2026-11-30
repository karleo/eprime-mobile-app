import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import type { ColorValue } from 'react-native';

/** One name per concept, mapped to SF Symbols (iOS) and Material Symbols (Android/web). */
const ICONS = {
  mail: { ios: 'envelope', android: 'mail', web: 'mail' },
  lock: { ios: 'lock', android: 'lock', web: 'lock' },
  eye: { ios: 'eye', android: 'visibility', web: 'visibility' },
  eyeOff: { ios: 'eye.slash', android: 'visibility_off', web: 'visibility_off' },
  shield: { ios: 'checkmark.shield', android: 'verified_user', web: 'verified_user' },
  logout: {
    ios: 'rectangle.portrait.and.arrow.right',
    android: 'logout',
    web: 'logout',
  },
  person: { ios: 'person', android: 'person', web: 'person' },
  building: { ios: 'building.2', android: 'apartment', web: 'apartment' },
  box: { ios: 'shippingbox', android: 'warehouse', web: 'warehouse' },
  badge: { ios: 'person.text.rectangle', android: 'badge', web: 'badge' },
  pin: { ios: 'mappin.and.ellipse', android: 'location_on', web: 'location_on' },
  warning: { ios: 'exclamationmark.triangle', android: 'warning', web: 'warning' },
  home: { ios: 'house', android: 'home', web: 'home' },
} satisfies Record<string, SymbolViewProps['name']>;

export type IconName = keyof typeof ICONS;

export function Icon({ name, size = 20, color }: { name: IconName; size?: number; color: ColorValue }) {
  return <SymbolView name={ICONS[name]} size={size} tintColor={color} />;
}
