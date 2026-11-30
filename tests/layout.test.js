import { test } from "node:test";
import assert from "node:assert/strict";
import { cardSizes } from "../js/layout.js";

const GAP = 8, BAR_PAD = 12, TABS = 132;
// Height used by N rows of board cards (N = number of strips) plus the sentence bar.
const used = ({ card, scard }, rows, toolbar = 0) =>
  toolbar + 2 * GAP + rows * card + (rows + 1) * GAP + scard + 2 * GAP + 2 * BAR_PAD;
const SCREENS = [[1180, 820], [1180, 776], [1112, 810], [1024, 768], [1366, 1024], [1133, 744]];

test("as many cards per strip as strips: everything fits vertically, with and without the parent toolbar", () => {
  for (const [width, height] of SCREENS) {
    for (const strips of [2, 3, 4]) {
      for (const toolbar of [0, 48]) {
        const s = cardSizes({ width, height, strips, toolbar });
        assert.ok(used(s, strips, toolbar) <= height, `${width}x${height} strips ${strips} toolbar ${toolbar}`);
      }
    }
  }
});

test("all strips fit side by side", () => {
  for (const [width, height] of SCREENS) {
    for (const strips of [2, 3, 4]) {
      const s = cardSizes({ width, height, strips });
      assert.ok(strips * (s.cardW + 3 * GAP) + TABS + 6 * GAP <= width, `${width}x${height} strips ${strips}`);
      assert.ok(s.cardW >= s.card, "cards are never narrower than high");
    }
  }
});

test("fewer strips give bigger cards", () => {
  const size = (strips) => cardSizes({ width: 1112, height: 810, strips }).card;
  assert.ok(size(2) > size(3) && size(3) > size(4));
});

test("4 strips on the iPad Pro 10.5: bigger than the old 5-row cards and wider than high", () => {
  const s = cardSizes({ width: 1112, height: 810, strips: 4 });
  assert.ok(s.card >= 140, `card ${s.card}`);
  assert.ok(s.cardW > s.card && s.cardW <= Math.floor(s.card * 1.4), `cardW ${s.cardW}`);
});

test("less height (safe-area insets) gives smaller cards", () => {
  assert.ok(cardSizes({ width: 1180, height: 776, strips: 4 }).card < cardSizes({ width: 1180, height: 820, strips: 4 }).card);
});

test("sentence bar: 8 cards plus two equal round buttons fit the width", () => {
  for (const width of [1024, 1133, 1180, 1366]) {
    const { scard } = cardSizes({ width, height: 820, strips: 4 });
    const bar = 4 * BAR_PAD + 2 * 2 * GAP + 2 * (scard + 2 * GAP) + 2 * GAP + 8 * scard + 7 * GAP;
    assert.ok(bar <= width, `width ${width}: ${bar}`);
  }
});

import { fitFontSize } from "../js/layout.js";

test("word font: full size when the word fits, smaller when it is too long", () => {
  assert.equal(fitFontSize({ base: 20, available: 100, needed: 80 }), 20);
  assert.equal(fitFontSize({ base: 20, available: 100, needed: 200 }), 9.5);
  // Never below 40% of the base size; the ellipsis covers the rest.
  assert.equal(fitFontSize({ base: 20, available: 100, needed: 1000 }), 8);
});
