#!/usr/bin/env python3
"""Builds the CookCan design audit.

Outputs (next to this file):
  DESIGN-FIX-PROMPT.md        paste-ready prompt for a coding agent or designer (committed)
  CookCan-design-audit.pdf    the evidence: reference screens, our screens, findings, prompt (not committed: it
                              contains other companies' App Store images)

Usage:  python3 build_audit.py --ours DIR_WITH_OUR_SCREENSHOTS
Reference screenshots are fetched from Apple's public lookup API into .cache/ (ignored by git).
Our screenshots: 1welcome 2home 3scan 4pick 5mood 6results 7recipe .png at 393x852.
"""
import argparse, io, json, re, time, urllib.request
from pathlib import Path

from PIL import Image
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import cm
from reportlab.platypus import Image as RLImage, KeepTogether, PageBreak, Paragraph, SimpleDocTemplate, Spacer, Table, TableStyle

HERE = Path(__file__).parent
CACHE = HERE / '.cache'

# (name, tier, App Store id). Tier is my own grouping: indie = solo or tiny studio, premium = large publisher or well-funded.
APPS = [
    ('Mela', 'indie', 1548466041), ('Paprika 4', 'indie', 1303222868), ('Crouton', 'indie', 1461650987),
    ('Flavorish', 'indie', 6478546136), ('Plan to Eat', 'indie', 1215348056), ('NYT Cooking', 'premium', 911422904),
    ('Kitchen Stories', 'premium', 771068291), ('Samsung Food', 'premium', 1133637674), ('Tasty', 'premium', 1217456898),
    ('SuperCook', 'ingredient-first (closest to us)', 1477747816),
]

NOTES = {
    'Mela': 'Bookish serif titles in ink, cut-out hero photo, thumbnail rows with two-line serif titles. Cooking mode dims every step except the current one ("Focus on the essentials"). Calendar and groceries are plain lists.',
    'Paprika 4': 'Utility first: segmented Ingredients / Directions, struck-through ingredients while cooking, grocery list grouped by aisle with counts. Red appears only on controls and the selected state, never on headings.',
    'Crouton': 'Inline timers float over the step you are on; temperatures, times and ingredients are highlighted inside the step text; hands-free mode with two huge back / next buttons. Marketing claims an Apple Design Award for interaction.',
    'Flavorish': 'One heavy black headline per screen, photo mosaics for collections, social-media sources shown as badges. Very little colour: the food supplies it.',
    'Plan to Eat': 'Floating pill tab bar, single teal accent, calendar with colour-coded meals, one-tap Plan and Start Cooking buttons under the hero photo.',
    'NYT Cooking': 'Large photographs, serif headlines in near-black, byline and yield/time as quiet metadata, pastel tag pills for categories. Red is the brand, not the type colour. (Older device frames: this is dated marketing art.)',
    'Kitchen Stories': 'Warm cream page, big serif-style heading with ONE accent word ("every day" in orange), organic blob-shaped photo masks, rounded photo grid with creator avatars, yellow badge for the promise.',
    'Samsung Food': 'Single orange accent with large circular colour arcs behind content, pill tabs (Plan / For you / Queue), list rows with photo thumbnails and check controls, personalised recommendations.',
    'Tasty': 'Playful stickers around the phone, trending photo grid, an AI chat helper, community feed. Loud, but the photography still leads. (Older device frames.)',
    'SuperCook': 'The same idea as ours: pantry by category with counts, voice input, and the hook "You can make 18,071 recipes with your 73 ingredients", plus "If you had milk / sugar / carrot" near-miss rows. Dated look, strong logic. (Older device frames.)',
}

