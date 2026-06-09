/**
 * ExterroShop Mobile — Color Tokens
 *
 * Kept in sync with /design-tokens.json and ExterroShop-web/src/styles/theme.css.
 * DO NOT add one-off color values here — update design-tokens.json first,
 * then reflect the change here and in the web CSS variables.
 */

// ── Brand ──────────────────────────────────────────────────────────────────
export const Brand = {
  primary:      '#FF2F01',
  primaryLight: '#FF8866',
  primaryPale:  '#FFF1ED',
  primaryDark:  '#CC2501',
  primaryText:  '#FFFFFF',
} as const;

// ── Neutral scale ──────────────────────────────────────────────────────────
export const Neutral = {
  900: '#1C1C1C',
  800: '#3A3A3A',
  700: '#585858',
  600: '#7A7A7A',
  500: '#9A9A9A',
  400: '#BBBBBB',
  300: '#D5D5D5',
  200: '#EAEAEA',
  100: '#F4F4F4',
  50:  '#F8F8F8',
  0:   '#FFFFFF',
} as const;

// ── Semantic ───────────────────────────────────────────────────────────────
export const Semantic = {
  success:      '#16A34A',
  successLight: '#DCFCE7',
  warning:      '#F59E0B',
  warningLight: '#FEF3C7',
  error:        '#DC2626',
  errorLight:   '#FEE2E2',
  info:         '#2563EB',
  infoLight:    '#DBEAFE',
} as const;

// ── Convenience aliases (backwards-compatible with old Colors object) ──────
export const Colors = {
  // Brand
  primary:          Brand.primary,
  primaryLight:     Brand.primaryLight,
  primaryDark:      Brand.primaryDark,

  // Surfaces
  background:           Neutral[0],
  backgroundSecondary:  Neutral[50],
  backgroundTertiary:   Neutral[100],
  cardBackground:       Neutral[0],

  // Text
  textPrimary:   Neutral[900],
  textSecondary: Neutral[600],
  textTertiary:  Neutral[500],
  textInverse:   Neutral[0],

  // Borders
  border:     Neutral[200],
  borderDark: Neutral[300],

  // Semantic
  success: Semantic.success,
  warning: Semantic.warning,
  error:   Semantic.error,
  info:    Semantic.info,

  // Overlays
  overlay:      'rgba(28,28,28,0.5)',
  overlayLight: 'rgba(28,28,28,0.2)',

  // Component-specific
  favoriteActive:   Brand.primary,
  favoriteInactive: Neutral[400],
  tabBarActive:     Brand.primary,
  tabBarInactive:   Neutral[500],
  tabBarBackground: Neutral[0],
  inputBackground:  Neutral[50],
  inputBorder:      Neutral[200],
  inputFocusBorder: Brand.primary,
  cardShadow:       'rgba(0,0,0,0.06)',
  skeleton:         Neutral[200],
  skeletonHighlight:Neutral[100],
  transparent:      'transparent',
} as const;

export type ColorKey = keyof typeof Colors;
