/**
 * Ambas Foods brand palette — a deep forest green (fresh produce / halal
 * grocery heritage) paired with a warm amber accent, tuned for MD3 tonal
 * roles and WCAG-AA contrast in both schemes.
 */
export const brand = {
  primary: "#0B6E4F",
  primaryDark: "#3FCB8C",
  secondary: "#C97A1A",
  secondaryDark: "#E5A354",
  error: "#C0392B",
  errorDark: "#E57373",
  warning: "#B8860B",
  warningDark: "#E0B84C",
  success: "#1E8E5A",
  successDark: "#4ADE94",
  info: "#2563EB",
  infoDark: "#60A5FA",
};

export const statusColor = {
  present: brand.success,
  late: brand.warning,
  absent: brand.error,
  half_day: brand.secondary,
  leave: brand.info,
  holiday: "#8B5CF6",
  pending_approval: "#9CA3AF",
} as const;

export const lightSurface = {
  background: "#F7FAF8",
  surface: "#FFFFFF",
  surfaceVariant: "#EAF2ED",
  outline: "#D8E2DC",
  onSurface: "#1A1F1C",
  onSurfaceVariant: "#4B564F",
};

export const darkSurface = {
  background: "#0F1512",
  surface: "#161D19",
  surfaceVariant: "#212B25",
  outline: "#2E3A33",
  onSurface: "#E6ECE8",
  onSurfaceVariant: "#A8B4AD",
};
