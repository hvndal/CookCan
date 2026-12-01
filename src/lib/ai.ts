import type { Ingredient, Recipe } from './data';

/**
 * The only door to the model. Today it returns sample data so the app can be built and reviewed.
 * It will call our own server (which holds the Gemini key, checks sign-in and purchase, and enforces
 * the free-scan count and the anti-abuse ceiling). The key must never ship inside the app.
 */
const wait = (ms: number) => new Promise((res) => setTimeout(res, ms));

export async function detectIngredients(_photoUri: string | null): Promise<Ingredient[]> {
  await wait(1400);
  const mk = (name: string, group: Ingredient['group'], selected = true): Ingredient => ({ id: name.toLowerCase().replace(/\s+/g, '-'), name, group, selected });
  return [
    mk('Tomatoes', 'fresh'), mk('Spinach', 'fresh'), mk('Zucchini', 'fresh'), mk('Lemons', 'fresh'), mk('Garlic', 'fresh'),
    mk('Eggs', 'fridge'), mk('Feta', 'fridge'), mk('Salmon', 'fridge'), mk('Greek yogurt', 'fridge', false), mk('Olives', 'fridge', false),
  ];
}

export async function suggestRecipes(_input: { ingredients: string[]; cuisine: string; diets: string[]; time: string; locale: string }): Promise<Recipe[]> {
  await wait(1200);
  return [
    { id: 'baked-feta-eggs', title: 'Baked Feta and Tomato Eggs', minutes: 25, kcal: 410, servings: 2, texture: 'tomato', macros: '8 g net carbs, 24 g protein, 31 g fat',
      ingredients: [['Eggs', '4'], ['Feta', '7 oz'], ['Cherry tomatoes', '2 cups'], ['Spinach', '2 handfuls'], ['Garlic', '2 cloves'], ['Olive oil, salt, pepper', 'Basics']],
      steps: ['Heat the oven to 400°F. Tip the tomatoes and garlic into a baking dish with a good glug of olive oil.', 'Nestle the feta in the middle and roast for 15 minutes, until the tomatoes burst.', 'Stir in the spinach, make four wells and crack in the eggs.', 'Bake 6 to 8 minutes more, until the whites are just set. Season and serve from the dish.'] },
    { id: 'lemon-salmon', title: 'Lemon Garlic Salmon with Spinach', minutes: 20, kcal: 480, servings: 2, texture: 'lemon', macros: '5 g net carbs, 36 g protein, 34 g fat',
      ingredients: [['Salmon', '2 fillets'], ['Lemons', '1'], ['Garlic', '3 cloves'], ['Spinach', '4 handfuls'], ['Olive oil, salt, pepper', 'Basics']],
      steps: ['Pat the salmon dry and season well.', 'Sear skin-side down in olive oil for 4 minutes, then turn.', 'Add the garlic and lemon slices; cook 3 minutes more.', 'Wilt the spinach in the pan juices and serve under the fish.'] },
    { id: 'zucchini-ribbons', title: 'Zucchini Ribbons with Feta and Lemon', minutes: 15, kcal: 290, servings: 2, texture: 'herbs', missing: 'pine nuts', macros: '9 g net carbs, 12 g protein, 22 g fat',
      ingredients: [['Zucchini', '2'], ['Feta', '3 oz'], ['Lemons', '1'], ['Pine nuts', '2 tbsp'], ['Olive oil, salt, pepper', 'Basics']],
      steps: ['Peel the zucchini into long ribbons.', 'Toast the pine nuts until golden.', 'Dress the ribbons with lemon juice and olive oil.', 'Crumble over the feta and scatter the pine nuts.'] },
    { id: 'egg-lemon-soup', title: 'Greek Egg and Lemon Soup', minutes: 30, kcal: 320, servings: 2, texture: 'olive', missing: 'chicken stock', macros: '6 g net carbs, 18 g protein, 20 g fat',
      ingredients: [['Eggs', '3'], ['Lemons', '2'], ['Chicken stock', '4 cups'], ['Spinach', '2 handfuls'], ['Salt, pepper', 'Basics']],
      steps: ['Bring the stock to a gentle simmer.', 'Whisk the eggs with the lemon juice until frothy.', 'Ladle in hot stock slowly, whisking all the time.', 'Return to the pan with the spinach and warm through without boiling.'] },
  ];
}
