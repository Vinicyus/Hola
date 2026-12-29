import type { DefaultScheduler } from 'ts-fsrs';
import { cards, catalogVersion, groups, Group } from '../catalog/catalog';
import {
  Progress,
  maxNewPerDay,
  validDailyLimit,
  hold,
  validRoundSize,
} from '../learning/practice';
import { schedule, policyVersion } from '../learning/schedule';

export const versions = { version: 1, catalog: catalogVersion, policy: policyVersion };
export function backup(p: Progress, created = new Date()) {
  return JSON.stringify({
    format: 'hola',
    ...versions,
    created: created.toISOString(),
    progress: p,
  });
}
function check(ok: unknown): asserts ok {
  if (!ok) throw new Error('Invalid Hola data');
}
const record = (v: unknown) => v !== null && typeof v === 'object' && !Array.isArray(v);
const timestamp = (n: number) => Number.isSafeInteger(n) && n > 0 && n <= 8640000000000000;
const known = (id: string) => typeof id === 'string' && Object.hasOwn(cards, id);
const ids = (list: string[]) =>
  Array.isArray(list) && list.every(known) && new Set(list).size === list.length;
const validMode = (mode: string) => ['review', 'weak', 'free'].includes(mode);

export function validate(p: Progress, engine: DefaultScheduler) {
  check(
    record(p) && Object.hasOwn(groups, p.source) && typeof p.source === 'string' && ids(p.queued),
  );
  check(Array.isArray(p.attempts) && record(p.cooldown) && record(p.scheduled));
  if (p.hidden !== undefined) check(ids(p.hidden));
  if (p.settings !== undefined) {
    check(
      record(p.settings) &&
        typeof p.settings.checkAccents === 'boolean' &&
        typeof p.settings.sounds === 'boolean' &&
        typeof p.settings.autoplay === 'boolean' &&
        (p.settings.nightMode === undefined || typeof p.settings.nightMode === 'boolean') &&
        (p.settings.newPerDay === undefined || validDailyLimit(p.settings.newPerDay)) &&
        (p.settings.roundSize === undefined || validRoundSize(p.settings.roundSize)),
    );
  }
  check(Object.entries(p.cooldown).every(([id, time]) => known(id) && timestamp(time)));
  const seen = new Set<string>();
  const scheduled: Progress['scheduled'] = {};
  const extra = new Map<string, number>();
  const newCounts = new Map<number, number>();
  for (const a of p.attempts) {
    check(
      record(a) &&
        known(a.cardId) &&
        validMode(a.mode) &&
        typeof a.id === 'string' &&
        a.id.length > 0 &&
        !seen.has(a.id),
    );
    seen.add(a.id);
    check(
      timestamp(a.time) &&
        Number.isSafeInteger(a.day) &&
        Math.abs(Math.floor(a.time / 86400000) - a.day) <= 1,
    );
    check(
      typeof a.hinted === 'boolean' &&
        ['correct', 'accent', 'incorrect', 'revealed'].includes(a.outcome),
    );
    if (a.mode === 'review') {
      const previous = scheduled[a.cardId];
      if (!previous) {
        const count = (newCounts.get(a.day) ?? 0) + 1;
        check(count <= maxNewPerDay);
        newCounts.set(a.day, count);
      }
      check(a.time >= (previous?.dueAt.getTime() ?? 0) && a.time >= (extra.get(a.cardId) ?? 0));
      // Replay the pinned policy. A valid JSON shape alone doesn't prove dates or history agree.
      const result = schedule(engine, a.cardId, previous, a, a.time);
      check(sameFields(a.log, result.revlog));
      scheduled[a.cardId] = result.card;
    } else {
      check(a.log === null);
      extra.set(a.cardId, a.time + hold);
    }
  }
  for (const [id, until] of extra) check(p.cooldown[id] >= until);
  check(Object.keys(p.scheduled).length === Object.keys(scheduled).length);
  for (const [id, state] of Object.entries(scheduled)) check(sameFields(p.scheduled[id], state));
  check(p.queued.every((id) => !scheduled[id]));
  const s = p.session;
  if (s !== null) {
    check(
      record(s) &&
        validMode(s.mode) &&
        Number.isSafeInteger(s.start) &&
        s.start >= 0 &&
        s.start <= p.attempts.length,
    );
    check(typeof s.feedback === 'boolean' && typeof s.hinted === 'boolean' && ids(s.extra));
    check(validRoundSize(s.limit));
    check(s.extra.length === (s.mode === 'review' ? 0 : s.limit));
    if (s.focus !== undefined) check(s.mode === 'free' && ['all', 'seen', 'new'].includes(s.focus));
    if (s.group !== undefined) {
      const group: Group = s.group;
      check(
        s.mode === 'free' &&
          typeof group === 'string' &&
          Object.hasOwn(groups, group) &&
          s.extra.every((id) => groups[group].ids.includes(id)),
      );
    }
    const done = p.attempts.slice(s.start);
    check(done.length <= s.limit && ids(done.map((a) => a.cardId)));
    check(
      done.every((a, i) => a.mode === s.mode && (s.mode === 'review' || s.extra[i] === a.cardId)),
    );
    if (s.current === null) check(!s.feedback && !s.hinted && done.length > 0);
    else {
      check(known(s.current));
      if (s.feedback) check(done.at(-1)?.cardId === s.current && done.at(-1)?.hinted === s.hinted);
      else
        check(
          done.length < s.limit &&
            !done.some((a) => a.cardId === s.current) &&
            (s.mode === 'review' || s.extra[done.length] === s.current),
        );
    }
    // Older sessions may carry a preselected queue. Preserve graded cards and feedback.
    if (s.mode === 'review' && s.current && !s.feedback && p.hidden?.includes(s.current)) {
      return { ...p, session: done.length ? { ...s, current: null, hinted: false } : null };
    }
    if (s.mode !== 'review' && !s.group && p.hidden?.length) {
      const pending = s.extra.slice(done.length).filter((id) => !p.hidden?.includes(id));
      if (pending.length + done.length < s.extra.length) {
        const extra = [...s.extra.slice(0, done.length), ...pending];
        if (!extra.length) return { ...p, session: null };
        const current = s.feedback ? s.current : (pending[0] ?? null);
        p = {
          ...p,
          session: {
            ...s,
            extra,
            limit: extra.length,
            current,
            hinted: current === s.current && s.hinted,
          },
        };
      }
    }
  }
  return p;
}
function sameFields(actual: unknown, expected: object) {
  if (!record(actual)) return false;
  const values = actual as Record<string, unknown>;
  return (
    Object.keys(values).length === Object.keys(expected).length &&
    Object.entries(expected).every(([key, value]) => {
      const given = values[key];
      if (value instanceof Date)
        return given instanceof Date && given.getTime() === value.getTime();
      if (typeof value === 'number' && !Number.isInteger(value))
        return typeof given === 'number' && Math.abs(given - value) < 1e-8;
      return given === value;
    })
  );
}
export function readBackup(
  text: string,
  engine: DefaultScheduler,
): { created: string; progress: Progress } {
  const file = JSON.parse(text, (k, v) =>
    ['lastReviewAt', 'dueAt', 'reviewTime'].includes(k) && typeof v === 'string' ? new Date(v) : v,
  );
  check(
    file?.format === 'hola' &&
      file.version === versions.version &&
      file.policy === policyVersion &&
      file.catalog === catalogVersion,
  );
  check(typeof file.created === 'string' && new Date(file.created).toISOString() === file.created);
  return { created: file.created, progress: validate(file.progress, engine) };
}
export function missingAttempts(p: Progress, incoming: Progress) {
  const retained = new Set(incoming.attempts.map((a) => a.id));
  return p.attempts.filter((a) => !retained.has(a.id)).length;
}
