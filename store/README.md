# CookCan on the App Store

What to upload, why it is written this way, and what to measure. Researched 22 December 2026.

## What is here

| File | What it is |
| --- | --- |
| `metadata.py` | Name, subtitle, keywords, promotional text and description for 17 storefront languages. Running it checks Apple's limits and wasted words, then writes `store.config.json`. |
| `../store.config.json` | The file `eas metadata:push` uploads. Set `COOKCAN_SITE` to the real web address first. |
| `screenshots/<language>/1.jpg` to `3.jpg` | The three screenshots search shows: 1320 × 2868, 6.9-inch iPhone, no transparency. |
| `screenshots/<language>/4.jpg` to `6.jpg` | Optional. They continue the same picture on the product page. |
| `screenshots/<language>/search.jpg` | Optional search results image, 2880 × 1920 (3:2). |
| `screenshots/header.png` | Product page header, 3840 × 1646. No words, so one file serves every language. |
| `screenshots/make.js` | Makes them again from the real app after a design change. |

## Why people should pick CookCan

Three things are true of CookCan and rarely true together elsewhere:

1. **A photo, not a form.** SuperCook, the leader for "fridge recipes", starts from a list you tick.
2. **What you have, not what to buy.** Recipe libraries start from a dish and end in a shopping list.
3. **It stays until dinner is on the table.** Large steps, timers and amounts that follow the number of people.

Every listing leads with the first point, because it is the one a stranger understands in a second.

## Who is already there

Live App Store search results, 22 December 2026. The number is how many ratings the app has in that country.

| Country | Search | Who shows up | What it means |
| --- | --- | --- | --- |
| US | fridge recipes | SuperCook 21,945, then many apps near zero | One strong app and a gap behind it |
| US | recipes from ingredients | SuperCook, ReciMe 356k, Paprika 55k | Hard. Reach it with keywords, not the name |
| US | ai recipe generator | Many apps, almost no ratings | Crowded and weak |
| US | recipe scanner | Receipt apps such as Fetch | Wrong crowd on its own, so we always pair it with "fridge" |
| Canada | same searches | SuperCook 2,266 | About a tenth of the US competition |
| UK | what can i cook | Mob 5,639 | Winnable, and exactly our question, so it is the UK name |
| Australia | same searches | SuperCook 797 | Light competition |
| France | recette frigo | Frigo Magic 3,002, Jow 50k, Marmiton 139k | Frigo Magic is the app to beat |
| Canada, French | recette frigo | Frigo Magic 109 | Nearly open |
| Germany | kühlschrank rezepte | Foodoholic 1,338, FoodShiner 1,007 | Winnable |
| Japan | recipe searches | Kurashiru 760k, Cookpad 686k | Very hard. We go for "photo of the fridge", not "recipe" |
| South Korea | 냉장고 파먹기 | 139 | Nearly open, and a phrase people really use |
| Mexico, Brazil, Portugal, Netherlands, Sweden, Norway | local fridge phrase | Almost all zero | Open |
| Denmark | local fridge phrase | Mambeno 4,646 | One local leader |

Not measured: how many people search each phrase. Apple only shows that inside Apple Ads, once you have an account. Check the keyword popularity bars there before you spend money.

## How the words were chosen

- Apple reads the **name, subtitle and keyword field**. A word needs to appear only once across the three, so nothing is repeated.
- No spaces after commas, no "app", no category name, no plural of a word already there.
- The name says what the app does, because search results show it in full.
- The description is for people, not for search. The first sentence shows before "more", so it carries the whole idea.
- No prices in the text: they differ by country.

### Four kinds of English, four sets of words

| Storefront | Name | Its own words | Why |
| --- | --- | --- | --- |
| US | CookCan: Fridge Recipe Scanner | dinner, generator, chef, snap | Biggest market: match the exact product |
| Canada | CookCan: Fridge to Supper | supper, grocery, family | "Supper" is everyday Canadian and rarely used by rivals |
| UK | CookCan: What Can I Cook? | tea, cupboard, waste | "Tea" is the evening meal, and food waste is a real motive |
| Australia | CookCan: Recipes From Fridge | meal, scanner, planner, protein | Australia also reads the UK set, so this one covers the words the UK set leaves out |

French, Spanish and Portuguese are split the same way: *frigo / dîner* and *frigo / souper / restants*, *nevera* and *refri*, *geladeira* and *frigorífico*.

### Extra reach at no cost

The US storefront also reads other languages, among them Spanish (Mexico), French, Portuguese (Brazil) and Korean. All of those are filled in, so Spanish speakers in the US can find CookCan in Spanish.

## The screenshots

Search results show the first three portrait screenshots when there is no preview video. Most people decide there, so three pictures have to do the whole job:

1. **Snap your fridge.** One photo. No typing.
2. **See what you can make.** From food you already have.
3. **Cook it tonight.** Step by step, for your diet.

They are one picture cut in three. The raspberry wave runs through all of them, a bowl of raw tomatoes crosses the first edge, and the finished pan crosses the second. Raw on the left, cooked on the right. Each one also makes sense alone.

The app screens are real, in each language. Only the status bar and the phone frame are drawn, and the dishes shown are examples.

Screenshots 4 to 6 keep the chain going for people who scroll: **Made for your diet**, **One thing short?** (it goes on the grocery list) and **Dinner for two or eight** (amounts adjust). A dish is cut in half at every edge, so there is always a reason to swipe.

### Header and search image (iOS 27 and later)

- The **header** is the first thing people see on the product page. Use it from day one.
- The **search image** takes the place of the three screenshots in search. Start without it, so search shows the chain, then test it with Product Page Optimization. Use one or the other, not a guess.
- Both go in through App Store Connect's Asset Library. Check them in its preview tool, because devices crop the edges.

**If you add a preview video, it takes the first place in search.** Launch without one, then test it.

## After launch

1. **First two weeks:** Apple Ads, exact match, small daily budget, on your own top five phrases in the US, UK and Canada. It shows which words bring people who stay.
2. **Every four weeks:** in App Store Connect, look at Impressions → Product page views → Downloads for each country. Few impressions means change the words. Many impressions but few downloads means change the screenshots.
3. **Product Page Optimization:** test screenshot 1 first, for example "Snap your fridge" against "What's for dinner?". Change one thing at a time.
4. **Ratings:** the app asks after the 2nd and the 10th finished dish. Do not ask anywhere else.

## Before you upload

- [ ] Ask a native speaker to read each language you launch in. I wrote these; nobody has checked them yet.
- [ ] Japanese and Korean keywords are under 100 characters but over 100 bytes, and Apple's own pages give both limits. The most important words come first, so if App Store Connect refuses the field, cut from the end.
- [ ] `terms` in each description links to Apple's standard licence. Swap in your own page if you prefer.
- [ ] Privacy answers in App Store Connect must match `/legal/privacy`: email, photos (used, not stored by us), purchases, saved recipes.

## Sources

Apple: [Creative asset sizes](https://developer.apple.com/help/app-store-connect/reference/app-information/creative-assets-specifications/), [Asset best practices](https://developer.apple.com/app-store/asset-best-practices/), [Search](https://developer.apple.com/app-store/search/), [Product page](https://developer.apple.com/app-store/product-page/), [Screenshot sizes](https://developer.apple.com/help/app-store-connect/reference/screenshot-specifications/), [Localizations](https://developer.apple.com/help/app-store-connect/reference/app-store-localizations/). Competitor numbers: Apple's public iTunes Search API. Some vendor blogs say Apple also reads the text inside screenshots; Apple has not confirmed it, so nothing here depends on it.
