import { test } from "node:test";
import assert from "node:assert/strict";
import { cardSizes } from "../js/layout.js";

const GAP = 8, BAR_PAD = 12, BAR_PAD_V = 6, STRIP_PAD = 3, TABS = 132;
// Height used by the rows of board cards (places per strip) plus the sentence bar.
const ROWS = { 2: 2, 3: 2, 4: 3 };
const used = ({ card, scard }, rows, toolbar = 0) =>
  toolbar + 2 * GAP + rows * card + (rows + 1) * GAP + scard + 2 * STRIP_PAD + 2 * BAR_PAD_V;
const SCREENS = [[1180, 820], [1180, 776], [1112, 810], [1024, 768], [1366, 1024], [1133, 744]];

test("2/2/3 cards per strip: everything fits vertically, with and without the parent toolbar", () => {
  for (const [width, height] of SCREENS) {
    for (const strips of [2, 3, 4]) {
      for (const toolbar of [0, 48]) {
        const s = cardSizes({ width, height, strips, slots: ROWS[strips], toolbar });
        assert.ok(used(s, ROWS[strips], toolbar) <= height, `${width}x${height} strips ${strips} toolbar ${toolbar}`);
      }
    }
  }
});

test("all strips fit side by side", () => {
  for (const [width, height] of SCREENS) {
    for (const strips of [2, 3, 4]) {
      const s = cardSizes({ width, height, strips, slots: ROWS[strips] });
      assert.ok(strips * (s.cardW + 3 * GAP) + TABS + 6 * GAP <= width, `${width}x${height} strips ${strips}`);
      assert.ok(s.cardW >= s.card, "cards are never narrower than high");
    }
  }
});

test("fewer strips give bigger cards", () => {
  const size = (strips) => cardSizes({ width: 1112, height: 810, strips, slots: ROWS[strips] }).card;
  assert.ok(size(2) > size(3) && size(3) > size(4));
});

test("iPad Pro 10.5: fewer rows give bigger cards than the square grid had", () => {
  // Square grid (4 rows / 3 rows) gave 155 and 210.
  assert.ok(cardSizes({ width: 1112, height: 810, strips: 4, slots: 3 }).card >= 190);
  assert.ok(cardSizes({ width: 1112, height: 810, strips: 3, slots: 2 }).card >= 280);
  const s = cardSizes({ width: 1112, height: 810, strips: 4, slots: 3 });
  assert.ok(s.cardW >= s.card && s.cardW <= Math.floor(s.card * 1.4), `cardW ${s.cardW}`);
});

test("less height (safe-area insets) gives smaller cards", () => {
  assert.ok(cardSizes({ width: 1180, height: 776, strips: 3, slots: 2 }).card < cardSizes({ width: 1180, height: 820, strips: 3, slots: 2 }).card);
});

test("sentence bar: 4 cards plus two equal round buttons fit the width", () => {
  for (const [width, height] of SCREENS) {
    const { scard } = cardSizes({ width, height, strips: 4, slots: 3 });
    const bar = 4 * BAR_PAD + 2 * 2 * GAP + 2 * (scard + 2 * STRIP_PAD) + 2 * GAP + 4 * scard + 3 * GAP;
    assert.ok(bar <= width, `${width}x${height}: ${bar}`);
  }
});

test("sentence bar on the iPad Pro 10.5: big cards (was 92 px), about 22% of the height", () => {
  for (const [strips, slots] of [[2, 2], [3, 2], [4, 3]]) {
    const { scard } = cardSizes({ width: 1112, height: 810, strips, slots });
    assert.ok(scard >= 150 && scard <= 0.22 * 810, `scard ${scard}`);
  }
});

import { fitFontSize } from "../js/layout.js";

test("word font: full size when the word fits, smaller when it is too long", () => {
  assert.equal(fitFontSize({ base: 20, available: 100, needed: 80 }), 20);
  assert.equal(fitFontSize({ base: 20, available: 100, needed: 200 }), 9.5);
  // Never below 40% of the base size; the ellipsis covers the rest.
  assert.equal(fitFontSize({ base: 20, available: 100, needed: 1000 }), 8);
});
