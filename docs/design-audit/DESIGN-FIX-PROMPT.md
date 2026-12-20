# CookCan design fix prompt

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
