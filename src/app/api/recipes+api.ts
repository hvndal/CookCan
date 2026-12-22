import { spend } from '@/server/auth';
import { AiError, suggestRecipes } from '@/server/ai';

const list = (v: unknown) => (Array.isArray(v) ? v.map(String).slice(0, 12) : []);

/** POST { ingredients, cuisine, diets, avoid, time, servings, basics, locale, metric } → { recipes } */
export async function POST(request: Request) {
  try {
    const b = await request.json();
    if (!Array.isArray(b.ingredients) || !b.ingredients.length) return Response.json({ error: 'No ingredients' }, { status: 400 });
    const who = await spend(request, 'recipes');
    if (!who.ok) return Response.json({ error: who.error }, { status: who.status });
    const recipes = await suggestRecipes({
      ingredients: b.ingredients.map(String), cuisine: String(b.cuisine ?? 'surprise'), diets: list(b.diets), avoid: list(b.avoid),
      time: String(b.time ?? 'any'), servings: Math.min(8, Math.max(1, Math.round(Number(b.servings) || 2))), basics: b.basics !== false, seen: list(b.seen), locale: String(b.locale ?? 'en').slice(0, 12), metric: b.metric !== false,
    });
    return Response.json({ recipes });
  } catch (e) {
    return Response.json({ error: e instanceof AiError ? e.message : 'Recipes failed' }, { status: e instanceof AiError ? e.status : 500 });
  }
}
