// Book model: pages, cards, the sentence strip and every operation on them.
// All functions are pure: they never mutate the given book and return a new one.
// A harmless no-op returns the very same book object so callers can detect it.

// Two to four strips, like the analogue boards; card sizes follow automatically.
export const MIN_STRIPS = 2;
export const MAX_STRIPS = 4;
export const MAX_PAGES = 10;
export const SENTENCE_MAX = 8;
// Colours of new books: yellow board and blue sentence bar (the analogue PECS folder is orange and violet).
export const DEFAULT_BACKGROUND = "#FBCF3A";
export const DEFAULT_BAR = "#3D7CC9";
// Earlier defaults that switch to the current one once (see startup.js).
export const OLD_DEFAULT_BACKGROUNDS = ["#F39200", "#F9DC7C"];
export const PALETTE = 3;

export class ModelError extends Error {
  constructor(message) {
    super(message);
    this.name = "ModelError";
  }
}

// crypto.randomUUID only exists in secure contexts (https/localhost); fall back to getRandomValues.
export function newId() {
  if (typeof crypto.randomUUID === "function") return crypto.randomUUID();
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  const h = [...b].map((x) => x.toString(16).padStart(2, "0")).join("");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}
const clone = (book) => structuredClone(book);

// Own photos use string ids "own-<uuid>"; ARASAAC pictograms keep their numeric ids.
export function ownPictureId() {
  return "own-" + newId();
}
// Own sound recordings of a card's word: "rec-<uuid>", stored next to the pictures.
export function recordingId() {
  return "rec-" + newId();
}
export function isOwnPicture(id) {
  return typeof id === "string" && id.startsWith("own-");
}

export function createBook() {
  return {
    version: 1,
    settings: { background: DEFAULT_BACKGROUND, barColor: DEFAULT_BAR, stripCount: 4, stripColor: "white", palette: PALETTE },
    pages: [{ id: newId(), name: "Seite 1", iconPictoId: null }],
    cards: {},
    sentence: [],
    lastBackup: null,
  };
}

export function cardAt(book, pageId, strip, slot) {
  for (const c of Object.values(book.cards)) {
    if (c.pageId === pageId && c.strip === strip && c.slot === slot) return c;
  }
  return null;
}

export function isOnBoard(book, cardId) {
  return cardId in book.cards && !book.sentence.includes(cardId);
}

export function takeToSentence(book, cardId, index) {
  if (!(cardId in book.cards)) return book;
  if (book.sentence.includes(cardId)) return book;
  if (book.sentence.length >= SENTENCE_MAX) return book;
  const b = clone(book);
  const at = index === undefined ? b.sentence.length : Math.max(0, Math.min(index, b.sentence.length));
  b.sentence.splice(at, 0, cardId);
  return b;
}

export function moveInSentence(book, fromIndex, toIndex) {
  const n = book.sentence.length;
  if (fromIndex < 0 || fromIndex >= n) return book;
  const to = Math.max(0, Math.min(toIndex, n - 1));
  if (to === fromIndex) return book;
  const b = clone(book);
  const [id] = b.sentence.splice(fromIndex, 1);
  b.sentence.splice(to, 0, id);
  return b;
}

export function returnCard(book, cardId) {
  if (!book.sentence.includes(cardId)) return book;
  const b = clone(book);
  b.sentence = b.sentence.filter((id) => id !== cardId);
  return b;
}

export function returnAll(book) {
  if (book.sentence.length === 0) return book;
  const b = clone(book);
  b.sentence = [];
  return b;
}

function checkSlot(book, pageId, strip, slot) {
  if (!book.pages.some((p) => p.id === pageId)) throw new ModelError("Diese Seite gibt es nicht.");
  if (!Number.isInteger(strip) || strip < 0 || strip >= book.settings.stripCount ||
      !Number.isInteger(slot) || slot < 0 || slot >= slotsPerStrip(book)) {
    throw new ModelError("Diesen Platz gibt es nicht.");
  }
}

export function addCard(book, { pageId, strip, slot, word, pictoId, audioId = null }) {
  checkSlot(book, pageId, strip, slot);
  if (cardAt(book, pageId, strip, slot)) throw new ModelError("Dieser Platz ist schon besetzt.");
  const b = clone(book);
  const cardId = newId();
  b.cards[cardId] = { id: cardId, word, pictoId, audioId, pageId, strip, slot };
  return { book: b, cardId };
}

