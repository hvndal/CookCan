import { useTranslation } from 'react-i18next';
import { Alert } from 'react-native';

import { useStore } from '@/lib/store';
import { supabase } from '@/lib/supabase';

/** Asks, then deletes the account. Offered in the You tab and on the plan screen, so it is reachable without a plan too. */
export function useErase() {
  const { t } = useTranslation();
  const { wipe } = useStore();
  return () => Alert.alert(t('you.delete'), t('you.deleteBody'), [
    { text: t('common.cancel'), style: 'cancel' },
    { text: t('you.delete'), style: 'destructive', onPress: async () => {
      try {
        const out = await supabase?.rpc('delete_account');
        if (out?.error) Alert.alert(t('common.failed')); else wipe();
      } catch { Alert.alert(t('common.failed')); }
    } },
  ]);
}
