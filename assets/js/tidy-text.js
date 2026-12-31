// Text from the admin panel is shown as typed, with spaces fixed so that no single word hangs on the last line.
const NBSP = '\u00a0';
export function tidyText(value) {
  const text = (value || '').trim()
    .replace(/\b(Cooke|RT|Kraft|Made|an?) (?=\w)/gi, `$1${NBSP}`)
    .replace(/(\d) (?=(?:mm|kg|sq|ft|days|weeks)\b)/g, `$1${NBSP}`);
  if (text.split(/\s+/).length < 4) return text;
  return text.replace(/ (\S{1,12})$/, `${NBSP}$1`);
}
