export type Outcome = 'correct' | 'accent' | 'incorrect' | 'revealed';
export type Result = { outcome: Outcome; hinted: boolean };
export const unaided = (r: Result) => r.outcome === 'correct' && !r.hinted;

function normalize(text: string) {
  return text.normalize('NFC').trim().replace(/\s+/gu, ' ').toLowerCase();
}
function unaccent(text: string) {
  // Only remove acute accents on vowels. In particular, ñ and ü stay distinct.
  return text.replace(/[áéíóú]/g, (c) => 'aeiou'['áéíóú'.indexOf(c)]);
}
export function evaluate(input: string | null, accepted: string[], checkAccents = true): Outcome {
  if (input === null) return 'revealed';
  const answer = normalize(input);
  const forms = accepted.map(normalize);
  if (forms.includes(answer)) return 'correct';
  if (forms.some((form) => unaccent(form) === unaccent(answer)))
    return checkAccents ? 'accent' : 'correct';
  return 'incorrect';
}
