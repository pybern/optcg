import type { CardColor } from "./types";

/**
 * Visual theming for the six card colors. We render our own minimal cards from
 * data (rather than using official art), so each color maps to a swatch used for
 * borders, headers and gradients.
 */
export const COLOR_HEX: Record<CardColor, string> = {
  Red: "#d23b3b",
  Green: "#2fa363",
  Blue: "#3a82d2",
  Purple: "#8e54c4",
  Black: "#3b4654",
  Yellow: "#e8b800",
};

/** Foreground color that reads well on top of the swatch above. */
export const COLOR_TEXT_ON: Record<CardColor, string> = {
  Red: "#ffffff",
  Green: "#ffffff",
  Blue: "#ffffff",
  Purple: "#ffffff",
  Black: "#ffffff",
  Yellow: "#3a2e00",
};

/**
 * A CSS background for one or two colors. Single color -> solid; dual color ->
 * a 50/50 linear gradient so both colors are immediately visible.
 */
export function colorBackground(colors: CardColor[]): string {
  if (colors.length === 0) return "#6b7280";
  if (colors.length === 1) return COLOR_HEX[colors[0]];
  const stops = colors.map((c) => COLOR_HEX[c]);
  return `linear-gradient(135deg, ${stops[0]} 0%, ${stops[0]} 50%, ${stops[1]} 50%, ${stops[1]} 100%)`;
}

/** Foreground color for text drawn on top of {@link colorBackground}. */
export function textOnColor(colors: CardColor[]): string {
  if (colors.length === 0) return "#ffffff";
  return COLOR_TEXT_ON[colors[0]];
}
