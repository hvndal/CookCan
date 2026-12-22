export const FREE_SCANS = 3;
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
export const MONTHS: Record<PlanKey, number> = { monthly: 1, sixMonth: 6, yearly: 12 };
/** US prices, shown only while developing or on the web. On a phone every price comes from the App Store, in the person's own currency. */
export const US_PRICES: Record<TierKey, Record<PlanKey, number>> = {
  cook: { monthly: 7.99, sixMonth: 39.99, yearly: 59.99 },
  chef: { monthly: 19.99, sixMonth: 99.99, yearly: 149.99 },
  atelier: { monthly: 49.99, sixMonth: 249.99, yearly: 379.99 },
};
/** App Store product ids, one per tier and period: cookcan.chef.yearly, and so on. */
export const productId = (tier: TierKey, plan: PlanKey) => `cookcan.${tier}.${plan}`;
/** Scan counts reset each calendar month. */
export const monthKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
/** Shown under Help and in the legal pages. Set EXPO_PUBLIC_SUPPORT_EMAIL before release. */
export const SUPPORT_EMAIL = process.env.EXPO_PUBLIC_SUPPORT_EMAIL || null;
export const CUISINES = ['surprise', 'mediterranean', 'french', 'italian', 'mexican', 'indian', 'japanese', 'chinese', 'thai', 'middleEastern', 'korean', 'greek'] as const;
export const DIETS = ['keto', 'carnivore', 'vegetarian', 'vegan', 'pescatarian', 'paleo', 'glutenFree', 'dairyFree', 'highProtein', 'lowCarb', 'lowSodium', 'halal', 'kosher'] as const;
/** These answer the same question (how much meat?), so choosing one lets go of the others. */
const ONE_OF = ['carnivore', 'vegetarian', 'vegan', 'pescatarian'];
export const flipDiet = (list: string[], k: string) => (list.includes(k) ? list.filter((x) => x !== k) : [...list.filter((x) => !(ONE_OF.includes(k) && ONE_OF.includes(x))), k]);
/** Things to keep out of every recipe: common allergens the diets above do not already cover, plus two everyday requests. */
export const AVOIDS = ['nuts', 'eggs', 'fish', 'shellfish', 'soy', 'sesame', 'pork', 'alcohol'] as const;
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
export type ListItem = { id: string; name: string; done: boolean };
/** `box` is where the food sits in the photo: top, left, bottom, right, each 0 to 1000. Absent for typed ingredients. */
export type Ingredient = { id: string; name: string; group: 'fresh' | 'fridge' | 'added'; selected: boolean; box?: [number, number, number, number] };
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
