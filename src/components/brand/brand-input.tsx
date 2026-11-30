import { useState, type Ref } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputInstance,
  type TextInputProps,
} from 'react-native';

import { Brand } from '@/constants/theme';
import { useBrand } from '@/hooks/use-brand';

import { Icon, type IconName } from './icon';

type Props = TextInputProps & {
  label: string;
  icon: IconName;
  error?: string;
  /** Adds a show/hide toggle and masks the value. */
  password?: boolean;
  ref?: Ref<TextInputInstance>;
};

export function BrandInput({
  label,
  icon,
  error,
  password,
  style,
  onFocus,
  onBlur,
  ref,
  ...rest
}: Props) {
  const c = useBrand();
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(true);

  const borderColor = error ? Brand.danger : focused ? Brand.blue : c.border;

  return (
    <View style={styles.wrap}>
      <Text style={[styles.label, { color: c.textMuted }]}>{label}</Text>
      <View style={[styles.field, { backgroundColor: c.inputBg, borderColor }]}>
        <Icon name={icon} size={18} color={focused ? Brand.blue : c.textMuted} />
        <TextInput
          ref={ref}
          placeholderTextColor={c.textMuted}
          secureTextEntry={password && hidden}
          style={[styles.input, { color: c.text }, style]}
          onFocus={(e) => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            onBlur?.(e);
          }}
          accessibilityLabel={label}
          {...rest}
        />
        {password ? (
          <Pressable
            hitSlop={12}
            accessibilityRole="button"
            accessibilityLabel={hidden ? 'Show password' : 'Hide password'}
            onPress={() => setHidden((h) => !h)}>
            <Icon name={hidden ? 'eye' : 'eyeOff'} size={18} color={c.textMuted} />
          </Pressable>
        ) : null}
      </View>
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 6 },
  label: { fontSize: 13, fontWeight: '600', letterSpacing: 0.4, textTransform: 'uppercase' },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minHeight: 52,
    borderRadius: 14,
    borderWidth: 1.5,
    paddingHorizontal: 14,
  },
  input: { flex: 1, fontSize: 16, paddingVertical: 12, outlineStyle: 'none' } as object,
  error: { color: Brand.danger, fontSize: 13, fontWeight: '500' },
});