FINDINGS = [
    dict(
        id='A', title='Typography: three unrelated voices, and the red one shouts',
        evidence='NYT Cooking, Mela and Kitchen Stories all set recipe titles in a serif in near-black. Kitchen Stories puts colour on one word only. Paprika, Plan to Eat and Samsung Food use red/teal/orange on controls and selected states, not on headings. In the screens I could see, none sets in-app headlines as condensed all caps in a brand colour.',
        problem='We use Anton (condensed, all caps, tomato red #D4382C) for every title, Cormorant italic for lead-ins, and system sans for the rest. Anton is a 2010s poster face; the red is a different red from the raspberry buttons (#A8324F), so headline and CTA fight each other. All caps also breaks the moment a locale lacks the glyphs (Cyrillic, Greek, Arabic, CJK fall back to a different font).',
        fix=['One display serif for titles, sentence case, ink colour (#2B1E20). Candidates to test on device: Apple New York (system serif, no download), or a variable serif such as Fraunces, Newsreader or Instrument Serif. Whichever is chosen must cover Latin, Cyrillic and Greek, with the system serif as the fallback for Arabic, Hebrew and CJK.',
             'One text sans: SF Pro (system) for UI and body. Two families total.',
             'A defined scale in theme.ts: Large title 34, Title 28, Headline 22, Body 17, Callout 16, Caption 13. Dynamic Type must scale it.',
             'Accent colour on at most one word or one control per screen (Kitchen Stories pattern), never a whole headline.',
             'Retire Anton and the all-caps Headline component; keep Cormorant italic only if one pairing survives a side-by-side test.']),
    dict(
        id='B', title='Imagery: the app has almost no food photography',
        evidence='Every reference leads with a photograph: Mela a cut-out pie, NYT edge-to-edge dishes, Kitchen Stories a rounded photo grid, Tasty and Samsung Food photo thumbnails in every row, Flavorish photo mosaics.',
        problem='We reuse four macro textures (tomatoes, lemons, olives, herbs) for every recipe. "Baked Feta and Tomato Eggs" shows a field of tomatoes, and four different dishes can share one image. The home screen has no food at all, and the ingredient screen is chips on beige. It reads as wallpaper, not a cookbook.',
        fix=['Every dish gets its own image. Options to price and test: (1) the server generates one plated-dish photo per recipe with a fixed art direction (overhead, natural window light, linen, same lens), cached by recipe so it is paid for once; (2) a consistent illustrated plate set in the logo\'s engraved botanical style. Do not ship texture reuse.',
             'Ingredient chips become small photo or engraved-illustration tiles (SuperCook uses category icons; Kitchen Stories uses photo tiles).',
             'Home gets a photo-led feed: "Cook again", saved dishes, and one editorial card, so the screen is never 60% empty.',
             'Photo masks with soft organic corners instead of identical rounded squares (Kitchen Stories).']),
    dict(
        id='C', title='The core idea is not shown: "what can I build with this?"',
        evidence='SuperCook leads with "You can make 18,071 recipes with your 73 ingredients" and "If you had milk" rows. Samsung Food and Tasty add personalisation and an AI helper. Crouton highlights ingredients inside the steps.',
        problem='Ingredients and dishes live on separate screens, so the user never sees the link between them. The count is only in a headline. There is no "one more ingredient unlocks N dishes" moment, which was the whole product insight.',
        fix=['Pick screen: a live counter ("12 dishes possible") that ticks like a roller as chips are tapped, with a haptic on each change.',
             'Results: each card shows the ingredients it uses as small dots or a one-line "eggs, feta, spinach" with matched items in ink and the missing one in accent.',
             'A "Add one ingredient to unlock 6 more" row (SuperCook "If you had") between the ready dishes and the shopping dishes.',
             'Minimum three ingredients stays as a gentle nudge, not a block.']),
    dict(
        id='D', title='Layout: the choosing steps are forms, not experiences',
        evidence='Kitchen Stories and Samsung Food use large photo cards and pill tabs; Flavorish and Plan to Eat use one clear choice per screen; NYT groups its pastel pills under quiet labels.',
        problem='The mood screen is 25 identical pills in one long scroll (cuisine, diet, time). It is correct, and it feels like a tax form. The pick screen is the same grid of pills.',
        fix=['Cuisine: a horizontal snap carousel of large photo cards with the cuisine name set in the new serif.',
             'Diet: one row of multi-select pills. Time: a native segmented control.',
             'Sticky bottom summary: "Mediterranean, Keto, 30 min" with the primary button.',
             'Pick screen: group by fresh and fridge with photo tiles; the added-by-you items sit in their own row.']),
    dict(
        id='E', title='Not native enough for iOS 26 and 27',
        evidence='Verified in the Expo SDK 57 docs: expo-router/unstable-native-tabs (NativeTabs renders a real tab bar and gets Liquid Glass automatically on iOS 26+), Stack.Toolbar for native header buttons (iOS since SDK 55), expo-glass-effect (GlassView, iOS 26+, falls back to a plain View), and @expo/ui/swift-ui with BottomSheet, Menu, ContextMenu, Picker, Toggle, DisclosureGroup, Form and SF Symbols. In SDK 58 the same tabs import is expo-router/native-tabs. Plan to Eat appears to ship a floating pill tab bar.',
        problem='We draw our own tab bar with a hairline, our own round back buttons, lucide icons, and a stock React Native Switch that renders teal and matches nothing in the palette.',
        fix=['Replace the JS tabs with NativeTabs. Use SF Symbols for tab icons.',
             'Native stack header with swipe-back; Stack.Toolbar for heart and share on the recipe screen; large title that collapses on scroll.',
             'GlassView for floating controls over photos and the camera (shutter ring, flash, close), with the iOS 26 check so older phones fall back cleanly.',
             'Filters and "add ingredient" as native bottom sheets; the basics toggle as a native Toggle in the brand tint.',
             'SDK 58 is described as the iOS 27 release. Stay on 57 for the first TestFlight, then upgrade once 58 is out of beta (check this before upgrading).']),
    dict(
        id='F', title='Motion: it fades in, then does nothing',
        evidence='Mela dims every step but the current one. Crouton floats timers over the step and offers a hands-free next / back mode. Kitchen Stories uses organic masks and badges that feel hand-placed. The Samsung Food and Plan to Eat screens are built around a persistent queue/plan that fills as you act.',
        problem='Our only motion is FadeInDown on arrival and a ZoomIn logo. No shared transitions, no parallax, no response to scrolling, no moment when the scan "finds" things, no count-up, a bare spinner while the AI thinks. My own earlier rule, "nothing bounces", is part of why it feels static.',
        fix=['Scan: after capture, freeze the photo, pop a label at each detected ingredient (ask Gemini for bounding boxes), then fly the labels down into the found list.',
             'Shared-element transition from the results card to the recipe hero; stretchy parallax hero with a collapsing title.',
             'Chip tap: small damped spring (scale 0.96 to 1) plus a selection haptic; the dish counter ticks.',
             'Results: staggered entrance with the photo revealing last; skeleton cards instead of a spinner.',
             'Cook mode (new): one step per screen, large type, neighbours dimmed (Mela), inline timers and highlighted amounts (Crouton), swipe or big buttons, screen kept awake.',
             'Everything respects Reduce Motion. Allow springs, keep them short and damped.']),
    dict(
        id='G', title='Colour: five accents competing',
        evidence='Kitchen Stories, Samsung Food, Paprika, Plan to Eat and Mela each commit to one accent plus neutrals.',
        problem='We use tomato (headlines), raspberry (buttons and links), pink (logo card and shutter), herb green (chips), butter and cobalt (defined, barely used). The light-only setting also leaves out dark mode, which NYT and Mela support.',
        fix=['One brand accent: raspberry #A8324F with its tints. Pink stays for logo moments only.',
             'Herb green only for "you have everything". Ink for all headlines. Cream remains the page.',
             'Add dark mode (userInterfaceStyle automatic) with a warm near-black, after the type and imagery work.']),
    dict(
        id='H', title='Bugs and rough edges seen while shooting the screens',
        evidence='Our own screenshots, 20 Dec 2026.',
        problem='1) When the AI call fails, Results says "0 DISHES TONIGHT." with no error, retry or explanation (and Alert does nothing on web). This is what happened today: the Gemini key now answers 401 "API key not valid". 2) The ingredient screen toggle is stock teal. 3) The recipe screen shows the same tomato wallpaper for an egg dish. 4) Home is mostly empty below one card. 5) Recipe stat cards use heavy outlines that compete with the title.',
        fix=['Results gets loading (skeleton), empty ("nothing matches, relax a filter") and error (message and Try again) states.',
             'Native toggle in the brand tint; per-recipe image; photo-led home; lighter stat row (icon and number, no boxes).']),
]

