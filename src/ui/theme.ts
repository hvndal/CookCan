export const c = {
  pink: '#F17D95', blush: '#FCE4E9', raspberry: '#A8324F', wine: '#5E1229',
  herb: '#55633F', herbDeep: '#3F4B2D', herbTint: '#E4EAD6',
  butter: '#F3C969', tomato: '#D4382C', cobalt: '#2747B5',
  cream: '#FBF6EE', sand: '#F3EADC', surface: '#FFFFFF', line: '#E8DCCB',
  ink: '#2B1E20', muted: '#6F5A5C', white: '#FFFFFF',
} as const;
export const s = { xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 24, xxxl: 32 } as const;
export const r = { sm: 12, md: 16, lg: 24, xl: 32, pill: 999 } as const;
export const f = {
  poster: 'Anton_400Regular',
  serif: 'CormorantGaramond_600SemiBold',
  serifItalic: 'CormorantGaramond_500Medium_Italic',
} as const;
/** Slow and soft: nothing bounces. */
export const motion = { base: 350, stagger: 90 } as const;
