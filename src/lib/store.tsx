import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, type ReactNode, use, useEffect, useMemo, useState } from 'react';

import { FREE_SCANS, type Ingredient, type Recipe } from './data';
import { supabase } from './supabase';

type Persisted = { signedIn: boolean; pro: boolean; scansUsed: number; saved: string[] };
type Cook = { photo: string | null; ingredients: Ingredient[]; basics: boolean; cuisine: string; diets: string[]; time: string; recipes: Recipe[] };
type Store = Persisted & Cook & {
  ready: boolean; canScan: boolean; scansLeft: number;
  set: (p: Partial<Persisted & Cook>) => void;
  toggleIngredient: (id: string) => void; addIngredient: (name: string) => void; toggleSaved: (id: string) => void;
  signOut: () => void;
};
const KEY = 'cookcan.v1';
const base: Persisted & Cook = { signedIn: false, pro: false, scansUsed: 0, saved: [], photo: null, ingredients: [], basics: true, cuisine: 'mediterranean', diets: [], time: '30', recipes: [] };
const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState(base);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    AsyncStorage.getItem(KEY).then((raw) => { if (raw) setState((s) => ({ ...s, ...(JSON.parse(raw) as Persisted) })); }).catch(() => {}).finally(() => setReady(true));
  }, []);
  // With real accounts, being signed in means holding a session; follow it as it starts, refreshes and ends.
  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => setState((s) => ({ ...s, signedIn: !!data.session })));
    const { data } = supabase.auth.onAuthStateChange((_event, session) => setState((s) => (session ? { ...s, signedIn: true } : { ...base })));
    return () => data.subscription.unsubscribe();
  }, []);
  useEffect(() => {
    if (!ready) return;
    const { signedIn, pro, scansUsed, saved } = state;
    AsyncStorage.setItem(KEY, JSON.stringify({ signedIn, pro, scansUsed, saved })).catch(() => {});
  }, [ready, state]);
  const value = useMemo<Store>(() => ({
    ...state, ready,
    canScan: state.pro || state.scansUsed < FREE_SCANS,
    scansLeft: Math.max(0, FREE_SCANS - state.scansUsed),
    set: (p) => setState((s) => ({ ...s, ...p })),
    toggleIngredient: (id) => setState((s) => ({ ...s, ingredients: s.ingredients.map((i) => (i.id === id ? { ...i, selected: !i.selected } : i)) })),
    addIngredient: (name) => setState((s) => {
      const id = name.trim().toLowerCase().replace(/\s+/g, '-');
      if (!id || s.ingredients.some((i) => i.id === id)) return s;
      return { ...s, ingredients: [...s.ingredients, { id, name: name.trim(), group: 'added', selected: true }] };
    }),
    toggleSaved: (id) => setState((s) => ({ ...s, saved: s.saved.includes(id) ? s.saved.filter((x) => x !== id) : [...s.saved, id] })),
    signOut: () => { supabase?.auth.signOut().catch(() => {}); setState({ ...base }); },
  }), [state, ready]);
  return <Ctx value={value}>{children}</Ctx>;
}
export function useStore() {
  const v = use(Ctx);
  if (!v) throw new Error('useStore outside StoreProvider');
  return v;
}
