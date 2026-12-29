// The practice bank: problems, quick drills and phrases. It loads only when a practice screen opens.
export const TOPICS = [
  { id: 'loops', name: 'First programs', about: 'Print, math, if and for' },
  { id: 'text', name: 'Functions and text', about: 'Words, letters and return' },
  { id: 'lists', name: 'Lists', about: 'Vectors, searching, pairs' },
  { id: 'structs', name: 'Structs and classes', about: 'Group values, hide fields' },
  { id: 'tools', name: 'Map, set and sort', about: 'Count, look up, put in order' },
  { id: 'ends', name: 'Two ends and windows', about: 'One pass, not two loops' },
  { id: 'stacks', name: 'Stacks and queues', about: 'Last in first out, first in first out' },
  { id: 'search', name: 'Searching by halves', about: 'Throw half away each time' },
  { id: 'links', name: 'Linked lists and trees', about: 'Pointers and shapes' },
  { id: 'steps', name: 'Small steps', about: 'Recursion and dynamic programming' },
  { id: 'grids', name: 'Grids and paths', about: 'Maps, islands, the shortest way' },
  { id: 'contest', name: 'Contest math and speed', about: 'Big numbers, big inputs' },
  { id: 'files', name: 'Files and text data', about: 'CSV, logs and reports' },
];
export const topicById = (id) => TOPICS.find((t) => t.id === id) || null;

const order = (list) => list.sort((a, b) => TOPICS.findIndex((t) => t.id === a.topic) - TOPICS.findIndex((t) => t.id === b.topic) || a.hard - b.hard);
let bank = null;
export function loadBank() {
  if (!bank) {
    bank = Promise.all(['problems-1', 'problems-2', 'problems-3', 'problems-4', 'drills-1', 'drills-2'].map((f) => import(`../content/${f}.js`))).then((files) => {
      const problems = order(files.flatMap((m) => m.problems || []).map((p) => Object.assign(p, { kind: 'problem', topicName: (topicById(p.topic) || {}).name || 'Practice' })));
      const drills = files.flatMap((m) => m.drills || []);
      return { problems, drills, problemById: new Map(problems.map((p) => [p.id, p])), drillById: new Map(drills.map((d) => [d.id, d])) };
    });
    bank.catch(() => { bank = null; }); // a lost connection: the next visit tries again
  }
  return bank;
}
export const loadPhrases = () => import('../content/phrases.js').then((m) => m.phrases);
export const loadSamples = () => import('../content/samples.js').then((m) => m.samples);
