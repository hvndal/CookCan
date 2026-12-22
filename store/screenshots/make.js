// Makes the App Store screenshots for every language as one continuous 7920 x 2868 scene, then cuts it into six 1320 x 2868 images
// (1 to 3 are what search shows; 4 to 6 are optional), plus the 3:2 image for search results. HEADER=1 also makes the one wordless page header.
// Needs the web build running on :4173 without an API key (npx expo export -p web, then npx expo serve --port 4173). Usage: node store/screenshots/make.js [locale ...]
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const D = __dirname, R = path.join(D, '../..'); const C = JSON.parse(fs.readFileSync(D + '/captions.json'));
const uri = (f, t) => `data:${t};base64,${fs.readFileSync(f).toString('base64')}`;
const G = R + '/node_modules/@expo-google-fonts/source-serif-4';
const font = (dir) => { const f = fs.existsSync(dir) && fs.readdirSync(dir).find((x) => x.endsWith('.ttf')); return f ? uri(`${dir}/${f}`, 'font/ttf') : ''; };
const CJK = process.env.CJK_FONTS || '';
const base = fs.readFileSync(D + '/scene.html', 'utf8').replace('SERIF600', font(G + '/600SemiBold')).replace('SERIFIT', font(G + '/400Regular_Italic')).replace('JP600', font(CJK + '/noto-serif-jp/600SemiBold')).replace('KR600', font(CJK + '/noto-serif-kr/600SemiBold'));
const [raw, pan, caprese, pasta, curry] = ['raw', 'pan', 'caprese', 'pasta', 'curry'].map((n) => uri(`${D}/art/${n}.png`, 'image/png'));
const tick = '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>';
// Where the four foods really are in assets/textures/fridge.jpg, in the shape the server sends: top, left, bottom, right, 0 to 1000.
const BOX = [[255, 155, 310, 390], [470, 170, 545, 405], [318, 615, 350, 735], [240, 350, 360, 520]];
async function screens(b, k) {
  const m = C[k], x = await b.newContext({ viewport: { width: 393, height: 852 }, locale: m.app, deviceScaleFactor: 3 }), p = await x.newPage();
  // The iPhone's status bar takes the top 54 points; the browser has none, so the page is pushed down by that much.
  const top = (await b.newContext({ viewport: { width: 393, height: 822 }, locale: m.app, deviceScaleFactor: 3 }));
  const q = await top.newPage(); await x.close();
  const store = (extra) => JSON.stringify({ signedIn: true, onboarded: true, cuisine: 'mediterranean', diets: ['vegetarian'], time: '30', ...extra });
  await q.goto('http://localhost:4173/legal/terms'); await q.evaluate((s) => localStorage.setItem('cookcan.v1', s), store({})); await q.goto('http://localhost:4173/');
  await q.waitForTimeout(900);
  const words = JSON.parse(fs.readFileSync(D + '/words.json'))[k], demo = words.slice(0, 4), oz = k === 'en-US';
  const rec = (id, title, texture) => ({ id, title, texture, minutes: 25, kcal: 410, servings: 2, macros: '', ingredients: demo.map((n, i) => [n, (oz ? ['14 oz', '4', '7 oz', '3 oz'] : ['400 g', '4', '200 g', '100 g'])[i]]), steps: [m.step, m.step, m.step, m.step] });
  const shot = async (n) => { await q.waitForTimeout(500); return (await q.screenshot()).toString('base64'); };
  await q.route('**/api/scan', (r) => r.fulfill({ json: { usage: null, ingredients: demo.map((name, i) => ({ id: 'i' + i, name, group: 'fridge', selected: true, box: BOX[i] })) } }));
  await q.route('**/api/recipes', (r) => r.fulfill({ json: { recipes: [rec('r1', m.d[0], 'tomato'), rec('r2', m.d[1], 'herbs'), rec('r3', m.d[1], 'salad')] } }));
  // 1. the real scan flow, with the fridge photo chosen from Photos
  await q.goto('http://localhost:4173/cook/scan'); await q.waitForTimeout(900);
  const [chooser] = await Promise.all([q.waitForEvent('filechooser', { timeout: 8000 }), q.locator('[role=button]').nth(2).click()]); await chooser.setFiles(R + '/assets/textures/fridge.jpg');
  await q.waitForTimeout(3200);
  // The browser reports a screen reader, which adds a Continue button that sighted iPhone users never see.
  await q.evaluate(() => { const v = [...document.querySelectorAll('[role=button]')]; v.slice(1).forEach((e) => { e.style.visibility = 'hidden'; }); });
  const a = await shot();
  // 2. results
  await q.evaluate((s) => localStorage.setItem('cookcan.v1', s), store({ ingredients: demo.map((name, i) => ({ id: 'i' + i, name, group: 'fridge', selected: true })), saved: ['c1'], savedRecipes: [rec('c1', m.d[0], 'tomato')] }));
  await q.goto('http://localhost:4173/cook/fix?from=scan'); await q.waitForTimeout(500);
  await q.locator('input:visible').first().fill(demo.join(',')); await q.keyboard.press('Enter'); await q.waitForTimeout(500);
  const last = async () => { const v = q.locator('[role=button]:visible'); await v.nth(await v.count() - 1).click(); };
  await last(); await q.waitForTimeout(1300); await last(); await q.waitForTimeout(2800); const r = await shot();
  // 3. cooking
  await q.goto('http://localhost:4173/cook/cooking?id=c1'); await q.waitForTimeout(1500); const c = await shot();
  // 4. diets and foods to leave out, 5. the shopping list, 6. a recipe for eight instead of two
  await q.evaluate((s) => localStorage.setItem('cookcan.v1', s), store({ diets: ['vegetarian', 'glutenFree'], avoid: ['nuts'], saved: ['c1'], savedRecipes: [rec('c1', m.d[0], 'tomato')], list: [demo[3], demo[2], demo[0], demo[1]].map((name, i) => ({ id: 'l' + i, name, done: i === 3 })) }));
  await q.goto('http://localhost:4173/preferences'); await q.waitForTimeout(1200); const d = await shot();
  await q.goto('http://localhost:4173/list'); await q.waitForTimeout(1200); const e = await shot();
  await q.goto('http://localhost:4173/cook/recipe/c1'); await q.waitForTimeout(1200); await q.mouse.move(200, 500); await q.mouse.wheel(0, 330); await q.waitForTimeout(500);
  const plus = q.locator('[aria-live="polite"]').last().locator('xpath=following-sibling::*[1]');
  for (let i = 0; i < 6; i++) { await plus.click(); await q.waitForTimeout(80); }
  const f = await shot();
  await top.close(); return [a, r, c, d, e, f].map((s) => 'data:image/png;base64,' + s).concat([words]);
}
async function make(b, k) {
  const m = C[k], [a, r, c, d, e, f, demo] = await screens(b, k), cjk = k === 'ja' || k === 'ko';
  const p = await b.newPage({ viewport: { width: 7920, height: 2868 } }); await p.setContent(base);
  const phone = (i, src, top, dark) => `<div class="phone" style="left:${i * 1320 + 195}px"><div class="scr" style="background:${top}"><img src="${src}" style="top:122px">${i === 0 ? `<img src="${uri(R + '/assets/textures/fridge.jpg', 'image/jpeg')}" style="top:-60px;height:182px;object-fit:cover;object-position:top;filter:brightness(.55)">` : ''}<div class="bar" style="color:${dark ? '#fff' : '#2B1016'}"><span>9:41</span><svg width="150" height="44" viewBox="0 0 150 44" fill="currentColor"><rect x="0" y="26" width="9" height="14" rx="3"/><rect x="14" y="18" width="9" height="22" rx="3"/><rect x="28" y="10" width="9" height="30" rx="3"/><rect x="42" y="2" width="9" height="38" rx="3"/><rect x="72" y="4" width="66" height="34" rx="11" fill="none" stroke="currentColor" stroke-width="4"/><rect x="79" y="11" width="52" height="20" rx="5"/><rect x="142" y="15" width="6" height="12" rx="3"/></svg></div><div class="isl"></div></div></div>`;
  const pill = (t, x, y, rot) => `<div class="pill" style="left:${x}px;top:${y}px;transform:rotate(${rot}deg)"><i>${tick}</i>${t}</div>`;
  await p.evaluate(({ html, cjk, k }) => { document.documentElement.lang = k; document.body.style.setProperty('--cjk', k === 'ko' ? 'KR' : 'JP'); if (cjk) document.body.classList.add('cjk'); document.getElementById('r').innerHTML = html; }, { cjk, k, html:
    m.h.map((h, i) => `<div class="cap" style="left:${i * 1320}px"><div class="h">${h.replace('|', '<br>')}</div><div class="s">${m.s[i]}</div></div>`).join('')
    + phone(0, a, '#241a1b', true) + phone(1, r, '#FDFBF8', false) + phone(2, c, '#4A1024', true) + phone(3, d, '#FDFBF8', false) + phone(4, e, '#FDFBF8', false) + phone(5, f, '#FDFBF8', false)
    + `<img class="plate" src="${raw}" style="left:920px;top:2160px">` + `<img class="plate" src="${pan}" style="left:2240px;top:2160px">`
    + pill(demo[0], 1080, 1900, -5) + pill(demo[1], 1240, 2045, 4)
    + [caprese, pasta, curry].map((x, i) => `<img class="plate" src="${x}" style="left:${3560 + i * 1320}px;top:2160px">`).join('')
    + pill(demo[4], 3760, 1900, -4) + pill(demo[5], 3850, 2045, 3) + pill(demo[2], 5170, 1970, -4) + pill(demo[3], 6470, 1970, 4) });
  await p.evaluate(async () => {
    await document.fonts.ready; await Promise.all([...document.images].map((i) => i.decode().catch(() => {})));
    // Shrinks a caption that is too long for its frame, headline lines all by the same amount so they all match.
    const fit = (q, max) => { const v = [...document.querySelectorAll(q)]; const need = Math.min(1, ...v.map((e) => { const s = document.createRange(); s.selectNodeContents(e); return max / s.getBoundingClientRect().width; })); v.forEach((e) => { e.style.fontSize = parseFloat(getComputedStyle(e).fontSize) * need + 'px'; }); };
    fit('.h', 1160); fit('.s', 1180);
  });
  fs.mkdirSync(`${D}/${k}`, { recursive: true });
  // JPEG has no transparency, which App Store Connect requires.
  for (let i = 0; i < 6; i++) await p.screenshot({ path: `${D}/${k}/${i + 1}.jpg`, type: 'jpeg', quality: 92, clip: { x: i * 1320, y: 0, width: 1320, height: 2868 } });
  // The search image: 2880 x 1920, everything that matters inside Apple's safe area (627, 574, 1626 x 772), except the phone and pan, which may be cropped.
  await p.setViewportSize({ width: 2880, height: 1920 });
  await p.evaluate(({ html }) => { document.body.style.width = '2880px'; document.body.style.height = '1920px'; document.querySelector('.bg').remove(); document.getElementById('r').innerHTML = html; },
    { html: `<svg style="position:absolute;inset:0" viewBox="0 0 2880 1920"><path fill="#FADBE2" d="M0 1010C420 860 900 1010 1400 1130S2400 1040 2880 800V1920H0Z"/><path fill="#A12F4E" d="M0 1200C420 1050 900 1170 1400 1290S2400 1210 2880 990V1920H0Z"/></svg><div style="position:absolute;left:90px;top:330px;transform:scale(.8);transform-origin:0 0">${phone(0, a, '#241a1b', true).replace('left:195px', 'left:0;top:0')}</div><img class="plate" src="${pan}" style="left:1830px;top:980px;width:1080px;height:1080px"><div class="cap" style="left:930px;top:585px;width:1360px;padding:0;text-align:left"><div class="h" style="font-size:150px">${m.h[0].replace('|', '<br>')}</div><div class="s" style="font-size:66px">${m.h[1].replace('|', k === 'ja' ? '' : ' ')}</div></div>` });
  await p.evaluate(async () => { await Promise.all([...document.images].map((i) => i.decode().catch(() => {}))); for (const [q, max] of [['.h', 1300], ['.s', 1300]]) { const el = document.querySelector(q), g = document.createRange(); g.selectNodeContents(el); const w = g.getBoundingClientRect().width; if (w > max) el.style.fontSize = parseFloat(getComputedStyle(el).fontSize) * max / w + 'px'; } });
  await p.screenshot({ path: `${D}/${k}/search.jpg`, type: 'jpeg', quality: 92 });
  await p.close(); console.log('made', k);
}
/** The page header, 3840 x 1646 PNG. No words, so one file serves every language. The logo and both dishes' centres sit in the safe area (1097, 493, 1646 x 661). */
async function header(b) {
  const p = await b.newPage({ viewport: { width: 3840, height: 1646 } }); await p.setContent(base);
  await p.evaluate(({ html }) => { document.body.style.cssText = 'width:3840px;height:1646px;background:linear-gradient(100deg,#C43E60,#8E2743 45%,#4A1024)'; document.querySelector('.bg').remove(); document.getElementById('r').innerHTML = html; },
    { html: `<svg style="position:absolute;inset:0" viewBox="0 0 3840 1646"><path fill="#fff" fill-opacity=".07" d="M0 1000C500 720 900 760 1400 980S2500 1240 3000 940S3600 700 3840 800V1646H0Z"/><path fill="#1E0610" fill-opacity=".28" d="M0 1280C500 1020 900 1080 1400 1270S2500 1480 3000 1220S3600 1000 3840 1090V1646H0Z"/></svg>`
      + `<img class="plate" src="${raw}" style="left:-190px;top:250px;width:1340px;height:1340px"><img class="plate" src="${pan}" style="left:2690px;top:120px;width:1340px;height:1340px">`
      + `<img src="${uri(R + '/assets/brand/logo-lockup-trim.png', 'image/png')}" style="position:absolute;left:1390px;top:490px;width:1060px">` });
  await p.evaluate(() => Promise.all([...document.images].map((i) => i.decode())));
  await p.screenshot({ path: D + '/header.png' }); await p.close(); console.log('made header');
}
(async () => { const b = await chromium.launch(); if (process.env.HEADER) await header(b); const todo = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(C);
  const run = async () => { for (let k = todo.shift(); k; k = todo.shift()) await make(b, k).catch(() => make(b, k)).catch((e) => { console.log('FAILED', k, String(e).slice(0, 300)); process.exitCode = 1; }); };
  await Promise.all([run(), run(), run()]); await b.close(); })();