PRIORITIES = [
    ('P0', 'Type system and colour (A, G)', 'Small', 'Cheapest change, biggest "2026" signal. Fixes the misplaced red immediately.'),
    ('P0', 'Per-recipe imagery (B)', 'Medium', 'Needs a decision on generated photos vs illustrations and a cost check.'),
    ('P0', 'Results error states (H1)', 'Small', 'A failed call must never look like "0 dishes".'),
    ('P1', 'Live counter and ingredient-to-dish link (C)', 'Medium', 'This is the product insight; make it visible.'),
    ('P1', 'NativeTabs, native header, glass, sheets (E)', 'Medium', 'iOS feel. Needs a device or simulator to judge.'),
    ('P1', 'Choosing steps redesign (D)', 'Medium', 'Carousel for cuisine, segmented time, sticky summary.'),
    ('P2', 'Motion pass (F)', 'Large', 'Scan "found" moment, shared transition, parallax.'),
    ('P2', 'Cook mode', 'Large', 'New screen; biggest delight for people actually cooking.'),
    ('P3', 'Dark mode', 'Medium', 'After the above settle.'),
]

PROMPT = """# CookCan design fix prompt

Paste this whole file to the coding agent (or hand it to a designer). The evidence, with the reference screenshots, is in CookCan-design-audit.pdf.

## 1. Context

CookCan is an iPhone-only Expo app (SDK 57, Expo Router, React Native 0.86, Reanimated, iOS 16.4+). Flow: photograph the fridge, confirm the ingredients, choose cuisine / diet / time, see what you can cook, open a recipe, cook. Audience: design-minded home cooks. Tone: premium, calm, a cookbook that happens to be an app, southern-French Mediterranean. Brand: the pink botanical logo (herb bouquet, script wordmark, "SCAN. SELECT. SAVOR.").

Read AGENTS.md first: the Expo docs for v57 (https://docs.expo.dev/versions/v57.0.0/) must be read before writing Expo code.

Where things are: tokens in src/ui/theme.ts; components in src/ui/kit.tsx and src/ui/nav.tsx; routes in src/app/**; 35 locales in src/i18n (strings in en.ts plus locales/*.json, checked by a script that compares keys and placeholders).

## 2. What is wrong (evidence in the PDF)

- Type: three unrelated voices (Anton all-caps in tomato red, Cormorant italic, system sans). The red headline clashes with the raspberry buttons. Reads like 2015, not 2026.
- Imagery: four macro textures reused for every recipe. No real dish photography anywhere; home is nearly empty.
- The core idea (what can I build with this?) is not visible: no live count, no link between ingredients and dishes, no "add one ingredient to unlock more".
- The choosing steps are forms: 25 identical pills in one scroll.
- Not native: custom tab bar and back buttons, lucide icons, a stock teal Switch.
- Static: fade-ins only. No scroll response, no shared transitions, no moment when the scan finds things, a bare spinner while the AI thinks.
- Colour: five competing accents (tomato, raspberry, pink, herb, butter); light mode only.
- Bug: when the AI call fails, Results shows "0 dishes tonight" with no explanation.

## 3. Design system v2

Type
- Two families only: one display serif for titles (sentence case, ink #2B1E20) and SF Pro for everything else. Test Apple New York against one variable serif (Fraunces, Newsreader or Instrument Serif) on a device. The chosen serif must cover Latin, Cyrillic and Greek; use the system serif as fallback for Arabic, Hebrew and CJK.
- Scale in theme.ts: Large title 34, Title 28, Headline 22, Body 17, Callout 16, Caption 13. Everything scales with Dynamic Type.
- No all-caps display text. Remove Anton.

Colour
- One brand accent, raspberry #A8324F, with tints. Pink only for logo moments. Herb green only for "you have everything". Headlines are ink, never coloured.
- At most one accent-coloured word or control per screen, and never a whole headline.
- Cream stays as the page. Dark mode comes after the rest settles.

Imagery
- Every dish has its own image, never a shared texture. Decide and price one of: server-generated plated-dish photos with a fixed art direction, cached once per recipe; or a consistent engraved-illustration plate set in the logo's style.
- Ingredient chips become small photo or illustration tiles.

Native iOS
- NativeTabs (import expo-router/unstable-native-tabs in SDK 57; expo-router/native-tabs from SDK 58) with SF Symbols.
- Native stack header, swipe back, collapsing large title; Stack.Toolbar for heart and share.
- expo-glass-effect GlassView for floating controls over photos and the camera, with a fallback below iOS 26.
- @expo/ui/swift-ui for BottomSheet, Toggle and Menu where it replaces custom UI.

Motion
- Keep 300 to 350 ms ease-out for transitions. Allow short damped springs for tactile moments. Every animation honours Reduce Motion.

## 4. Screen by screen

- Welcome: keep the logo card and reveal. Headline in the new serif, sentence case, ink, one accent word at most. Add a slow parallax on the botanical drawing.
- Sign-in: Apple button first. Plain headline, no coloured caps. Keep the three-free-scans note.
- Home: photo-led. "Cook again" and saved dishes as a horizontal photo carousel under the scan card. Never more than half empty.
- Scan: native glass controls. After capture, freeze the photo, pop a label at each detected ingredient (ask Gemini for bounding boxes), then animate the labels into the found list.
- Pick: group fresh and fridge as photo or illustration tiles. A live counter, "12 dishes possible", ticks as items are toggled, with a selection haptic. Native Toggle for the basics switch.
- Mood: cuisine as a horizontal snap carousel of photo cards; diet as one row of multi-select pills; time as a native segmented control; sticky bottom summary and primary button.
- Results: skeleton cards while loading; error with Try again; empty with a relax-a-filter hint. Cards show their own photo and the ingredients used, matched in ink and missing in accent. A row "Add one ingredient to unlock N more" between ready and shopping dishes. Staggered entrance, count-up in the headline.
- Recipe: stretchy parallax hero with the dish photo, collapsing title, shared-element transition from the card. Lighter stat row (icon and number, no boxes). Ingredients and steps with amounts highlighted inside the steps. Big "Start cooking" button.
- Cook mode (new): one step per screen, large type, neighbouring steps dimmed, inline timers, swipe or big back / next, screen kept awake.
- Unlock: keep the two plans and prices; apply the new type and colour only.
- You and Saved: native list styling; saved becomes a photo grid.

## 5. Hard constraints

- Do not change the logo files or the product name. Do not change the API contracts of /api/scan and /api/recipes.
- Every new string goes into en.ts and all 31 locale files; run the i18n check (all must pass). RTL for Arabic and Hebrew must still mirror.
- Layouts must hold at 375x667 (iPhone SE), 393x852, 440x956 and 744x1000 (folding iPhone opened flat). Text contrast 4.5:1 or better; white on the pink is only 2.6:1, so never use it for text.
- Accessibility: VoiceOver labels on every control, minimum 44 pt targets, Dynamic Type up to Large without clipping, Reduce Motion.

## 6. Acceptance criteria

- No all-caps display type anywhere. No red or pink headline. At most one accent-coloured text run per screen.
- Exactly two font families in use; the scale is defined once in theme.ts.
- The tab bar is NativeTabs; the back button and header are native.
- Every recipe card and recipe hero shows its own image; no texture reuse between dishes.
- The pick screen shows the live dish counter; results show matched and missing ingredients.
- Results has loading, empty and error states; a failed call never shows "0 dishes".
- All new motion respects Reduce Motion.
- npx tsc --noEmit and npx expo lint are clean; the i18n check passes.
- Attach screenshots of Welcome, Home, Pick, Mood, Results and Recipe at the four sizes above in English, Arabic, Russian and Japanese.

## 7. Order of work

1. Tokens, type scale and colour (theme.ts, kit.tsx). Remove Anton.
2. Results error, empty and loading states.
3. NativeTabs, native header, glass controls, native sheets and toggle.
4. Imagery: decision, pipeline, per-recipe images, ingredient tiles.
5. Pick, Mood and Results redesign with the live counter.
6. Recipe screen and shared transition.
7. Motion pass, then cook mode.
8. Dark mode.
"""


