import { AiError, detectIngredients } from '@/server/ai';
import { accountsOn, spend } from '@/server/auth';

/** POST { image: base64, mimeType, locale } → { ingredients, usage } */
export async function POST(request: Request) {
  let undo: (() => Promise<unknown>) | null = null;
  try {
    // Cheap rejections first, so an unauthenticated caller cannot make the server buffer and parse a large body.
    if (accountsOn() && !request.headers.get('authorization')) return Response.json({ error: 'Sign in first' }, { status: 401 });
    if (Number(request.headers.get('content-length') ?? 0) > 8_000_000) return Response.json({ error: 'Photo too large' }, { status: 413 });
    const { image, mimeType = 'image/jpeg', locale = 'en' } = await request.json();
    if (typeof image !== 'string' || image.length < 100) return Response.json({ error: 'No photo' }, { status: 400 });
    if (image.length > 6_000_000) return Response.json({ error: 'Photo too large' }, { status: 413 });
    if (!/^image\/(jpeg|png|webp|heic|heif)$/.test(mimeType)) return Response.json({ error: 'Unsupported photo type' }, { status: 415 });
    const who = await spend(request, 'scan');
    if (!who.ok) return Response.json({ error: who.error, usage: who.usage }, { status: who.status });
    undo = who.refund;
    const ingredients = await detectIngredients({ base64: image, mimeType }, String(locale).slice(0, 12));
    // A photo with no food in it should not cost a scan.
    if (!ingredients.length) return Response.json({ ingredients, usage: (await who.refund()) ?? who.usage });
    return Response.json({ ingredients, usage: who.usage });
  } catch (e) {
    await undo?.().catch(() => {});
    return Response.json({ error: e instanceof AiError ? e.message : 'Scan failed' }, { status: e instanceof AiError ? e.status : 500 });
  }
}
