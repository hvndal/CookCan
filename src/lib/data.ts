export const FREE_SCANS = 3;
export const PRICE = { monthly: '$7.99', once: '$49.99' };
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
