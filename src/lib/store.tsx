import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, type ReactNode, use, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AppState } from 'react-native';

import { syncPlan } from './billing';
import { FREE_SCANS, type Ingredient, type ListItem, monthKey, type Recipe, type TierKey, TIERS } from './data';
import { supabase } from './supabase';

/** Choices that carry over from one cook to the next. */
type Prefs = { cuisine: string; diets: string[]; avoid: string[]; time: string; servings: number; basics: boolean };
type Persisted = Prefs & {
  signedIn: boolean; owner: string | null; onboarded: boolean; pro: boolean; tier: TierKey | null; month: string; scansUsed: number;
  saved: string[]; savedRecipes: Recipe[]; unsaved: string[]; list: ListItem[]; cooked: number;
};
type Cook = { photo: string | null; ingredients: Ingredient[]; recipes: Recipe[] };
type State = Persisted & Cook;
type Store = State & {
  ready: boolean; canScan: boolean; scansLeft: number;
  /** Recipes from this session plus every saved recipe (persisted), de-duplicated by id. Read recipe lookups from here so saved dishes survive a relaunch. */
  allRecipes: Recipe[];
  set: (p: Partial<State>) => void;
  toggleIngredient: (id: string) => void; removeIngredient: (id: string) => void;
  /** Adds one ingredient, or several separated by commas or line breaks. */
  addIngredient: (names: string) => void;
  /** Accepts a recipe (preferred) or the id of a recipe in `recipes` or `savedRecipes`. */
  toggleSaved: (r: string | Recipe) => void;
  addToList: (names: string[]) => void; toggleListItem: (id: string) => void; clearDone: () => void;
  /** Reads the plan and scan count from the server, after giving Apple's current subscription a chance to register. */
  refresh: () => Promise<void>;
  signOut: () => void;
  /** After the account is deleted: nothing of the person stays on the phone. */
  wipe: () => void;
};
const KEY = 'cookcan.v1';
const base: State = {
  signedIn: false, owner: null, onboarded: false, pro: false, tier: null, month: monthKey(), scansUsed: 0, saved: [], savedRecipes: [], unsaved: [], list: [], cooked: 0,
  cuisine: 'mediterranean', diets: [], avoid: [], time: '30', servings: 2, basics: true, photo: null, ingredients: [], recipes: [],
};
/** Sign-out clears the session and the cook in progress. Saved dishes stay for the same person's return. */
const endSession = (s: State): State => ({ ...s, signedIn: false, photo: null, ingredients: [], recipes: [] });
/** Somebody signed in. If it is a different person from last time, the previous one's dishes, list and plan go; answers just given in onboarding stay. */
const begin = (id: string) => (s: State): State => {
  if (s.owner === id) return s.signedIn ? s : { ...s, signedIn: true };
  const clean = s.owner ? { pro: false, tier: null, scansUsed: 0, saved: [], savedRecipes: [], unsaved: [], list: [], cooked: 0 } : {};
  return { ...s, ...clean, signedIn: true, onboarded: true, owner: id };
};
const Ctx = createContext<Store | null>(null);
const idOf = (name: string) => name.trim().toLowerCase().replace(/\s+/g, '-');

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState(base);
  const [ready, setReady] = useState(false);
  const now = useRef(state);
  useEffect(() => { now.current = state; }, [state]);

  useEffect(() => {
    (async () => {
      const raw = await AsyncStorage.getItem(KEY).catch(() => null);
      let kept: Partial<Persisted> = {};
      try { kept = raw ? JSON.parse(raw) : {}; } catch {}
      // With real accounts, being signed in means holding a session. Both are read before the first screen, so neither flashes.
      const session = supabase ? (await supabase.auth.getSession().catch(() => null))?.data.session ?? null : null;
      setState((s) => {
        const next = { ...s, ...kept, ...(supabase ? { signedIn: !!session } : {}) };
        return session ? begin(session.user.id)(next) : next;
      });
      setReady(true);
    })();
  }, []);

  useEffect(() => {
    if (!supabase || !ready) return;
    // Only an explicit SIGNED_OUT ends the session; a refresh blip must not wipe anything.
    const { data } = supabase.auth.onAuthStateChange((event, session) => setState((s) => (session ? begin(session.user.id)(s) : event === 'SIGNED_OUT' ? endSession(s) : s)));
    return () => data.subscription.unsubscribe();
  }, [ready]);

  useEffect(() => {
    if (!ready) return;
    const { photo: _p, ingredients: _i, recipes: _r, ...keep } = state;
    AsyncStorage.setItem(KEY, JSON.stringify(keep)).catch(() => {});
  }, [ready, state]);

  const refresh = useCallback(async () => {
    if (!supabase || !now.current.signedIn) return;
    const read = async () => {
      const { data } = await supabase!.rpc('my_usage');
      return data as { pro: boolean; tier: TierKey | null; scansUsed: number } | null;
    };
    const keep = (d: Awaited<ReturnType<typeof read>>) => { if (d) setState((s) => ({ ...s, pro: !!d.pro, tier: d.tier ?? null, scansUsed: Number(d.scansUsed) || 0, month: monthKey() })); };
    try {
      const have = await read();
      if (have?.pro) keep(have);
      // A plan that looks over may simply have renewed: ask Apple before showing a subscriber the free version.
      if (have) keep((await syncPlan(have.tier)) ? await read() : have);
    } catch { /* offline: what the phone remembers stands until the next try */ }
  }, []);

  /** Two-way sync of saved dishes: removals first, then what this phone has, then everything the account has. */
  const syncSaved = useCallback(async () => {
    if (!supabase || !now.current.signedIn) return;
    const { unsaved, savedRecipes } = now.current;
    try {
      const table = () => supabase!.from('saved_recipes');
      if (unsaved.length) { const { error } = await table().delete().in('id', unsaved); if (error) return; }
      if (savedRecipes.length) await table().upsert(savedRecipes.map((r) => ({ id: r.id, recipe: r })), { onConflict: 'user_id,id', ignoreDuplicates: true });
      const { data, error } = await table().select('id, recipe').order('saved_at', { ascending: true }).limit(500);
      if (error || !data) return;
      setState((s) => {
        const gone = new Set(s.unsaved.filter((x) => !unsaved.includes(x)));
        const extra = data.filter((d) => !s.saved.includes(d.id) && !gone.has(d.id));
        return { ...s, unsaved: [...gone], saved: [...s.saved, ...extra.map((d) => d.id as string)], savedRecipes: [...s.savedRecipes, ...extra.map((d) => d.recipe as Recipe)] };
      });
    } catch { /* offline: tried again next time the app opens */ }
  }, []);

  // On sign-in, and each time the app comes back to the front.
  const { signedIn, owner } = state;
  useEffect(() => {
    if (!ready || !signedIn || !supabase) return;
    const go = () => { refresh(); syncSaved(); };
    const id = setTimeout(go, 0);
    const sub = AppState.addEventListener('change', (s) => { if (s === 'active') go(); });
    return () => { clearTimeout(id); sub.remove(); };
  }, [ready, signedIn, owner, refresh, syncSaved]);

  const value = useMemo<Store>(() => {
    // Paid plans count scans per calendar month: a new month starts the count again.
    const used = state.pro && state.month !== monthKey() ? 0 : state.scansUsed;
    const cap = !state.pro ? FREE_SCANS : state.tier ? TIERS[state.tier].scans : null; // null = unlimited
    const scansLeft = cap === null ? Infinity : Math.max(0, cap - used);
    return {
      ...state, ready, scansUsed: used, scansLeft, canScan: scansLeft > 0, refresh,
      allRecipes: [...state.recipes, ...state.savedRecipes.filter((q) => !state.recipes.some((x) => x.id === q.id))],
      set: (p) => setState((s) => ({ ...s, ...p })),
      toggleIngredient: (id) => setState((s) => ({ ...s, ingredients: s.ingredients.map((i) => (i.id === id ? { ...i, selected: !i.selected } : i)) })),
      removeIngredient: (id) => setState((s) => ({ ...s, ingredients: s.ingredients.filter((i) => i.id !== id) })),
      addIngredient: (names) => setState((s) => {
        const next = [...s.ingredients];
        for (const part of names.split(/[,;\n\u3001\uFF0C]+/)) {
          const name = part.trim().slice(0, 40), id = idOf(name);
          if (!id) continue;
          const at = next.findIndex((i) => i.id === id || idOf(i.name) === id);
          if (at >= 0) next[at] = { ...next[at], selected: true }; else next.push({ id, name, group: 'added', selected: true });
        }
        return { ...s, ingredients: next.slice(0, 40) };
      }),
      toggleSaved: (arg) => {
        const id = typeof arg === 'string' ? arg : arg.id;
        const was = state.saved.includes(id);
        const recipe = typeof arg === 'string' ? state.recipes.find((q) => q.id === id) ?? state.savedRecipes.find((q) => q.id === id) : arg;
        // Keep the full recipe next to its id: generated recipes are not persisted, so the id alone would orphan after a relaunch.
        setState((s) => (was
          ? { ...s, saved: s.saved.filter((x) => x !== id), savedRecipes: s.savedRecipes.filter((q) => q.id !== id), unsaved: supabase ? [...s.unsaved.filter((x) => x !== id), id] : s.unsaved }
          : { ...s, saved: [...s.saved.filter((x) => x !== id), id], savedRecipes: recipe ? [...s.savedRecipes.filter((q) => q.id !== id), recipe] : s.savedRecipes, unsaved: s.unsaved.filter((x) => x !== id) }));
        setTimeout(syncSaved, 600);
      },
      addToList: (names) => setState((s) => {
        const next = [...s.list];
        for (const part of names) {
          const name = part.trim().slice(0, 60), id = idOf(name);
          if (!id) continue;
          const at = next.findIndex((i) => i.id === id);
          if (at >= 0) next[at] = { ...next[at], done: false }; else next.push({ id, name, done: false });
        }
        return { ...s, list: next };
      }),
      toggleListItem: (id) => setState((s) => ({ ...s, list: s.list.map((i) => (i.id === id ? { ...i, done: !i.done } : i)) })),
      clearDone: () => setState((s) => ({ ...s, list: s.list.filter((i) => !i.done) })),
      signOut: () => { supabase?.auth.signOut({ scope: 'local' }).catch(() => {}); setState(endSession); },
      wipe: () => { supabase?.auth.signOut({ scope: 'local' }).catch(() => {}); setState(base); },
    };
  }, [state, ready, refresh, syncSaved]);
  return <Ctx value={value}>{children}</Ctx>;
}
export function useStore() {
  const v = use(Ctx);
  if (!v) throw new Error('useStore outside StoreProvider');
  return v;
}
