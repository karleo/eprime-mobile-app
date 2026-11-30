import { Image } from 'expo-image';
import { useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type TextInputInstance,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BrandButton } from '@/components/brand/brand-button';
import { BrandInput } from '@/components/brand/brand-input';
import { Icon } from '@/components/brand/icon';
import { WingStreaks } from '@/components/brand/wing-streaks';
import { Brand } from '@/constants/theme';
import { useBrand } from '@/hooks/use-brand';
import { useAuth } from '@/providers/auth-provider';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function LoginScreen() {
  const c = useBrand();
  const insets = useSafeAreaInsets();
  const { signIn } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [needsCode, setNeedsCode] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [banner, setBanner] = useState<string | null>(null);

  const passwordRef = useRef<TextInputInstance>(null);
  const codeRef = useRef<TextInputInstance>(null);

  async function onSubmit() {
    if (submitting) return;
    const errors: Record<string, string> = {};
    if (!EMAIL_RE.test(email.trim())) errors.email = 'Enter a valid email address.';
    if (!password) errors.password = 'Enter your password.';
    if (needsCode && !code.trim()) errors.code = 'Enter the code from your authenticator app.';
    setFieldErrors(errors);
    setBanner(null);
    if (Object.keys(errors).length) return;

    setSubmitting(true);
    const result = await signIn(email, password, needsCode ? code : undefined);
    setSubmitting(false);
    if (result.ok) return; // the route guard swaps to the app

    const { error } = result;
    if (result.needsTwoFactor) {
      const firstPrompt = !needsCode;
      setNeedsCode(true);
      if (firstPrompt) {
        setBanner('Two-factor authentication is on for this account. Enter your 6-digit code.');
        setTimeout(() => codeRef.current?.focus(), 50);
      } else {
        setFieldErrors({ code: error.message });
      }
      return;
    }
    if (error.fieldErrors.email || error.fieldErrors.password) {
      setFieldErrors(error.fieldErrors);
      return;
    }
    setBanner(error.message);
  }

  return (
    <KeyboardAvoidingView
      style={[styles.flex, { backgroundColor: c.surface }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
        bounces={false}>
        {/* Hero */}
        <View style={[styles.hero, { paddingTop: insets.top + 36 }]}>
          <WingStreaks style={styles.heroStreaks} opacity={0.14} />
          <View style={styles.heroAccent} />
          <View style={styles.logoBadge}>
            <Image
              source={require('@/assets/images/prime-logo.png')}
              style={styles.logo}
              contentFit="contain"
              accessibilityLabel="Prime Logistics logo"
            />
          </View>
          <Text style={styles.brandName}>
            PRIME <Text style={styles.brandNameGold}>LOGISTICS</Text>
          </Text>
          <Text style={styles.tagline}>Moving your business forward</Text>
        </View>

        {/* Card */}
        <View style={styles.cardWrap}>
          <View style={[styles.card, { backgroundColor: c.card, borderColor: c.border }]}>
            <View style={styles.cardHeader}>
              <View style={styles.cardRule} />
              <Text style={[styles.title, { color: c.text }]}>Welcome back</Text>
              <Text style={[styles.subtitle, { color: c.textMuted }]}>
                Sign in with your Prime account to continue.
              </Text>
            </View>

            {banner ? (
              <View style={styles.banner} accessibilityLiveRegion="polite">
                <Icon name="warning" size={18} color={Brand.danger} />
                <Text style={styles.bannerText}>{banner}</Text>
              </View>
            ) : null}

            <BrandInput
              label="Email"
              icon="mail"
              value={email}
              onChangeText={setEmail}
              placeholder="name@primelogistics.ae"
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="email-address"
              textContentType="username"
              autoComplete="email"
              returnKeyType="next"
              onSubmitEditing={() => passwordRef.current?.focus()}
              submitBehavior="submit"
              error={fieldErrors.email}
              editable={!submitting}
            />
            <BrandInput
              ref={passwordRef}
              label="Password"
              icon="lock"
              password
              value={password}
              onChangeText={setPassword}
              placeholder="••••••••"
              textContentType="password"
              autoComplete="current-password"
              returnKeyType={needsCode ? 'next' : 'go'}
              onSubmitEditing={() => (needsCode ? codeRef.current?.focus() : onSubmit())}
              error={fieldErrors.password}
              editable={!submitting}
            />
            {needsCode ? (
              <BrandInput
                ref={codeRef}
                label="Authentication code"
                icon="shield"
                value={code}
                onChangeText={(t) => setCode(t.replace(/[^0-9]/g, '').slice(0, 6))}
                placeholder="123456"
                keyboardType="number-pad"
                textContentType="oneTimeCode"
                autoComplete="one-time-code"
                returnKeyType="go"
                onSubmitEditing={onSubmit}
                error={fieldErrors.code}
                editable={!submitting}
                style={styles.codeInput}
              />
            ) : null}

            <View style={styles.submit}>
              <BrandButton
                label={needsCode ? 'Verify & sign in' : 'Sign in'}
                onPress={onSubmit}
                loading={submitting}
              />
            </View>
          </View>

          <Text style={[styles.footer, { color: c.textMuted, paddingBottom: insets.bottom + 24 }]}>
            © {new Date().getFullYear()} Prime Logistics · Secure sign-in
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scroll: { flexGrow: 1 },
  hero: {
    backgroundColor: Brand.navy,
    alignItems: 'center',
    paddingBottom: 88,
    paddingHorizontal: 24,
    overflow: 'hidden',
    borderBottomLeftRadius: 40,
    borderBottomRightRadius: 40,
  },
  heroStreaks: { position: 'absolute', top: 40, left: -30 },
  heroAccent: {
    position: 'absolute',
    right: -60,
    bottom: -80,
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: Brand.blue,
    opacity: 0.25,
  },
  logoBadge: {
    width: 104,
    height: 104,
    borderRadius: 28,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 10px 30px rgba(0, 0, 0, 0.35)',
    marginBottom: 18,
  },
  logo: { width: 78, height: 64 },
  brandName: { color: '#FFFFFF', fontSize: 24, fontWeight: '800', letterSpacing: 3 },
  brandNameGold: { color: Brand.gold },
  tagline: { color: '#B9C6DE', fontSize: 14, marginTop: 6, letterSpacing: 0.3 },
  cardWrap: {
    flex: 1,
    marginTop: -56,
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  card: {
    width: '100%',
    maxWidth: 440,
    borderRadius: 24,
    borderWidth: 1,
    padding: 24,
    gap: 16,
    boxShadow: '0 12px 32px rgba(15, 30, 58, 0.12)',
  },
  cardHeader: { gap: 6, marginBottom: 4 },
  cardRule: { width: 36, height: 4, borderRadius: 2, backgroundColor: Brand.gold, marginBottom: 6 },
  title: { fontSize: 26, fontWeight: '800' },
  subtitle: { fontSize: 15, lineHeight: 21 },
  banner: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'flex-start',
    padding: 12,
    borderRadius: 12,
    backgroundColor: 'rgba(214, 69, 69, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(214, 69, 69, 0.3)',
  },
  bannerText: { flex: 1, color: Brand.danger, fontSize: 14, lineHeight: 20, fontWeight: '500' },
  codeInput: { letterSpacing: 6, fontSize: 18, fontWeight: '700' },
  submit: { marginTop: 4 },
  footer: { fontSize: 12, marginTop: 24, textAlign: 'center' },
});
