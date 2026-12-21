import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';

const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const key = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

/** Null until the project's address and public key are set; the app then runs in review mode with sample sign-in. */
// During the web server render there is no window to keep a session in, so the client only exists in the browser and on the phone.
export const supabase = url && key && typeof window !== 'undefined'
  ? createClient(url, key, { auth: { storage: AsyncStorage, persistSession: true, autoRefreshToken: true, detectSessionInUrl: false } })
  : null;

export async function accessToken() {
  return (await supabase?.auth.getSession())?.data.session?.access_token ?? null;
}
