/**
 * Color palette approximated from the official INKBIRD app's dark theme
 * (see /screen-shots/01-device-dashboard-4-probes.jpg). Values are visual
 * approximations, not exact pixel samples — adjust as needed once compared
 * side-by-side with the real app.
 */
export const colors = {
  background: '#000000',
  panel: '#1C1C1E',
  card: '#1C1C1E',

  textPrimary: '#FFFFFF',
  textSecondary: '#9B9B9D',
  textDim: '#6E6E73',

  accent: '#FF7A33',
  accentDim: '#4A4A4C',

  badgeBackground: '#3A3A3C',
  badgeActiveText: '#30D8C9',
  badgeInactiveText: '#C7C7CC',

  progressBorder: '#8E8E93',
  progressBorderDim: '#48484A',

  divider: '#2C2C2E',

  /** Selection highlight used on the Preset screen (food/taste pickers) */
  selection: '#0A84FF',
  /** Teal accent used on the Graph screen (line, active probe tab) */
  graphLine: '#30D8C9',
  /** Secondary chart line color (e.g. a "lowest" reference line) */
  graphLineSecondary: '#8E8E93',
} as const;
