# CookCan

**Scan. Select. Savor.** Photograph your fridge, pick what to use, choose a cuisine and a diet, and see what you can cook.

iPhone app on Expo SDK 57 (Expo Router, React Native 0.86).

```bash
npm install
npx expo start        # development
npx tsc --noEmit      # type-check
```

## Where things are

- `src/app` — screens (welcome, sign-in, tabs, cook flow, unlock)
- `src/ui` — design tokens and shared components
- `src/lib` — app state, sample data, and `ai.ts` (the single door to the model)
- `src/i18n` — English strings and the list of locales the app ships in
- `assets/brand` — the logo as vector and PNG

## Not wired yet

Sign-in, purchases and the AI calls use stand-ins so the app can be reviewed. The Anthropic (Claude) key must live on a server, never in the app.