def fetch_refs():
    CACHE.mkdir(exist_ok=True)
    meta = {}
    for name, tier, tid in APPS:
        slug = name.replace(' ', '_')
        mf = CACHE / f'{slug}.json'
        if not mf.exists():
            time.sleep(3)
            req = urllib.request.Request(f'https://itunes.apple.com/lookup?id={tid}&country=us', headers={'User-Agent': 'Mozilla/5.0'})
            r = json.load(urllib.request.urlopen(req, timeout=25))['results'][0]
            shots = []
            for i, u in enumerate(r['screenshotUrls'][:5]):
                u2 = re.sub(r'/\d+x\d+(bb|sr)?\.(jpg|png|webp)$', '/540x1170bb.jpg', u)
                b = urllib.request.urlopen(urllib.request.Request(u2, headers={'User-Agent': 'Mozilla/5.0'}), timeout=25).read()
                Image.open(io.BytesIO(b)).convert('RGB').save(CACHE / f'{slug}_{i + 1}.jpg', quality=88)
                shots.append(f'{slug}_{i + 1}.jpg')
            mf.write_text(json.dumps(dict(seller=r['sellerName'], ratings=r.get('userRatingCount'), rating=round(r.get('averageUserRating', 0), 2), shots=shots)))
        meta[name] = json.loads(mf.read_text())
    return meta


