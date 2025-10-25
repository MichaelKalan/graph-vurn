/**
 * Convert a hex color to a darker shade
 * @param hex - Hex color string (e.g., "#3b82f6")
 * @param factor - Darkening factor (default 0.7 = 30% darker)
 * @returns Darker hex color string
 */
export function getDarkerColor(hex: string, factor: number = 0.7): string {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  
  const darkerR = Math.max(0, Math.floor(r * factor));
  const darkerG = Math.max(0, Math.floor(g * factor));
  const darkerB = Math.max(0, Math.floor(b * factor));
  
  return `#${darkerR.toString(16).padStart(2, '0')}${darkerG.toString(16).padStart(2, '0')}${darkerB.toString(16).padStart(2, '0')}`;
}

