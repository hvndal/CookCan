import { spend } from '@/server/auth';
import { AiError, detectIngredients } from '@/server/gemini';

/** POST { image: base64, mimeType, locale } → { ingredients } */
export async function POST(request: Request) {
  try {
    // Cheap rejections first, so an unauthenticated caller cannot make the server buffer and parse a large body.
    const accounts = !!process.env.EXPO_PUBLIC_SUPABASE_URL && !!process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;
    if (accounts && !request.headers.get('authorization')) return Response.json({ error: 'Sign in first' }, { status: 401 });
    if (Number(request.headers.get('content-length') ?? 0) > 8_000_000) return Response.json({ error: 'Photo too large' }, { status: 413 });
    const { image, mimeType = 'image/jpeg', locale = 'en' } = await request.json();
    if (typeof image !== 'string' || image.length < 100) return Response.json({ error: 'No photo' }, { status: 400 });
    if (image.length > 6_000_000) return Response.json({ error: 'Photo too large' }, { status: 413 });
    if (!/^image\/(jpeg|png|webp|heic|heif)$/.test(mimeType)) return Response.json({ error: 'Unsupported photo type' }, { status: 415 });
    const who = await spend(request, 'scan');
    if (!who.ok) return Response.json({ error: who.error, usage: who.usage }, { status: who.status });
    return Response.json({ ingredients: await detectIngredients({ base64: image, mimeType }, String(locale).slice(0, 12)), usage: who.usage });
  } catch (e) {
    return Response.json({ error: e instanceof AiError ? e.message : 'Scan failed' }, { status: e instanceof AiError ? e.status : 500 });
  }
}
