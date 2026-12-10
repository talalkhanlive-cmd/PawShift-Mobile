/**
 * theme.js
 * ------------------------------------------------------------------
 * One place for every colour, font size and spacing value used in the
 * app. Change a value here and the whole app follows.
 *
 * Visual identity: restrained, Nordic-inspired. Forest green as the
 * only accent colour, warm off-white background, white content areas,
 * thin dividers and modest corner rounding. System font only.
 *
 * Contrast ratios (WCAG 2.1) were calculated for every text/background
 * pair used. AA requires 4.5:1 for normal text.
 */

export const colors = {
  // --- Palette given in the design brief ------------------------------
  green: '#34594B', // accent, primary buttons, active tab (7.85:1 on white)
  background: '#F7F6F2', // warm off-white app background
  white: '#FFFFFF', // content areas (lists, sections)
  text: '#242824', // main text (14.96:1 on white)
  textMuted: '#68716A', // secondary text (5.05:1 on white, 4.67:1 on off-white)
  amber: '#A66A24', // warning MARKERS only: bars, borders, dots (see below)
  border: '#DDE1DB', // thin dividers

  // --- Derived colours (added for accessibility / clarity) ------------
  // #A66A24 is only 4.46:1 on white, just below the 4.5:1 needed for
  // normal-size text. For amber TEXT we use a darker shade of the same
  // hue (6.19:1 on white). The original amber stays for non-text marks,
  // which only need 3:1.
  amberText: '#8A5519',
  amberTint: '#FBF3E8', // very light background for unfilled shifts
  greenTint: '#E7EEEA', // selected filter / profile background
  // The palette has no error colour; a muted brick red is used ONLY for
  // error messages and destructive actions (cancel / release).
  error: '#9A3B2E', // 6.91:1 on white
  errorTint: '#F8ECEA',
  textOnGreen: '#FFFFFF',
};

// Base font sizes (dp). Close to the platforms' own defaults so the app
// feels native. The phone's system font-size setting is applied on top,
// and the in-app "Large text" switch multiplies again (see AppText.js).
export const fontSizes = {
  small: 15,
  body: 17,
  heading: 19,
  title: 22,
};

export const spacing = {
  xs: 4,
  s: 8,
  m: 12,
  l: 16,
  xl: 24,
};

// Minimum touch-target height (Android/Material guideline = 48dp).
export const touchTarget = 48;

// Modest corner rounding — no pill shapes.
export const radius = 6;

// Thin divider width (one physical pixel on most phones would be too
// faint for older eyes, so we use 1dp).
export const hairline = 1;

// Multiplier applied when the in-app "Large text" switch is ON.
export const LARGE_TEXT_SCALE = 1.25;
