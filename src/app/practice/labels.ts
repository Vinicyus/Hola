import { Result } from '../learning/grading';
export const modeNames = {
  review: 'Spaced repetition',
  free: 'Free practice',
  weak: 'Weakness training',
};
export function attemptLabel(r: Result) {
  switch (r.outcome) {
    case 'correct':
      return r.hinted ? 'Correct with a hint' : 'Correct';
    case 'incorrect':
      return 'Incorrect';
    case 'revealed':
      return 'Answer revealed';
    case 'accent':
      return 'Check the accent';
  }
}
