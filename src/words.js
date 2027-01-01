// The language of the words. Every sentence stands in the code in English, as tr`...`. In Indonesian it is looked up in
// content/id/said.js, where {1}, {2} stand for what is filled in. Buttons and labels are English in both.
let said = null;
export const speak = (list) => { said = list; };
export const voice = () => (said ? 'id' : 'en'); // the language of what tr() gives
export const inLang = (html) => (said ? `<bdi lang="id">${html}</bdi>` : html); // words from the lessons among English ones: a screen reader changes its voice
export const key = (text) => text; // marks a sentence that tr() gets later
export const missed = new Set(); // sentences without a translation, for the tests
export function tr(text, ...fill) {
  const en = typeof text === 'string' ? text : text.reduce((all, part, i) => `${all}{${i}}${part}`);
  if (said && !(en in said)) missed.add(en);
  const line = (said && said[en]) || en;
  return fill.length ? line.replace(/\{(\d+)\}/g, (_, n) => fill[n - 1]) : line;
}