export function updateCard(book, cardId, { word, pictoId, audioId }) {
  if (!(cardId in book.cards)) return book;
  const b = clone(book);
  if (word !== undefined) b.cards[cardId].word = word;
  if (pictoId !== undefined) b.cards[cardId].pictoId = pictoId;
  if (audioId !== undefined) b.cards[cardId].audioId = audioId;
  return b;
}

export function moveCard(book, cardId, strip, slot) {
  const card = book.cards[cardId];
  if (!card) return book;
  checkSlot(book, card.pageId, strip, slot);
  if (card.strip === strip && card.slot === slot) return book;
  const other = cardAt(book, card.pageId, strip, slot);
  const b = clone(book);
  if (other) {
    b.cards[other.id].strip = card.strip;
    b.cards[other.id].slot = card.slot;
  }
  b.cards[cardId].strip = strip;
  b.cards[cardId].slot = slot;
  return b;
}

export function deleteCard(book, cardId) {
  if (!(cardId in book.cards)) return book;
  const b = clone(book);
  delete b.cards[cardId];
  b.sentence = b.sentence.filter((id) => id !== cardId);
  return b;
}

export function addPage(book, name) {
  if (book.pages.length >= MAX_PAGES) throw new ModelError(`Höchstens ${MAX_PAGES} Seiten.`);
  const b = clone(book);
  const pageId = newId();
  b.pages.push({ id: pageId, name, iconPictoId: null });
  return { book: b, pageId };
}

export function renamePage(book, pageId, name, iconPictoId) {
  const i = book.pages.findIndex((p) => p.id === pageId);
  if (i < 0) return book;
  const b = clone(book);
  b.pages[i].name = name;
  if (iconPictoId !== undefined) b.pages[i].iconPictoId = iconPictoId;
  return b;
}

export function movePage(book, fromIndex, toIndex) {
  const n = book.pages.length;
  if (fromIndex < 0 || fromIndex >= n) return book;
  const to = Math.max(0, Math.min(toIndex, n - 1));
  if (to === fromIndex) return book;
  const b = clone(book);
  const [p] = b.pages.splice(fromIndex, 1);
  b.pages.splice(to, 0, p);
  return b;
}

export function deletePage(book, pageId) {
  if (!book.pages.some((p) => p.id === pageId)) return book;
  if (book.pages.length <= 1) throw new ModelError("Die letzte Seite kann nicht gelöscht werden.");
  const b = clone(book);
  b.pages = b.pages.filter((p) => p.id !== pageId);
  for (const c of Object.values(b.cards)) {
    if (c.pageId === pageId) delete b.cards[c.id];
  }
  b.sentence = b.sentence.filter((id) => id in b.cards);
  return b;
}

// Places per strip for each strip count: few, big cards (2 strips: 2, 3 strips: 2, 4 strips: 3).
const SLOTS = { 2: 2, 3: 2, 4: 3 };

export function slotsPerStrip(book) {
  return SLOTS[book.settings.stripCount] ?? SLOTS[MAX_STRIPS];
}

// True when a card's place is outside the board's strips and places.
function outsideGrid(book, c) {
  return c.strip >= book.settings.stripCount || c.slot >= slotsPerStrip(book);
}

// First free place on a page, strip by strip from the top.
function freeSpot(book, pageId) {
  for (let strip = 0; strip < book.settings.stripCount; strip++) {
    for (let slot = 0; slot < slotsPerStrip(book); slot++) {
      if (!cardAt(book, pageId, strip, slot)) return { strip, slot };
    }
  }
  return null;
}

