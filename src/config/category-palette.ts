/** Fixed color palette for categories (DESIGN base + curated extras). */
export const CATEGORY_COLOR_PALETTE = [
  '#2563EB', // work / blue
  '#16A34A', // social / green
  '#EA580C', // personal / orange
  '#DC2626', // urgent / red
  '#4F46E5', // indigo
  '#0D9488', // teal
  '#7C3AED', // violet
  '#DB2777', // pink
  '#D97706', // amber
  '#64748B', // slate
] as const;

export type CategoryPaletteColor = (typeof CATEGORY_COLOR_PALETTE)[number];

const paletteSet = new Set<string>(
  CATEGORY_COLOR_PALETTE.map((c) => c.toUpperCase()),
);

export function isPaletteColor(color: string): boolean {
  return paletteSet.has(color.trim().toUpperCase());
}

export function normalizePaletteColor(color: string): string {
  const trimmed = color.trim().toUpperCase();
  const match = CATEGORY_COLOR_PALETTE.find((c) => c.toUpperCase() === trimmed);
  if (!match) {
    throw new Error(`Color fuera de la paleta: ${color}`);
  }
  return match;
}

/** Neutral chip color for events without category */
export const UNCATEGORIZED_COLOR = '#64748B';
