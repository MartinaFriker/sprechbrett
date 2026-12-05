// Card sizes: `slots` cards per strip (one row each), and SENTENCE_MAX cards in the sentence bar.

import { SENTENCE_MAX } from "./model.js";

// Board cards use the free room between the strips: up to this many times as wide as high.
export const CARD_ASPECT = 1.4;

// The sentence bar takes about this share of the screen height.
const SENTENCE_SHARE = 0.22;

export function cardSizes({ width, height, strips, slots, toolbar = 0, gap = 8, barPad = 12, barPadV = 6, stripPad = 3, tabsW = 132 }) {
  const rows = slots;
  // Sentence bar: horizontal bar padding, two bar gaps, two round buttons (one card + strip
  // padding each), the strip's own side padding and the gaps between its cards.
  const fixed = 4 * barPad + 2 * 2 * gap + 2 * 2 * stripPad + 2 * gap + (SENTENCE_MAX - 1) * gap;
  const scardByWidth = Math.floor((width - fixed) / (SENTENCE_MAX + 2));
  const barInner = Math.floor(height * SENTENCE_SHARE) - 2 * stripPad - 2 * barPadV;
  const scard = Math.min(scardByWidth, barInner);
  // Width: every strip must fit beside the tab column.
  const byWidth = (width - tabsW - 6 * gap) / strips - 3 * gap;
  // Height: board padding, the rows of cards with gaps around them, then the sentence bar.
  const bar = scard + 2 * stripPad + 2 * barPadV;
  const byHeight = (height - toolbar - 2 * gap - (rows + 1) * gap - bar) / rows;
  const card = Math.floor(Math.min(byHeight, byWidth));
  const cardW = Math.floor(Math.min(card * CARD_ASPECT, byWidth));
  return { card, cardW, scard };
}

// Font size that fits a word on one line: the base size when it fits, otherwise
// scaled down with a small margin, but never below 40% of the base.
export function fitFontSize({ base, available, needed }) {
  if (needed <= available) return base;
  return Math.max(base * 0.4, Math.floor((base * available / needed) * 0.95 * 10) / 10);
}
