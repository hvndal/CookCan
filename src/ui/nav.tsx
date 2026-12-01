import { router } from 'expo-router';
import { ChevronLeft } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { I18nManager, View } from 'react-native';

import { IconBtn, Row, Txt } from './kit';
import { c } from './theme';

export function Nav({ step, right, back = 'Back' }: { step?: string; right?: ReactNode; back?: string }) {
  return (
    <Row between style={{ minHeight: 44 }}>
      <IconBtn label={back} onPress={() => router.back()}><ChevronLeft size={22} color={c.ink} style={{ transform: [{ scaleX: I18nManager.isRTL ? -1 : 1 }] }} /></IconBtn>
      {step ? <Txt v="eyebrow" color={c.muted}>{step}</Txt> : null}
      {right ?? <View style={{ width: 44 }} />}
    </Row>
  );
}
