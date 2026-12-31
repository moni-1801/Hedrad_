// Short one-sentence texts in cards are shown without a closing full stop; longer paragraphs keep theirs.
export function tagline(text) {
  const value = (text || '').trim();
  return /[.?!]\s+\S/.test(value) ? value : value.replace(/\.$/, '');
}