// Move cards whose place is outside the grid (b is a mutable copy). Without room on
// their page they go to a new page after it (allowNewPages) or the change is refused.
function relocate(b, allowNewPages) {
  const outside = Object.values(b.cards)
    .filter((c) => outsideGrid(b, c))
    .sort((x, y) => x.strip - y.strip || x.slot - y.slot);
  const overflow = {}; // page id → page that takes its extra cards
  for (const card of outside) {
    const { strip: oldStrip, slot: oldSlot } = card;
    card.strip = -1; // free the old place while searching
    let pageId = card.pageId;
    let spot = freeSpot(b, pageId);
    if (!spot && allowNewPages) {
      pageId = overflow[card.pageId];
      spot = pageId ? freeSpot(b, pageId) : null;
      if (!spot && b.pages.length < MAX_PAGES) {
        const home = b.pages.findIndex((p) => p.id === card.pageId);
        const count = Object.values(overflow).filter((id) => id).length;
        const page = { id: newId(), name: `${b.pages[home].name} (${count + 2})`, iconPictoId: null };
        b.pages.splice(home + 1 + count, 0, page);
        overflow[card.pageId] = pageId = page.id;
        spot = { strip: 0, slot: 0 };
      }
    }
    if (!spot) {
      if (allowNewPages) { card.strip = oldStrip; card.slot = oldSlot; continue; } // no room at all: leave it
      const name = b.pages.find((p) => p.id === card.pageId)?.name ?? "";
      throw new ModelError(`Auf der Seite „${name}“ hat es nicht genug Platz für alle Karten. Bitte zuerst Karten löschen oder auf eine andere Seite verschieben.`);
    }
    card.pageId = pageId;
    card.strip = spot.strip;
    card.slot = spot.slot;
  }
}

// Books from before the square grid (5 places per strip) or with too many strips.
export function fitCardsToGrid(book) {
  if (!Object.values(book.cards).some((c) => outsideGrid(book, c))) return book;
  const b = clone(book);
  relocate(b, true);
  return b;
}

export function setStripCount(book, n) {
  const count = Math.max(MIN_STRIPS, Math.min(MAX_STRIPS, Math.round(n)));
  if (count === book.settings.stripCount) return book;
  const b = clone(book);
  b.settings.stripCount = count;
  relocate(b, false);
  return b;
}

export function setBackground(book, color) {
  if (book.settings.background === color) return book;
  const b = clone(book);
  b.settings.background = color;
  return b;
}

// Books saved before this setting existed have no barColor: they get the blue bar.
export function barColor(book) {
  return book.settings.barColor ?? DEFAULT_BAR;
}

export function setBarColor(book, color) {
  if (barColor(book) === color) return book;
  const b = clone(book);
  b.settings.barColor = color;
  return b;
}

export const STRIP_COLORS = ["white", "black"];

// Books saved before this setting existed have no stripColor: they keep white strips.
export function stripColor(book) {
  return book.settings.stripColor ?? "white";
}

export function setStripColor(book, color) {
  if (!STRIP_COLORS.includes(color)) throw new ModelError("Diese Streifenfarbe gibt es nicht.");
  if (stripColor(book) === color) return book;
  const b = clone(book);
  b.settings.stripColor = color;
  return b;
}

const DEFAULT_VOICE = { voiceURI: null, pitch: 1, rate: 0.9 };
const clampNum = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

// Voice for reading the sentence. voiceURI null = pick a German voice automatically.
// Books saved before this setting existed get the defaults.
export function voiceSettings(book) {
  return { ...DEFAULT_VOICE, ...book.settings.voice };
}

export function setVoice(book, changes) {
  const cur = voiceSettings(book);
  const next = { ...cur, ...changes };
  next.pitch = clampNum(Number(next.pitch), 0.5, 2);
  next.rate = clampNum(Number(next.rate), 0.5, 1.5);
  if (next.voiceURI === cur.voiceURI && next.pitch === cur.pitch && next.rate === cur.rate) return book;
  const b = clone(book);
  b.settings.voice = next;
  return b;
}

export function markBackedUp(book, isoString) {
  const b = clone(book);
  b.lastBackup = isoString;
  return b;
}

export function backupOverdue(book, now, days = 30) {
  if (Object.keys(book.cards).length === 0) return false;
  if (!book.lastBackup) return true;
  return now - new Date(book.lastBackup) > days * 24 * 3600 * 1000;
}

export function allPictoIds(book) {
  const ids = new Set();
  for (const c of Object.values(book.cards)) if (c.pictoId != null) ids.add(c.pictoId);
  for (const p of book.pages) if (p.iconPictoId != null) ids.add(p.iconPictoId);
  return [...ids];
}

// Every stored blob the book refers to (pictures and recordings), e.g. for backups.
export function allMediaIds(book) {
  const ids = new Set(allPictoIds(book));
  for (const c of Object.values(book.cards)) if (c.audioId) ids.add(c.audioId);
  return [...ids];
}
