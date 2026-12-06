// Unicode range of accent marks once a letter is split from its accent.
const ACCENT_MARKS = /[̀-ͯ]/g;

// Makes search ignore case and accents: "Épagneul" matches "epagneul".
export function toSearchText(value: string): string {
  return value
    .normalize('NFD') // "é" becomes "e" + "´"
    .replace(ACCENT_MARKS, '')
    .toLowerCase()
    .trim();
}
