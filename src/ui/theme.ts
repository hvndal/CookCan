import { type ColorValue, DynamicColorIOS, Platform } from 'react-native';

/**
 * A colour that follows the system appearance on iOS and stays at its light value elsewhere.
 */
export const dyn = (light: string, dark: string): ColorValue => (Platform.OS === 'ios' ? DynamicColorIOS({ light, dark }) : light);

/**
 * Palette. Every themed colour is a dyn(light, dark) pair, so the whole app follows the system appearance
 * with no per-screen code. These are ColorValue, not string: never concatenate or append opacity to them.
 * Use the fixed.* constants below when a colour must NOT change with the appearance.
 */
export const c = {
  // Brand (identical in both appearances)
  pink: '#F17D95', wine: '#5E1229', white: '#FFFFFF',
  butter: '#EDB63A', tomato: '#D4382C', cobalt: '#2747B5',
  // Accent for text, icons and thin strokes. Lifts in dark for contrast (>= 5:1 on page, surface and blush).
  raspberry: dyn('#A8324F', '#EE7C98'),
  // Accent for filled shapes that carry white content. White on it is 6.5:1 light, 4.75:1 dark.
  raspberryFill: dyn('#A8324F', '#C8416A'),
  blush: dyn('#FCE4E9', '#43202B'),
  herb: dyn('#55633F', '#A9BC86'), herbDeep: dyn('#3F4B2D', '#C5D6A4'), herbTint: dyn('#E4EAD6', '#2A3322'),
  butterTint: dyn('#F7DC8A', '#3D3017'), butterDeep: dyn('#6B4C0B', '#E8C170'),
  // Silky white: a barely-warm page, pure white cards, soft pearl for chips and dividers. Saffron lives in c.butter accents only.
  cream: dyn('#FCFBF9', '#1A1012'), sand: dyn('#F1EEE8', '#2F2024'), surface: dyn('#FFFFFF', '#26191C'), line: dyn('#E8E4DC', '#3A292D'),
  ink: dyn('#2B1E20', '#F6ECDD'), muted: dyn('#6B5557', '#B9A3A6'),
} as const;

/** Colours that must stay put in both appearances: text over photos and dark scrims, and ink on always-light pills. */
export const fixed = {
  onPhoto: '#FAF3E8',        // cream text and icons over dark imagery
  onPhotoSoft: 'rgba(250,243,232,0.86)',
  inkOnLight: '#2B1E20',     // ink on a pill that stays light
  raspberryOnLight: '#A8324F',
  pageLight: '#FCFBF9', pageDark: '#1A1012',
} as const;
export const s = { xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 24, xxxl: 32 } as const;
export const r = { sm: 12, md: 16, lg: 24, xl: 32, pill: 999 } as const;
export const f = {
  serif: 'SourceSerif4_600SemiBold',
  serifRegular: 'SourceSerif4_400Regular',
  serifItalic: 'SourceSerif4_400Regular_Italic',
} as const;
/** Springs for touch and entrances; durations for fades. Reduce Motion is honoured by reanimated. */
export const motion = { base: 350, stagger: 70, spring: { damping: 18, stiffness: 180, mass: 0.9 } } as const;

/** Warm, wine-tinted shadows: nothing in the app casts a grey or blue shadow. */
export const shadow = {
  card: { shadowColor: '#5E1229', shadowOpacity: 0.12, shadowRadius: 22, shadowOffset: { width: 0, height: 10 }, elevation: 4 },
  soft: { shadowColor: '#5E1229', shadowOpacity: 0.08, shadowRadius: 10, shadowOffset: { width: 0, height: 4 }, elevation: 2 },
  lift: { shadowColor: '#5E1229', shadowOpacity: 0.22, shadowRadius: 18, shadowOffset: { width: 0, height: 8 }, elevation: 6 },
} as const;

/** The type scale. Screens pass these, never ad hoc numbers: display 34 (page headline), title 28, headline 20, body 17, caption 13. */
export const type = { display: 34, title: 28, headline: 20, body: 17, caption: 13 } as const;