def sheet(names, out, per_row=4, w=250):
    rows = []
    for n in names:
        slug = n.replace(' ', '_')
        ims = [Image.open(CACHE / f'{slug}_{i}.jpg') for i in range(1, per_row + 1) if (CACHE / f'{slug}_{i}.jpg').exists()]
        ims = [i.resize((w, int(i.height * w / i.width))) for i in ims]
        h = max(i.height for i in ims)
        row = Image.new('RGB', (w * per_row + 10 * (per_row - 1), h), 'white')
        for k, im in enumerate(ims):
            row.paste(im, (k * (w + 10), 0))
        rows.append(row)
    s = Image.new('RGB', (rows[0].width, sum(r.height for r in rows) + 10 * (len(rows) - 1)), '#888888')
    y = 0
    for r in rows:
        s.paste(r, (0, y)); y += r.height + 10
    s.save(out)


def ours_sheet(d, out, w=250):
    files = [d / f for f in ('1welcome.png', '2home.png', '3scan.png', '4pick.png', '5mood.png', '6results.png', '7recipe.png') if (d / f).exists()]
    ims = [Image.open(f).convert('RGB') for f in files]
    ims = [i.resize((w, int(i.height * w / i.width))) for i in ims]
    h = ims[0].height
    s = Image.new('RGB', (w * 4 + 30, h * 2 + 10), '#888888')
    for k, im in enumerate(ims):
        s.paste(im, ((k % 4) * (w + 10), (k // 4) * (h + 10)))
    s.save(out)


def md_flow(text, st):
    out = []
    for line in text.splitlines():
        t = line.replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;')
        if not t.strip():
            out.append(Spacer(1, 4))
        elif t.startswith('# '):
            out.append(Paragraph(t[2:], st['h1']))
        elif t.startswith('## '):
            out.append(Paragraph(t[3:], st['h2']))
        elif t.startswith('- '):
            out.append(Paragraph(t[2:], st['bullet'], bulletText='\u2022'))
        elif re.match(r'^\d+\. ', t):
            n, rest = t.split('. ', 1)
            out.append(Paragraph(rest, st['bullet'], bulletText=n + '.'))
        else:
            out.append(Paragraph(t, st['body']))
    return out


def build(ours_dir):
    meta = fetch_refs()
    names = [a[0] for a in APPS]
    for k in range(5):
        sheet(names[2 * k:2 * k + 2], CACHE / f'sheet{k + 1}.png')
    ours_sheet(ours_dir, CACHE / 'ours.png')
    (HERE / 'DESIGN-FIX-PROMPT.md').write_text(PROMPT)

    ss = getSampleStyleSheet()
    ink, raspberry = colors.HexColor('#2B1E20'), colors.HexColor('#A8324F')
    st = dict(
        title=ParagraphStyle('t', parent=ss['Title'], fontName='Times-Bold', fontSize=26, leading=30, textColor=ink, alignment=0),
        h1=ParagraphStyle('h1', parent=ss['Heading1'], fontName='Times-Bold', fontSize=20, leading=24, textColor=ink, spaceBefore=6, spaceAfter=6),
        h2=ParagraphStyle('h2', parent=ss['Heading2'], fontName='Times-Bold', fontSize=14, leading=18, textColor=raspberry, spaceBefore=10, spaceAfter=4),
        body=ParagraphStyle('b', parent=ss['BodyText'], fontName='Helvetica', fontSize=9.5, leading=13.5, textColor=ink),
        small=ParagraphStyle('s', parent=ss['BodyText'], fontName='Helvetica', fontSize=8.2, leading=11, textColor=colors.HexColor('#6F5A5C')),
        bullet=ParagraphStyle('bl', parent=ss['BodyText'], fontName='Helvetica', fontSize=9.5, leading=13.5, leftIndent=14, bulletIndent=2, textColor=ink),
        label=ParagraphStyle('l', parent=ss['BodyText'], fontName='Helvetica-Bold', fontSize=8.5, leading=11, textColor=raspberry, spaceBefore=6),
    )
    W = A4[0] - 4 * cm
    def img(path, width=W):
        im = Image.open(path); return RLImage(str(path), width=width, height=width * im.height / im.width)
    def esc(s): return s.replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;')

    f = []
    f += [Paragraph('CookCan design audit', st['title']),
          Paragraph('What ten cooking apps do that we do not, and what to change. 20 December 2026.', st['body']), Spacer(1, 10),
          Paragraph('The short version', st['h2'])]
    for b in ['Our screens are tidy and correct, and they feel static because the type, the imagery, the motion and the colour system are weaker than in the reference apps. The spacing and layout bones are sound.',
              'The misplaced red is Anton in tomato red. Reference apps put headlines in ink and keep colour for one word or one control.',
              'The app has almost no food photography; four textures stand in for every dish. Every reference leads with photographs.',
              'Our core idea, seeing what you can build with what you have, is not visible on screen. SuperCook, the closest competitor, makes it the first thing you see.',
              'It is not native enough for iOS 26 and 27: a custom tab bar, custom back buttons, a stock teal switch. Expo SDK 57 already provides native tabs with Liquid Glass, native header toolbars and SwiftUI sheets.',
              'Motion is fade-ins only. The reference apps respond to what you are doing: a dimmed cooking mode, floating timers, a queue that fills.',
              'One bug: when the AI call fails, Results says "0 dishes tonight". The Gemini key began returning 401 today, which exposed it.']:
        f.append(Paragraph(esc(b), st['bullet'], bulletText='\u2022'))
    f += [Paragraph('How to read this, and what I could not check', st['h2']),
          Paragraph('The ten apps are my selection from the App Store (by relevance to a recipe app and by rating counts from Apple\'s public API), not an official ranking. The images are the apps\' own App Store marketing screenshots, so they show layout, content and tone, not every live screen. Three of them (NYT Cooking, Tasty, SuperCook) use older device frames and are dated. I could not open the apps themselves, use Mobbin (needs a paid plan), or see usage data. Font names are a visual impression, not identified. The iOS facts in section E come from the Expo SDK 57 documentation.', st['body']),
          Paragraph('The ten apps', st['h2'])]
    rows = [['App', 'Group', 'Publisher', 'Ratings', 'Stars']]
    for n, tier, _ in APPS:
        m = meta[n]; rows.append([n, tier, m['seller'][:30], f"{m['ratings']:,}", f"{m['rating']}"])
    t = Table(rows, colWidths=[3 * cm, 4.6 * cm, 5 * cm, 2.2 * cm, 1.6 * cm])
    t.setStyle(TableStyle([('FONTNAME', (0, 0), (-1, -1), 'Helvetica'), ('FONTSIZE', (0, 0), (-1, -1), 8.5), ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
                           ('LINEBELOW', (0, 0), (-1, -1), 0.3, colors.HexColor('#E8DCCB')), ('TEXTCOLOR', (0, 0), (-1, 0), raspberry), ('VALIGN', (0, 0), (-1, -1), 'MIDDLE')]))
    f += [t, PageBreak()]

    f.append(Paragraph('Reference screens', st['h1']))
    for k in range(5):
        pair = names[2 * k:2 * k + 2]
        block = [Paragraph(' and '.join(pair), st['h2']), img(CACHE / f'sheet{k + 1}.png')]
        for n in pair:
            block.append(Paragraph(f'<b>{esc(n)}.</b> ' + esc(NOTES[n]), st['small']))
        f.append(KeepTogether(block)); f.append(Spacer(1, 8))
        if k % 2 == 1: f.append(PageBreak())
    f.append(PageBreak())

    f += [Paragraph('Our screens today', st['h1']), img(CACHE / 'ours.png'),
          Paragraph('Welcome, Home, Scan, Pick, Mood, Results (note "0 dishes" after the failed AI call) and Recipe. Shot at 393x852 in a browser; the app itself has not been run on an iPhone.', st['small']), PageBreak()]

    f.append(Paragraph('Findings', st['h1']))
    for fd in FINDINGS:
        block = [Paragraph(f"{fd['id']}. {esc(fd['title'])}", st['h2']),
                 Paragraph('What the reference apps do', st['label']), Paragraph(esc(fd['evidence']), st['body']),
                 Paragraph('What we do', st['label']), Paragraph(esc(fd['problem']), st['body']),
                 Paragraph('Fix', st['label'])]
        block += [Paragraph(esc(x), st['bullet'], bulletText='\u2022') for x in fd['fix']]
        f.append(KeepTogether(block)); f.append(Spacer(1, 6))
    f.append(Spacer(1, 10))

    f.append(Paragraph('Priorities', st['h1']))
    rows = [['', 'Work', 'Effort', 'Why']] + [[p, esc(w), e, Paragraph(esc(why), st['small'])] for p, w, e, why in PRIORITIES]
    t = Table(rows, colWidths=[1 * cm, 6.2 * cm, 1.8 * cm, 7.4 * cm])
    t.setStyle(TableStyle([('FONTNAME', (0, 0), (-1, -1), 'Helvetica'), ('FONTSIZE', (0, 0), (-1, -1), 8.5), ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
                           ('LINEBELOW', (0, 0), (-1, -1), 0.3, colors.HexColor('#E8DCCB')), ('TEXTCOLOR', (0, 0), (-1, 0), raspberry), ('VALIGN', (0, 0), (-1, -1), 'TOP')]))
    f += [t, PageBreak(), Paragraph('The prompt', st['h1']),
          Paragraph('The same text is saved as DESIGN-FIX-PROMPT.md in docs/design-audit.', st['small']), Spacer(1, 6)]
    f += md_flow(PROMPT.split('\n', 1)[1], st)

    def footer(c, d):
        c.saveState(); c.setFont('Helvetica', 7.5); c.setFillColor(colors.HexColor('#6F5A5C'))
        c.drawString(2 * cm, 1.2 * cm, 'CookCan design audit'); c.drawRightString(A4[0] - 2 * cm, 1.2 * cm, str(d.page)); c.restoreState()
    SimpleDocTemplate(str(HERE / 'CookCan-design-audit.pdf'), pagesize=A4, leftMargin=2 * cm, rightMargin=2 * cm, topMargin=1.8 * cm, bottomMargin=1.8 * cm,
                      title='CookCan design audit', author='CookCan').build(f, onFirstPage=footer, onLaterPages=footer)


if __name__ == '__main__':
    ap = argparse.ArgumentParser(); ap.add_argument('--ours', required=True)
    build(Path(ap.parse_args().ours))
