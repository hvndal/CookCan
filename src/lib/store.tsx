import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, type ReactNode, use, useEffect, useMemo, useState } from 'react';

import { FREE_SCANS, type Ingredient, monthKey, type Recipe, type TierKey, TIERS } from './data';
import { supabase } from './supabase';

type Persisted = { signedIn: boolean; pro: boolean; tier: TierKey | null; month: string; scansUsed: number; saved: string[]; savedRecipes: Recipe[] };
type Cook = { photo: string | null; ingredients: Ingredient[]; basics: boolean; cuisine: string; diets: string[]; time: string; recipes: Recipe[] };
type Store = Persisted & Cook & {
  ready: boolean; canScan: boolean; scansLeft: number;
  /** Recipes from this session plus every saved recipe (persisted), de-duplicated by id. Read recipe lookups from here so saved dishes survive a relaunch. */
  allRecipes: Recipe[];
  set: (p: Partial<Persisted & Cook>) => void;
  toggleIngredient: (id: string) => void; addIngredient: (name: string) => void;
  /** Accepts a recipe (preferred) or the id of a recipe in `recipes` or `savedRecipes`. */
  toggleSaved: (r: string | Recipe) => void;
  signOut: () => void;
};
const KEY = 'cookcan.v1';
const base: Persisted & Cook = { signedIn: false, pro: false, tier: null, month: monthKey(), scansUsed: 0, saved: [], savedRecipes: [], photo: null, ingredients: [], basics: true, cuisine: 'mediterranean', diets: [], time: '30', recipes: [] };
/** Sign-out clears the session and the cook in progress, never the saved dishes, Pro flag or scan count. */
const endSession = (s: Persisted & Cook): Persisted & Cook => ({ ...s, signedIn: false, photo: null, ingredients: [], recipes: [] });
const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState(base);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    AsyncStorage.getItem(KEY).then((raw) => { if (raw) setState((s) => ({ ...s, ...(JSON.parse(raw) as Partial<Persisted>) })); }).catch(() => {}).finally(() => setReady(true));
  }, []);
  // With real accounts, being signed in means holding a session; follow it as it starts, refreshes and ends.
  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => setState((s) => ({ ...s, signedIn: !!data.session })));
    // Only an explicit SIGNED_OUT ends the session; a sessionless INITIAL_SESSION or refresh blip must not wipe saved dishes or scan counts.
    const { data } = supabase.auth.onAuthStateChange((event, session) => setState((s) => (session ? { ...s, signedIn: true } : event === 'SIGNED_OUT' ? endSession(s) : s)));
    return () => data.subscription.unsubscribe();
  }, []);
  useEffect(() => {
    if (!ready) return;
    const { signedIn, pro, tier, month, scansUsed, saved, savedRecipes } = state;
    AsyncStorage.setItem(KEY, JSON.stringify({ signedIn, pro, tier, month, scansUsed, saved, savedRecipes })).catch(() => {});
  }, [ready, state]);
  const value = useMemo<Store>(() => {
    // Paid plans count scans per calendar month: a new month starts the count again.
    const used = state.pro && state.month !== monthKey() ? 0 : state.scansUsed;
    const cap = !state.pro ? FREE_SCANS : state.tier ? TIERS[state.tier].scans : null; // null = unlimited
    const scansLeft = cap === null ? Infinity : Math.max(0, cap - used);
    return {
    ...state, ready, scansUsed: used,
    allRecipes: [...state.recipes, ...state.savedRecipes.filter((q) => !state.recipes.some((x) => x.id === q.id))],
    canScan: scansLeft > 0,
    scansLeft,
    set: (p) => setState((s) => ({ ...s, ...p })),
    toggleIngredient: (id) => setState((s) => ({ ...s, ingredients: s.ingredients.map((i) => (i.id === id ? { ...i, selected: !i.selected } : i)) })),
    addIngredient: (name) => setState((s) => {
      const id = name.trim().toLowerCase().replace(/\s+/g, '-');
      if (!id || s.ingredients.some((i) => i.id === id)) return s;
      return { ...s, ingredients: [...s.ingredients, { id, name: name.trim(), group: 'added', selected: true }] };
    }),
    toggleSaved: (arg) => setState((s) => {
      const id = typeof arg === 'string' ? arg : arg.id;
      if (s.saved.includes(id)) return { ...s, saved: s.saved.filter((x) => x !== id), savedRecipes: s.savedRecipes.filter((q) => q.id !== id) };
      // Keep the full recipe next to its id: generated recipes are not persisted, so the id alone would orphan after a relaunch.
      const recipe = typeof arg === 'string' ? s.recipes.find((q) => q.id === id) ?? s.savedRecipes.find((q) => q.id === id) : arg;
      return { ...s, saved: [...s.saved, id], savedRecipes: recipe ? [...s.savedRecipes.filter((q) => q.id !== id), recipe] : s.savedRecipes };
    }),
    signOut: () => { supabase?.auth.signOut().catch(() => {}); setState(endSession); },
  }; }, [state, ready]);
  return <Ctx value={value}>{children}</Ctx>;
}
export function useStore() {
  const v = use(Ctx);
  if (!v) throw new Error('useStore outside StoreProvider');
  return v;
}
