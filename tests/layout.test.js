import { test } from "node:test";
import assert from "node:assert/strict";
import { cardSizes } from "../js/layout.js";

const GAP = 8, BAR_PAD = 12;
// Height used by 5 board cards plus the sentence bar must fit the given height.
const used = ({ card, scard }, toolbar = 0) =>
  toolbar + 2 * GAP + 5 * card + 6 * GAP + scard + 2 * GAP + 2 * BAR_PAD;

test("iPad landscape 1180x820 with 4 strips", () => {
  assert.deepEqual(cardSizes({ width: 1180, height: 820, strips: 4 }), { card: 119, cardW: 166, scard: 99 });
});

test("board cards are 1.4 times as wide as high when there is room", () => {
  const s = cardSizes({ width: 1112, height: 810, strips: 4 });
  assert.equal(s.cardW, Math.floor(s.card * 1.4));
});

test("everything fits vertically, also with safe-area insets and the parent toolbar", () => {
  for (const [width, height] of [[1180, 820], [1180, 776], [1024, 768], [1366, 1024], [1133, 744]]) {
    for (const toolbar of [0, 48]) {
      const s = cardSizes({ width, height, strips: 4, toolbar });
      assert.ok(used(s, toolbar) <= height, `${width}x${height} toolbar ${toolbar}`);
    }
  }
});

test("less height (safe-area insets) gives smaller cards", () => {
  assert.ok(cardSizes({ width: 1180, height: 776, strips: 4 }).card < cardSizes({ width: 1180, height: 820, strips: 4 }).card);
});

test("8 strips are limited by width, also with wide cards", () => {
  for (const width of [1024, 1112, 1180, 1366]) {
    const s = cardSizes({ width, height: 768, strips: 8 });
    assert.ok(8 * (s.cardW + 3 * GAP) + 132 + 6 * GAP <= width, `width ${width}`);
    assert.ok(s.cardW >= s.card, "cards are never narrower than high");
  }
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
