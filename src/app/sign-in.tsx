import * as AppleAuthentication from 'expo-apple-authentication';
import { Mail, Sparkles } from 'lucide-react-native';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, KeyboardAvoidingView, Platform, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import { useStore } from '@/lib/store';
import { supabase } from '@/lib/supabase';
import { Button, Headline, Txt } from '@/ui/kit';
import { c, r, s } from '@/ui/theme';

const Apple = () => (
  <Svg width={20} height={20} viewBox="0 0 24 24"><Path fill="#fff" d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701" /></Svg>
);
/** Apple or an emailed 6-digit code. Without a configured account service the buttons simply open the app, for review. */
export default function SignIn() {
  const { t } = useTranslation();
  const { set } = useStore();
  const inset = useSafeAreaInsets();
  const [step, setStep] = useState<'choose' | 'email' | 'code'>('choose');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const run = async (work: () => Promise<{ error: unknown } | void>, then?: () => void) => {
    if (busy) return;
    setBusy(true);
    try { const out = await work(); if (out && out.error) throw out.error; then?.(); }
    catch (e) { if ((e as { code?: string })?.code !== 'ERR_REQUEST_CANCELED') Alert.alert(t('common.failed')); }
    finally { setBusy(false); }
  };
  const apple = () => {
    if (!supabase || Platform.OS !== 'ios') return set({ signedIn: true });
    run(async () => {
      const cred = await AppleAuthentication.signInAsync({ requestedScopes: [AppleAuthentication.AppleAuthenticationScope.EMAIL] });
      if (!cred.identityToken) throw new Error('No identity token');
      return supabase!.auth.signInWithIdToken({ provider: 'apple', token: cred.identityToken });
    });
  };
  const sendCode = () => {
    const address = email.trim().toLowerCase();
    if (!/^\S+@\S+\.\S+$/.test(address)) return;
    if (!supabase) return set({ signedIn: true });
    run(() => supabase!.auth.signInWithOtp({ email: address, options: { shouldCreateUser: true } }), () => { setEmail(address); setStep('code'); });
  };
  const verify = () => { if (code.length >= 6) run(() => supabase!.auth.verifyOtp({ email, token: code.trim(), type: 'email' })); };
  const field = { minHeight: 52, borderRadius: r.md, borderWidth: 1, borderColor: c.line, backgroundColor: c.surface, paddingHorizontal: s.lg, fontSize: 17, color: c.ink } as const;
  return (
    <View style={{ flex: 1, backgroundColor: c.cream }}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, width: '100%', maxWidth: 560, alignSelf: 'center', paddingHorizontal: s.xxl, paddingTop: s.xxl, paddingBottom: Math.max(inset.bottom, s.lg) }}>
        <View style={{ flex: 1, gap: s.xl }}>
          <View style={{ gap: s.md }}>
            <Headline lead={t('auth.lead')} poster={t('auth.poster')} size={30} />
            <Txt color={c.muted}>{step === 'code' ? t('auth.sent', { email }) : t('auth.body')}</Txt>
          </View>
          {step === 'choose' ? (
            <View style={{ flexDirection: 'row', gap: s.md, alignItems: 'center', backgroundColor: c.herbTint, borderRadius: r.lg, padding: s.lg }}>
              <View style={{ width: 44, height: 44, borderRadius: r.pill, backgroundColor: c.surface, alignItems: 'center', justifyContent: 'center' }}><Sparkles size={22} color={c.herbDeep} strokeWidth={1.75} /></View>
              <View style={{ flex: 1, gap: 4 }}>
                <Txt v="label" color={c.herbDeep}>{t('auth.freeTitle')}</Txt>
                <Txt v="bodyM" color={c.herbDeep}>{t('auth.freeBody')}</Txt>
              </View>
            </View>
          ) : null}
        </View>
        <View style={{ gap: s.md, paddingBottom: s.md }}>
          {step === 'choose' ? (
            <>
              {Platform.OS === 'ios' ? (
                <AppleAuthentication.AppleAuthenticationButton buttonType={AppleAuthentication.AppleAuthenticationButtonType.CONTINUE} buttonStyle={AppleAuthentication.AppleAuthenticationButtonStyle.BLACK}
                  cornerRadius={28} style={{ height: 56, width: '100%' }} onPress={apple} />
              ) : <Button kind="dark" label={t('auth.apple')} left={<Apple />} onPress={apple} disabled={busy} />}
              <Button kind="outline" label={t('auth.email')} left={<Mail size={20} color={c.ink} />} onPress={() => setStep('email')} disabled={busy} />
            </>
          ) : step === 'email' ? (
            <>
              <TextInput value={email} onChangeText={setEmail} onSubmitEditing={sendCode} placeholder={t('auth.emailHint')} placeholderTextColor={c.muted} accessibilityLabel={t('auth.emailHint')}
                autoFocus autoCapitalize="none" autoCorrect={false} keyboardType="email-address" textContentType="emailAddress" autoComplete="email" returnKeyType="send" style={field} />
              <Button label={t('auth.send')} onPress={sendCode} disabled={busy} />
              <Button kind="light" label={t('common.back')} onPress={() => setStep('choose')} />
            </>
          ) : (
            <>
              <TextInput value={code} onChangeText={(v) => setCode(v.replace(/\D/g, '').slice(0, 8))} onSubmitEditing={verify} placeholder="000000" placeholderTextColor={c.muted} accessibilityLabel={t('auth.verify')}
                autoFocus keyboardType="number-pad" textContentType="oneTimeCode" autoComplete="one-time-code" style={[field, { letterSpacing: 6, textAlign: 'center', fontSize: 22 }]} />
              <Button label={t('auth.verify')} onPress={verify} disabled={busy || code.length < 6} />
              <Button kind="light" label={t('common.back')} onPress={() => { setCode(''); setStep('email'); }} />
            </>
          )}
          <Txt v="caption" center color={c.muted}>{t('auth.legal')}</Txt>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}
