import { Redirect } from 'expo-router';

import { useStore } from '@/lib/store';

export default function Index() {
  const { signedIn, pro } = useStore();
  return <Redirect href={!signedIn ? '/welcome' : pro ? '/(tabs)' : '/unlock'} />;
}
