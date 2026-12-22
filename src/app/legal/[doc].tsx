import { router, useLocalSearchParams } from 'expo-router';
import { X } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { ScrollView, View } from 'react-native';

import { SUPPORT_EMAIL } from '@/lib/data';
import { Headline, IconBtn, Screen, Txt } from '@/ui/kit';
import { c, s } from '@/ui/theme';

const CONTACT = SUPPORT_EMAIL ?? 'the support address on our App Store page';
type Doc = { title: string; updated: string; parts: [string, string][] };

/** Written to match what the app really does. Have a lawyer read both before release. The same pages are public on the web at /legal/privacy and /legal/terms, for App Store Connect. */
const DOCS: Record<'terms' | 'privacy', Doc> = {
  privacy: {
    title: 'Privacy policy', updated: 'Updated 22 December 2026',
    parts: [
      ['The short version', 'We keep what CookCan needs to work and nothing else. We show no ads, we do not track you across other apps, and we do not sell your data.'],
      ['Your account', 'When you sign in we store your email address, or the private address Apple gives us, and an account number. We use them to sign you in and to keep your plan and saved recipes with you.'],
      ['Your photos', 'When you scan, the photo goes to our server and on to Google\u2019s Gemini service, which names the food in it. Our server does not store the photo. Google handles it under its own terms for the Gemini API. Please keep people, documents and medicines out of the picture.'],
      ['Your recipe choices', 'The ingredients, diets, foods to avoid, cooking time and language you choose are sent the same way so recipes can be written for you. Diet and allergy choices stay on your phone between uses; we do not save them to your account.'],
      ['What we keep on our server', 'Your saved recipes, how many scans you have used, and the plan you hold with its end date and Apple\u2019s purchase number. Your shopping list stays on your phone.'],
      ['Payments', 'Apple takes the payment. We never see your card.'],
      ['Who helps us', 'Supabase stores accounts and saved recipes. Expo hosts our server. Google runs the AI. Apple handles sign-in and payment. Each one gets only what its part needs, and some of them process data in the United States.'],
      ['How long we keep it', 'Until you delete your account. You can do that in the You tab. It removes your account, saved recipes and scan history straight away. We keep Apple\u2019s purchase number, no longer linked to you, so that a subscription cannot be used twice.'],
      ['Your rights', `You can ask to see, correct, move or erase your data, or object to how we use it. If you live in the EU, the UK, Canada or California you have these rights by law, and you can complain to your data protection authority. Write to ${CONTACT}.`],
      ['Children', 'CookCan is not meant for children under 13, or under 16 where the law asks for that.'],
      ['Changes', 'If we change this policy in a way that matters, we will tell you in the app first.'],
    ],
  },
  terms: {
    title: 'Terms of use', updated: 'Updated 22 December 2026',
    parts: [
      ['What CookCan does', 'CookCan looks at a photo or a list of ingredients and suggests recipes. The suggestions are written by AI.'],
      ['Cook with care', 'AI can be wrong. It may miss an ingredient, name one wrongly, or suggest something that does not suit you. Always check labels, use-by dates and cooking temperatures yourself. If you have an allergy or a medical condition, do not rely on CookCan to keep you safe. Nutrition figures are estimates, not medical advice.'],
      ['Your account', 'Keep your sign-in to yourself. One account is for one person or household.'],
      ['Free scans and plans', 'New accounts get 3 free scans, each with its recipes. After that, and for typing ingredients without a scan, you need a plan: Cook gives 20 scans a month, Chef gives 100, and Atelier has no monthly limit. Unused scans do not carry over. Unlimited means reasonable personal use by one household: every account, on every plan, stops at about 40 cooks a day. Scans made by scripts, shared accounts or for resale are not personal use, and we may pause an account that does this. On a plan, typing ingredients never uses a scan.'],
      ['Subscriptions', 'Plans last 1 month, 6 months or 1 year and renew automatically at the price shown until you cancel. Payment is charged to your Apple Account. Cancel at least 24 hours before the end of the period in Settings, under your name, then Subscriptions. Apple handles refunds.'],
      ['Fair use', 'Do not resell CookCan, copy its content in bulk, try to break it, or use it to build a competing service.'],
      ['Your content', 'Your photos and lists stay yours. You let us use them only to give you results. You may cook, print and share the recipes for your own use.'],
      ['If something goes wrong', 'We work to keep CookCan running but cannot promise it will never stop or make mistakes. As far as the law allows, our liability is limited to what you paid us in the last 12 months. Nothing here takes away rights the law gives you as a consumer.'],
      ['Ending', 'You can stop at any time and delete your account in the You tab. We may close accounts that break these terms.'],
      ['Apple', 'Apple is not responsible for CookCan or its content. Apple\u2019s standard licence agreement for apps also applies, and Apple may enforce these terms.'],
      ['Contact', `Questions? Write to ${CONTACT}.`],
    ],
  },
};

export default function Legal() {
  const { t } = useTranslation();
  const { doc } = useLocalSearchParams<{ doc: string }>();
  const d = DOCS[doc === 'terms' ? 'terms' : 'privacy'];
  return (
    <Screen pad={false}>
      <ScrollView contentContainerStyle={{ padding: s.xxl, gap: s.xxl, paddingBottom: s.xxxl * 2 }}>
        {router.canGoBack() ? <IconBtn label={t('common.close')} onPress={() => router.back()}><X size={22} color={c.ink} /></IconBtn> : null}
        <View style={{ gap: s.xs }}><Headline poster={d.title} /><Txt v="caption" color={c.muted}>{d.updated}</Txt></View>
        {d.parts.map(([h, body]) => (
          <View key={h} style={{ gap: s.sm }}><Txt v="title" accessibilityRole="header">{h}</Txt><Txt style={{ lineHeight: 26 }}>{body}</Txt></View>
        ))}
      </ScrollView>
    </Screen>
  );
}
