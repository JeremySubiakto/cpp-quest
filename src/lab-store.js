// The programs kept in the code lab.
import { lab, saveLab } from './store.js';

export const newId = () => 'p' + Date.now().toString(36);
// Adds a program and makes it the open one. Used by samples and by the World 9 boss.
// `fresh`: an example that was changed since opens as a new copy, so its first version can always be had again.
// Otherwise the copy made from this very code opens, with what was changed in it. Other code never opens an older copy.
export function addProgram(name, code, input = '', fresh = false) {
  const same = lab.programs.find((p) => p.code === code || (!fresh && p.from === code));
  if (same) { lab.current = same.id; saveLab(same.id); return same; }
  let free = name;
  for (let n = 2; lab.programs.some((p) => p.name === free); n++) free = `${name} ${n}`;
  const p = { id: newId(), name: free, code, input, ...(fresh ? {} : { from: code }) };
  lab.programs.unshift(p);
  lab.current = p.id;
  saveLab(p.id);
  return p;
}
