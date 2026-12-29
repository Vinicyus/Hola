import { beforeAll, describe, expect, it } from 'vitest';
import 'fake-indexeddb/auto';
import type { DefaultScheduler } from 'ts-fsrs';
import { begin, emptyProgress, hint, localDay, Progress, submit } from '../learning/practice';
import { createScheduler } from '../learning/schedule';
import { backup, missingAttempts, readBackup } from './backup';
import { load, openDatabase, write } from './database';

let engine: DefaultScheduler;
let p: Progress;
const time = Date.parse('2026-03-03T12:00:00Z');
const day = localDay(time);
beforeAll(async () => {
  engine = await createScheduler();
  p = submit(
    hint(begin(emptyProgress(), 'review', time, day), time),
    engine,
    'la bolsa',
    time,
    day,
    'a',
  );
});
describe('persistence', () => {
  it('removes pending hidden cards from restored mixed rounds while retaining feedback', () => {
    const initial = begin(emptyProgress(), 'free', time, day, ['c049', 'c005', 'c002']);
    const hidden = ['c049', 'c005'];
    const restored = readBackup(backup({ ...initial, hidden }), engine).progress;
    expect(restored.session?.extra).toEqual(['c002']);
    expect(restored.session?.current).toBe('c002');
    const graded = submit(initial, engine, null, time, day, 'graded');
    const saved = readBackup(backup({ ...graded, hidden }), engine).progress;
    expect(saved.session?.extra).toEqual(['c049', 'c002']);
    expect(saved.session?.feedback).toBe(true);
    expect(saved.attempts).toEqual(graded.attempts);
  });
  it('restores a day with more than five introductions after lowering the limit', () => {
    let state: Progress = {
      ...emptyProgress(),
      settings: { checkAccents: true, sounds: true, autoplay: true, newPerDay: 7 },
    };
    for (let i = 0; i < 7; i++) {
      state = submit(
        begin({ ...state, session: null }, 'review', time, day),
        engine,
        null,
        time,
        day,
        String(i),
      );
    }
    state.settings = { ...state.settings!, newPerDay: 0 };
    expect(readBackup(backup(state), engine).progress).toEqual(state);
    expect(() =>
      readBackup(backup({ ...state, settings: { ...state.settings!, newPerDay: 101 } }), engine),
    ).toThrow();
  });
  it('preserves hidden cards, rejects duplicate or invalid IDs and accepts old backups', () => {
    expect(readBackup(backup(p), engine).progress.hidden).toBeUndefined();
    expect(readBackup(backup({ ...p, hidden: ['c049'] }), engine).progress.hidden).toEqual([
      'c049',
    ]);
    for (const hidden of [['c049', 'c049'], ['missing']])
      expect(() => readBackup(backup({ ...p, hidden }), engine)).toThrow();
  });
  it('round-trips extended sessions and rejects invalid round preferences', () => {
    const progress = begin(
      {
        ...emptyProgress(),
        settings: { checkAccents: true, sounds: false, autoplay: true, roundSize: 100 },
      },
      'free',
      time,
      day,
      Array.from({ length: 100 }, (_, i) => 'c' + (901 + i)),
    );
    expect(readBackup(backup(progress), engine).progress).toEqual(progress);
    for (const size of [0, -1, 101, 1.5, '10', null]) {
      const bad = JSON.parse(backup(progress));
      bad.progress.settings.roundSize = size;
      expect(() => readBackup(JSON.stringify(bad), engine)).toThrow();
    }
  });
  it('keeps settings and collection levels, and accepts files without the optional fields', () => {
    expect(readBackup(backup(emptyProgress()), engine).progress.settings).toBeUndefined();
    const progress = begin(
      { ...emptyProgress(), settings: { checkAccents: false, sounds: false, autoplay: true } },
      'free',
      time,
      day,
      ['c037'],
      'advanced',
    );
    expect(readBackup(backup(progress), engine).progress).toEqual(progress);
    const bad = JSON.parse(backup(progress));
    bad.progress.session.group = 'body';
    expect(() => readBackup(JSON.stringify(bad), engine)).toThrow();
    bad.progress.session.group = 'advanced';
    bad.progress.settings.sounds = 'yes';
    expect(() => readBackup(JSON.stringify(bad), engine)).toThrow();
  });
  it('restores interrupted feedback, genuine Dates, assistance and history', () => {
    const restored = readBackup(backup(p), engine).progress;
    expect(restored).toEqual(p);
    expect(restored.scheduled['c002'].dueAt).toBeInstanceOf(Date);
    expect(missingAttempts(p, emptyProgress())).toBe(1);
  });
  it('rejects unrelated, inconsistent and future files', () => {
    for (const mutate of [
      (x: ReturnType<typeof JSON.parse>) => (x.format = 'atlas'),
      (x: ReturnType<typeof JSON.parse>) => x.version++,
      (x: ReturnType<typeof JSON.parse>) => x.progress.attempts.push(x.progress.attempts[0]),
      (x: ReturnType<typeof JSON.parse>) => (x.progress.session.current = 'unknown'),
      (x: ReturnType<typeof JSON.parse>) =>
        (x.progress.scheduled.c002.dueAt = '2027-01-01T11:00:00Z'),
      (x: ReturnType<typeof JSON.parse>) => (x.progress.attempts[0].log.rating = 3),
    ]) {
      const file = JSON.parse(backup(p));
      mutate(file);
      expect(() => readBackup(JSON.stringify(file), engine)).toThrow();
    }
  });
  it('appends once and aborts a stale restore before changing stored progress', async () => {
    const db = await openDatabase('transaction-test');
    await write(db, p, 0);
    await write(db, { ...p, source: 'body' }, 1);
    await expect(write(db, emptyProgress(), 1, true)).rejects.toThrow();
    expect(await load(db)).toEqual({ progress: { ...p, source: 'body' }, revision: 2 });
    await write(db, emptyProgress(), 2, true);
    expect((await load(db)).progress).toEqual(emptyProgress());
    db.close();
  });
});
