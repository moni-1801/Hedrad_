// FAQ search: finds questions related to any typed word, in any order, with the best match first.
const COMMON = new Set(('a about an and any are at be can could did do does for from has have how i if in is it me my of on or please '
  + 'tell that the there this to was we what when where which who why will with would you your').split(' '));

const wordsOf = text => text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim().split(' ').filter(Boolean);

// True when the words differ by a small typing mistake: one letter, or two in long words.
function isTypo(a, b) {
  const limit = a.length >= 8 ? 2 : a.length >= 5 ? 1 : 0;
  if (!limit || Math.abs(a.length - b.length) > limit || a[0] !== b[0]) return false;
  let beforeLast = [];
  let last = Array.from({ length: b.length + 1 }, (_, index) => index);
  for (let i = 1; i <= a.length; i += 1) {
    const row = [i];
    for (let j = 1; j <= b.length; j += 1) {
      row[j] = Math.min(last[j] + 1, row[j - 1] + 1, last[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) row[j] = Math.min(row[j], beforeLast[j - 2] + 1);
    }
    beforeLast = last;
    last = row;
  }
  return last[b.length] <= limit;
}

const isMatch = (typed, word) => word.startsWith(typed) || (typed.length > 2 && word.includes(typed));
// Related forms, such as "fireproof" and "fire", or a small typing mistake.
const isRelated = (typed, word) => (word.length > 3 && typed.startsWith(word)) || isTypo(typed, word);

export function faqEntry(question, answer) {
  return { question: wordsOf(question), answer: wordsOf(answer) };
}

// Returns the positions of the matching entries, best first, or null when nothing is typed.
export function searchFaqs(query, entries) {
  const all = wordsOf(query);
  if (!all.length) return null;
  const main = all.filter(word => !COMMON.has(word));
  const typed = [...new Set((main.length ? main : all).map(word => (word.length > 3 ? word.replace(/s$/, '') : word)))];
  const scores = entries.map(() => 0);
  typed.forEach(word => {
    let test = isMatch;
    let strength = 1;
    if (!entries.some(entry => [...entry.question, ...entry.answer].some(other => isMatch(word, other)))) {
      test = isRelated;
      strength = 0.6;
    }
    const found = entries.map(entry => (entry.question.some(other => test(word, other)) ? 1.5 : entry.answer.some(other => test(word, other)) ? 1 : 0));
    // A word that is in few questions says more than a word that is in almost all of them.
    const value = strength * Math.log(1 + entries.length / (found.filter(Boolean).length || 1));
    found.forEach((weight, index) => { scores[index] += weight * value; });
  });
  const best = Math.max(...scores);
  return scores.map((score, index) => ({ score, index }))
    .filter(({ score }) => score > 0 && score >= best * 0.3)
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .map(({ index }) => index);
}
