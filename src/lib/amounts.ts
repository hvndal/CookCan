const GLYPH: Record<string, number> = { '¼': 0.25, '½': 0.5, '¾': 0.75, '⅓': 1 / 3, '⅔': 2 / 3, '⅛': 0.125 };
const NICE: [number, string][] = [[0, ''], [0.25, '¼'], [1 / 3, '⅓'], [0.5, '½'], [2 / 3, '⅔'], [0.75, '¾'], [1, '']];
const NUM = /(\d+)\s+(\d+)\/(\d+)|(\d+)\/(\d+)|(\d+)?\s?([¼½¾⅓⅔⅛])|\d+(?:[.,]\d+)?/g;

function show(n: number, comma: boolean): string {
  // Grams and millilitres round to something a scale can show; spoons and cups to kitchen fractions.
  if (n >= 100) return String(Math.round(n / 5) * 5);
  if (n >= 20) return String(Math.round(n));
  const whole = Math.floor(n + 1e-6), rest = n - whole;
  const near = NICE.reduce((a, b) => (Math.abs(b[0] - rest) < Math.abs(a[0] - rest) ? b : a));
  if (near[0] === 1) return String(whole + 1);
  if (near[0] === 0 && whole === 0) return n.toFixed(1).replace('.', comma ? ',' : '.');
  return near[1] ? `${whole || ''}${near[1]}` : String(whole);
}

/**
 * "200 g" for 2 people becomes "300 g" for 3. Only the numbers change: words, and anything in brackets such as a tin's size, stay.
 * Amounts without a number ("to taste") come back as they were.
 */
export function scaleAmount(text: string, by: number): string {
  if (by === 1) return text;
  const cut = text.search(/[(（]/);
  const head = cut < 0 ? text : text.slice(0, cut), tail = cut < 0 ? '' : text.slice(cut);
  return head.replace(NUM, (m, w1, a1, b1, a2, b2, w3, g) => {
    const value = w1 ? Number(w1) + Number(a1) / Number(b1) : a2 ? Number(a2) / Number(b2) : g ? Number(w3 ?? 0) + GLYPH[g] : Number(m.replace(',', '.'));
    return Number.isFinite(value) && value > 0 ? show(value * by, m.includes(',')) : m;
  }) + tail;
}
