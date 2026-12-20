export const c = {
  pink: '#F17D95', blush: '#FCE4E9', raspberry: '#A8324F', wine: '#5E1229',
  herb: '#55633F', herbDeep: '#3F4B2D', herbTint: '#E4EAD6',
  butter: '#F3C969', tomato: '#D4382C', cobalt: '#2747B5',
  cream: '#FAF3E8', sand: '#F1E6D4', surface: '#FFFBF5', line: '#EADFCC',
  ink: '#2B1E20', muted: '#6B5557', white: '#FFFFFF',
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
  lift: { shadowColor: '#5E1229', shadowOpacity: 0.22, shadowRadius: 18, shadowOffset: { width: 0, height: 8 }, elevation: 6 },
} as const;
