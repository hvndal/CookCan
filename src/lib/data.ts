export const FREE_SCANS = 3;
/** Subscription products only (no one-time purchase). Ids must match App Store Connect when StoreKit is wired in. */
/** Subscription tiers. `scans` is per month (null = unlimited, still behind the server's daily fair-use ceiling). Names are brand names, not translated. */
export const TIERS = {
  cook: { name: 'Cook', scans: 20 },
  chef: { name: 'Chef', scans: 100 },
  atelier: { name: 'Atelier', scans: null },
} as const satisfies Record<string, { name: string; scans: number | null }>;
export type TierKey = keyof typeof TIERS;
export const TIER_ORDER: TierKey[] = ['cook', 'chef', 'atelier'];
export type PlanKey = 'monthly' | 'sixMonth' | 'yearly';
export const PLAN_ORDER: PlanKey[] = ['monthly', 'sixMonth', 'yearly'];
/** Longer commitments are cheaper per month: about 17% off for 6 months and 37% off for a year. */
export const PERIODS = { monthly: { months: 1 }, sixMonth: { months: 6, save: 17 }, yearly: { months: 12, save: 37 } } as const satisfies Record<PlanKey, { months: number; save?: number }>;
export const PRICES: Record<TierKey, Record<PlanKey, { price: string; perMonth: string }>> = {
  cook: { monthly: { price: '$7.99', perMonth: '$7.99' }, sixMonth: { price: '$39.99', perMonth: '$6.67' }, yearly: { price: '$59.99', perMonth: '$5.00' } },
  chef: { monthly: { price: '$19.99', perMonth: '$19.99' }, sixMonth: { price: '$99.99', perMonth: '$16.67' }, yearly: { price: '$149.99', perMonth: '$12.50' } },
  atelier: { monthly: { price: '$49.99', perMonth: '$49.99' }, sixMonth: { price: '$249.99', perMonth: '$41.67' }, yearly: { price: '$379.99', perMonth: '$31.67' } },
};
/** App Store product ids, one per tier and period: cookcan.chef.yearly, and so on. */
export const productId = (tier: TierKey, plan: PlanKey) => `cookcan.${tier}.${plan}`;
/** Scan counts reset each calendar month. */
export const monthKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
/** Placeholder legal pages: replace with the live URLs before App Store submission. */
export const LEGAL = { terms: 'https://cookcan.app/terms', privacy: 'https://cookcan.app/privacy' } as const;
export const CUISINES = ['surprise', 'mediterranean', 'french', 'italian', 'mexican', 'indian', 'japanese', 'chinese', 'thai', 'middleEastern', 'korean', 'greek'] as const;
export const DIETS = ['keto', 'vegetarian', 'vegan', 'glutenFree', 'dairyFree', 'highProtein', 'lowCarb', 'halal'] as const;
export const TIMES = ['15', '30', '45', 'any'] as const;
/** Dish photography (Adobe Stock). The API field is still called `texture`; each key is the mood of a dish. */
export const TEXTURES = {
  tomato: require('@/assets/photos/shakshuka.jpg'),
  lemon: require('@/assets/photos/fish.jpg'),
  olive: require('@/assets/photos/ratatouille.jpg'),
  herbs: require('@/assets/photos/caprese.jpg'),
  pasta: require('@/assets/photos/pasta.jpg'),
  toast: require('@/assets/photos/bruschetta.jpg'),
  salad: require('@/assets/photos/salad.jpg'),
  pantry: require('@/assets/photos/pantry.jpg'),
} as const;
export type Texture = keyof typeof TEXTURES;
/** One 4:5 photo per cuisine for the picker (Adobe Stock). */
export const CUISINE_PHOTOS = {
  surprise: require('@/assets/cuisine/surprise.jpg'), mediterranean: require('@/assets/cuisine/mediterranean.jpg'), french: require('@/assets/cuisine/french.jpg'),
  italian: require('@/assets/cuisine/italian.jpg'), mexican: require('@/assets/cuisine/mexican.jpg'), indian: require('@/assets/cuisine/indian.jpg'),
  japanese: require('@/assets/cuisine/japanese.jpg'), chinese: require('@/assets/cuisine/chinese.jpg'), thai: require('@/assets/cuisine/thai.jpg'),
  middleEastern: require('@/assets/cuisine/middleEastern.jpg'), korean: require('@/assets/cuisine/korean.jpg'), greek: require('@/assets/cuisine/greek.jpg'),
} as const;
export type Ingredient = { id: string; name: string; group: 'fresh' | 'fridge' | 'added'; selected: boolean };
export type Recipe = {
  id: string; title: string; minutes: number; kcal: number; servings: number; texture: Texture;
  missing?: string; macros: string; ingredients: [string, string][]; steps: string[];
};

/**
 * One photo per dish within a result set. Each recipe keeps the photo its own `texture` names; if an earlier
 * dish already took it, it falls to the next unused dish photo, then to the cuisine plates. Deterministic for a
 * given ordered list, so a card and its recipe screen agree as long as both pass the same list.
 * Honest limit: there are 8 dish photos plus 12 cuisine plates, so only the first 20 dishes of a set are unique,
 * and a reused photo is still a stock shot, not the dish itself (per-dish plates need generated art).
 */
const OVERFLOW = Object.values(CUISINE_PHOTOS) as number[];
export function dishPhotos(recipes: readonly Pick<Recipe, 'id' | 'texture'>[]): Record<string, number> {
  const used = new Set<number>();
  const out: Record<string, number> = {};
  const pool = [...(Object.values(TEXTURES) as number[]), ...OVERFLOW];
  for (const x of recipes) {
    const own = TEXTURES[x.texture] as number;
    const pick = !used.has(own) ? own : (pool.find((p) => !used.has(p)) ?? own);
    used.add(pick);
    out[x.id] = pick;
  }
  return out;
}
