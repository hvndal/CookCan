export const FREE_SCANS = 3;
export const PRICE = { monthly: '$7.99', once: '$49.99' };
export const CUISINES = ['surprise', 'mediterranean', 'french', 'italian', 'mexican', 'indian', 'japanese', 'chinese', 'thai', 'middleEastern', 'korean', 'greek'] as const;
export const DIETS = ['keto', 'vegetarian', 'vegan', 'glutenFree', 'dairyFree', 'highProtein', 'lowCarb', 'halal'] as const;
export const TIMES = ['15', '30', '45', 'any'] as const;
export const TEXTURES = {
  tomato: require('@/assets/textures/tomato.jpg'),
  lemon: require('@/assets/textures/lemon.jpg'),
  olive: require('@/assets/textures/olive.jpg'),
  herbs: require('@/assets/textures/herbs.jpg'),
} as const;
export type Texture = keyof typeof TEXTURES;
export type Ingredient = { id: string; name: string; group: 'fresh' | 'fridge' | 'added'; selected: boolean };
export type Recipe = {
  id: string; title: string; minutes: number; kcal: number; servings: number; texture: Texture;
  missing?: string; macros: string; ingredients: [string, string][]; steps: string[];
};
