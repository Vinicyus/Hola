import { DefaultScheduler, DefaultSchedulerCard, Rating } from 'ts-fsrs';
import { Result, unaided } from './grading';

export const policyVersion = 'fsrs7-1';
export const createScheduler = () =>
  DefaultScheduler({
    version: 'FSRS-7',
    desiredRetention: 0.9,
    enableFuzz: false,
    enableShortTerm: true,
    learningSteps: ['10m'],
    relearningSteps: ['10m'],
    allowModelOverride: false,
  });
export function schedule(
  engine: DefaultScheduler,
  id: string,
  previous: DefaultSchedulerCard | undefined,
  result: Result,
  time: number,
) {
  const now = new Date(time);
  const card = previous ?? engine.newCard({ cardId: id, now });
  return engine.review({ card, grade: unaided(result) ? Rating.Good : Rating.Again, now });
}
