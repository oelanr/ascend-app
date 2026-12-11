/**
 * @fileoverview Formatage des montants en Ariary malgache (MGA / Ar) avec séparateurs de milliers.
 */

/**
 * Formate un montant numérique en Ariary (ex: `150000` -> `"150 000 Ar"`).
 * Utilise l'espace insécable/classique pour rester lisible sur mobile et desktop.
 */
export function formatMGA(amount: number, withSign = false): string {
  const rounded = Math.round(amount);
  const absFormatted = Math.abs(rounded)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ' ');

  if (rounded < 0) {
    return `-${absFormatted} Ar`;
  }
  if (withSign && rounded > 0) {
    return `+${absFormatted} Ar`;
  }
  return `${absFormatted} Ar`;
}
