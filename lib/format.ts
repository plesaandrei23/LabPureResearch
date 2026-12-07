/**
 * Purity arrives from the database as free text — "99.743", "99,48", "99%+",
 * "99.9% HPLC". A comparison surface has to render them on one scale or the
 * buyer cannot compare, so numeric values normalise to two decimals and
 * anything genuinely non-numeric passes through untouched.
 *
 * Shared so the catalogue, the product page and the cart cannot drift into
 * showing the same lot as "99.74%" in one place and "99.743%" in another.
 */
export function formatPurity(raw: string | null | undefined): string | null {
  const n = purityValue(raw)
  if (n === null) return null
  // A trailing "+" is a floor, not a measurement — "99,3+" means at least
  // 99.30. Preserve that meaning rather than dropping it or, worse, letting
  // the raw comma-decimal through into a column of dot-decimals.
  const atLeast = /\+\s*$/.test(String(raw))
  return `${atLeast ? '≥' : ''}${n.toFixed(2)}%`
}

/** Numeric purity, or null when the field is empty or genuinely non-numeric. */
export function purityValue(raw: string | null | undefined): number | null {
  if (!raw) return null
  const n = Number(
    String(raw)
      .replace('%', '')
      .replace('+', '')
      .replace(',', '.')
      .trim()
  )
  return Number.isFinite(n) && n > 0 ? n : null
}

/**
 * Catalogue names are prefixed with "Peptide" for display only. The database
 * is untouched, so admin, order records and past orders keep the original
 * names and the prefix can be removed in one place.
 */
export function displayName(name: string): string {
  return /^peptide\b/i.test(name.trim()) ? name : `Peptide ${name}`
}

/** Prices are always two decimals with the currency as a separate unit. */
export function formatPrice(value: number): string {
  return value.toFixed(2)
}
