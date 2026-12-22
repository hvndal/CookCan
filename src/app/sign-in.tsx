import * as AppleAuthentication from 'expo-apple-authentication';
import { CircleAlert, Mail, Sparkles } from 'lucide-react-native';
import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AccessibilityInfo, Platform, Pressable, ScrollView, TextInput, useColorScheme, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import { useStore } from '@/lib/store';
import { supabase } from '@/lib/supabase';
import { Button, Headline, Txt } from '@/ui/kit';
import { c, dyn, r, s } from '@/ui/theme';

/** Field outline: at least 3:1 against the surface in both appearances. */
const FIELD_EDGE = dyn('#8C7A6A', '#8F7B7E');

const Apple = () => (
  <Svg width={20} height={20} viewBox="0 0 24 24"><Path fill="#fff" d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701" /></Svg>
);
/** Apple or an emailed 6-digit code. Without a configured account service the buttons simply open the app, for review. */
export default function SignIn() {
  const { t } = useTranslation();
  const { set } = useStore();
  const inset = useSafeAreaInsets();
  const dark = useColorScheme() === 'dark';
  const [step, setStep] = useState<'choose' | 'email' | 'code'>('choose');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [focus, setFocus] = useState(false);
  const [wait, setWait] = useState(0);
  const sending = useRef(false);
  const fail = (msg: string) => { setError(msg); AccessibilityInfo.announceForAccessibility(msg); };
  // Counts down to when another code may be asked for; the account service refuses anything sooner than a minute.
  useEffect(() => {
    if (wait <= 0) return;
    const id = setTimeout(() => setWait((n) => n - 1), 1000);
    return () => clearTimeout(id);
  }, [wait]);
  /** Says what went wrong in words the person can act on, never a bare "error". */
  const explain = (e: unknown) => {
    const x = (e ?? {}) as { code?: string; status?: number; name?: string };
    if (x.code === 'ERR_REQUEST_CANCELED') return;
    if (x.name === 'AuthRetryableFetchError' || x.status === 0 || e instanceof TypeError) return fail(t('common.offline'));
    if (x.code === 'otp_expired' || x.code === 'invalid_credentials') return fail(t('auth.codeWrong'));
    if (x.status === 429 || x.code?.startsWith('over_')) return fail(t('auth.tooMany'));
    if (x.code === 'email_address_invalid' || x.code === 'email_address_not_authorized' || (x.code === 'validation_failed' && step !== 'choose')) return fail(t('auth.emailFailed'));
    fail(t('common.failed'));
  };
  const run = async (work: () => Promise<{ error: unknown }>, then?: () => void) => {
    if (sending.current) return;
    sending.current = true; setBusy(true); setError('');
    try { const out = await work(); if (out.error) explain(out.error); else then?.(); }
    catch (e) { explain(e); }
    finally { sending.current = false; setBusy(false); }
  };
  const apple = () => {
    if (!supabase) return set({ signedIn: true, onboarded: true });
    if (Platform.OS !== 'ios') return fail(t('common.failed'));
    run(async () => {
      const cred = await AppleAuthentication.signInAsync({ requestedScopes: [AppleAuthentication.AppleAuthenticationScope.EMAIL] });
      if (!cred.identityToken) throw new Error('No identity token');
      return supabase!.auth.signInWithIdToken({ provider: 'apple', token: cred.identityToken });
    });
  };
  const sendCode = () => {
    const address = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(address)) return fail(t('auth.emailInvalid'));
    if (!supabase) return set({ signedIn: true, onboarded: true });
    run(() => supabase!.auth.signInWithOtp({ email: address, options: { shouldCreateUser: true } }), () => { setEmail(address); setCode(''); setStep('code'); setWait(60); });
  };
  const verify = (value = code) => { if (value.length >= 6) run(() => supabase!.auth.verifyOtp({ email, token: value, type: 'email' })); };
  // The sixth digit (typed, pasted or filled in from Mail) sends the code by itself.
  const type6 = (v: string) => { const digits = v.replace(/\D/g, '').slice(0, 6); setCode(digits); if (error) setError(''); if (digits.length === 6 && digits !== code) verify(digits); };
  const problem = error ? (
    <View accessibilityRole="alert" style={{ flexDirection: 'row', alignItems: 'center', gap: s.sm }}>
      <CircleAlert size={18} color={c.raspberry} strokeWidth={2} />
      <Txt v="caption" color={c.raspberry} style={{ flex: 1 }}>{error}</Txt>
    </View>
  ) : null;
  const legal = (doc: 'terms' | 'privacy') => (
    <Pressable accessibilityRole="link" onPress={() => router.push(`/legal/${doc}`)} style={{ minHeight: 44, justifyContent: 'center', paddingHorizontal: s.md }}>
      <Txt v="labelS" color={c.muted} style={{ textDecorationLine: 'underline' }}>{t(`unlock.${doc}`)}</Txt>
    </Pressable>
  );
  const field = { minHeight: 52, borderRadius: r.md, borderWidth: 1.5, backgroundColor: c.surface, paddingHorizontal: s.lg, fontSize: 17, color: c.ink, textAlign: 'auto' } as const;
  const edge = (bad: boolean) => ({ borderColor: bad ? c.raspberry : focus ? c.raspberry : FIELD_EDGE });
  const showApple = Platform.OS === 'ios' || !supabase;
  return (
    <View style={{ flex: 1, backgroundColor: c.cream }}>
      <View style={{ flex: 1, width: '100%', maxWidth: 560, alignSelf: 'center' }}>
        {/* Sized for the 0.58 detent at 393x852 so nothing scrolls; the ScrollView is the fallback for long translations, large text and the keyboard (it adjusts its own insets, so no KeyboardAvoidingView on top). */}
        <ScrollView keyboardShouldPersistTaps="handled" keyboardDismissMode="interactive" automaticallyAdjustKeyboardInsets showsVerticalScrollIndicator={false}
          contentContainerStyle={{ flexGrow: 1, justifyContent: 'space-between', gap: s.lg, paddingHorizontal: s.xxl, paddingTop: s.xl, paddingBottom: Math.max(inset.bottom, s.lg) }}>
          <View style={{ gap: s.md }}>
            <View style={{ gap: s.sm }}>
              <Headline lead={t('auth.lead')} poster={t('auth.poster')} size={28} />
              <Txt v="bodyM" color={c.muted}>{step === 'code' ? t('auth.sent', { email }) : t('auth.body')}</Txt>
            </View>
            {step === 'choose' ? (
              <View style={{ flexDirection: 'row', gap: s.md, alignItems: 'center', backgroundColor: c.herbTint, borderRadius: r.lg, paddingVertical: s.md, paddingHorizontal: s.lg }}>
                <View style={{ width: 36, height: 36, borderRadius: r.pill, backgroundColor: c.surface, alignItems: 'center', justifyContent: 'center' }}><Sparkles size={19} color={c.herbDeep} strokeWidth={1.75} /></View>
                <View style={{ flex: 1, gap: 2 }}>
                  <Txt v="labelM" color={c.herbDeep} style={{ fontWeight: '600' }}>{t('auth.freeTitle')}</Txt>
                  <Txt v="caption" color={c.herbDeep}>{t('auth.freeBody')}</Txt>
                </View>
              </View>
            ) : null}
          </View>
          <View style={{ gap: s.md }}>
            {step === 'choose' ? (
              <>
                {Platform.OS === 'ios' ? (
                  <AppleAuthentication.AppleAuthenticationButton buttonType={AppleAuthentication.AppleAuthenticationButtonType.CONTINUE} buttonStyle={dark ? AppleAuthentication.AppleAuthenticationButtonStyle.WHITE : AppleAuthentication.AppleAuthenticationButtonStyle.BLACK}
                    cornerRadius={28} style={{ height: 56, width: '100%' }} onPress={apple} />
                ) : showApple ? <Button kind="dark" label={t('auth.apple')} left={<Apple />} onPress={apple} disabled={busy} /> : null}
                <Button kind="outline" label={t('auth.email')} left={<Mail size={20} color={c.ink} />} onPress={() => { setError(''); setStep('email'); }} disabled={busy} />
                {problem}
              </>
            ) : step === 'email' ? (
              <>
                <TextInput value={email} onChangeText={(v) => { setEmail(v); if (error) setError(''); }} onFocus={() => setFocus(true)} onBlur={() => setFocus(false)} onSubmitEditing={sendCode} placeholder={t('auth.emailHint')} placeholderTextColor={c.muted} accessibilityLabel={t('auth.emailHint')} accessibilityHint={error || undefined}
                  autoFocus autoCapitalize="none" autoCorrect={false} keyboardType="email-address" textContentType="emailAddress" autoComplete="email" returnKeyType="send" style={[field, edge(!!error)]} />
                {problem}
                <Button label={t('auth.send')} onPress={sendCode} busy={busy} />
                <Button kind="light" label={t('common.back')} onPress={() => { setError(''); setStep('choose'); }} />
              </>
            ) : (
              <>
                <TextInput value={code} onChangeText={type6} onFocus={() => setFocus(true)} onBlur={() => setFocus(false)} placeholder="000000" placeholderTextColor={c.muted} accessibilityLabel={t('auth.codeLabel')}
                  autoFocus keyboardType="number-pad" textContentType="oneTimeCode" autoComplete="one-time-code" style={[field, edge(!!error), { letterSpacing: 6, textAlign: 'center', fontSize: 22 }]} />
                {problem}
                <Button label={t('auth.verify')} onPress={() => verify()} busy={busy} disabled={code.length < 6} />
                <Button kind="outline" label={wait > 0 ? t('auth.resendIn', { n: wait }) : t('auth.resend')} onPress={sendCode} disabled={busy || wait > 0} />
                <Txt v="caption" center color={c.muted}>{t('auth.spam')}</Txt>
                <Button kind="light" label={t('common.back')} onPress={() => { setCode(''); setError(''); setStep('email'); }} />
              </>
            )}
            <View>
              <Txt v="caption" center color={c.muted}>{t('auth.legal')}</Txt>
              <View style={{ flexDirection: 'row', justifyContent: 'center' }}>{legal('terms')}{legal('privacy')}</View>
            </View>
          </View>
        </ScrollView>
      </View>
    </View>
  );
}
