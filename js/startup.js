import { DEFAULT_BACKGROUND, OLD_DEFAULT_BACKGROUNDS, PALETTE, MIN_STRIPS, MAX_STRIPS, fitCardsToGrid, SENTENCE_MAX } from "./model.js";

// Loads the stored book. A failed read must never be mistaken for "nothing stored",
// otherwise a new empty book would overwrite the real one.

export class LoadError extends Error {
  constructor(cause) {
    super("Das Buch konnte nicht geladen werden.");
    this.name = "LoadError";
    this.cause = cause;
  }
}

export async function loadInitialBook(load, create) {
  let book;
  try {
    book = await load();
  } catch (e) {
    throw new LoadError(e);
  }
  if (!book) return { book: create(), fresh: true };
  // Drop sentence entries whose card no longer exists (e.g. from an old or edited file).
  // Older books allowed 8 cards in the sentence: keep the first SENTENCE_MAX, the rest go back to the board.
  if (Array.isArray(book.sentence)) book.sentence = book.sentence.filter((id) => id in (book.cards ?? {})).slice(0, SENTENCE_MAX);
  else book.sentence = [];
  // Once per book: an earlier default colour becomes the current yellow; own colours stay.
  if (book.settings && book.settings.palette !== PALETTE) {
    if (OLD_DEFAULT_BACKGROUNDS.includes(book.settings.background)) book.settings.background = DEFAULT_BACKGROUND;
    book.settings.palette = PALETTE;
  }
  // Square grid (as many places per strip as strips, 2-4 strips): move cards of older books.
  if (book.settings && book.cards) {
    const n = book.settings.stripCount;
    book.settings.stripCount = Math.max(MIN_STRIPS, Math.min(MAX_STRIPS, Number.isInteger(n) ? n : MAX_STRIPS));
    book = fitCardsToGrid(book);
  }
  return { book, fresh: false };
}
