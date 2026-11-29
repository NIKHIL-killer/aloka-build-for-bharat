// Nudge only plausible continuations of words already supported by the
// decoder. A context hint cannot insert the first token of a college name.
export function prefixNudge(sequences, boost = 0.7, margin = 3.3) {
  const entries = sequences.map(sequence => sequence.map(Number)).filter(sequence => sequence.length > 1);
  return (inputIds, scores) => {
    const width = scores.dims.at(-1);
    for (let row = 0; row < inputIds.length; row++) {
      const history = inputIds[row];
      const targets = new Set();
      for (const sequence of entries) {
        for (let n = Math.min(history.length, sequence.length - 1); n >= 1; n--) {
          let match = true;
          for (let j = 0; j < n; j++) {
            if (Number(history[history.length - n + j]) !== sequence[j]) { match = false; break; }
          }
          if (match) { targets.add(sequence[n]); break; }
        }
      }
      if (!targets.size) continue;
      const start = row * width;
      let best = -Infinity;
      for (let i = 0; i < width; i++) best = Math.max(best, scores.data[start + i]);
      for (const token of targets) {
        if (token >= 0 && token < width && scores.data[start + token] >= best - margin) {
          scores.data[start + token] += boost;
        }
      }
    }
    return scores;
  };
}

export function contextualTerms({name, domain}, language) {
  const terms = [];
  if (typeof name === 'string' && name.length <= 95) {
    terms.push(name);
    if (name === 'NIT Warangal' || name === 'National Institute of Technology Warangal') {
      terms.push('NIT Warangal');
      if (language === 'hi') terms.push('एन आई टी वरंगल', 'एनआईटी वारंगल');
    }
    if (name === 'Osmania University' && language === 'hi') terms.push('उस्मानिया यूनिवर्सिटी');
  }
  if (domain === 'mca') terms.push('NIMCET', 'TG ICET');
  if (domain === 'jee') terms.push('JEE Main', 'JEE Advanced', 'JoSAA');
  return [...new Set(terms)].slice(0, 6);
}
