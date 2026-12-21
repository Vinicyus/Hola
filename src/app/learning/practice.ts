import type { DefaultScheduler, DefaultSchedulerCard, DefaultSchedulerRevlog } from 'ts-fsrs';
import { cards, Group, groups, allIds, reviewOrder } from '../catalog/catalog';
import { evaluate, Result } from './grading';
import { schedule } from './schedule';

export type Mode = 'review' | 'weak' | 'free';
export type Focus = 'all' | 'new' | 'seen';
export const defaults = { checkAccents: true, sounds: true, autoplay: true, roundSize: 20 };
export const maxRoundSize = 100;
export function validRoundSize(size: number) {
  return Number.isInteger(size) && size >= 1 && size <= maxRoundSize;
}
export type Preferences = typeof defaults;
export type Attempt = Result & {
  id: string;
  cardId: string;
  mode: Mode;
  time: number;
  day: number;
  log: DefaultSchedulerRevlog | null;
};
export type Session = {
  group?: Group;
  focus?: Focus;
  mode: Mode;
  start: number;
  current: string | null;
  limit: number;
  extra: string[];
  hinted: boolean;
  feedback: boolean;
};
export type Progress = {
  hidden?: string[];
  settings?: Omit<Preferences, 'roundSize'> & { roundSize?: number };
  source: Group;
  queued: string[];
  cooldown: Record<string, number>;
  scheduled: Record<string, DefaultSchedulerCard>;
  session: Session | null;
  attempts: Attempt[];
};
export const emptyProgress = (): Progress => ({
  source: 'general',
  queued: [],
  cooldown: {},
  scheduled: {},
  session: null,
  attempts: [],
});
export function localDay(time: number) {
  const d = new Date(time);
  return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000;
}
export const dailyLimit = 5;
export function roundSize(p: Progress) {
  return p.settings?.roundSize ?? defaults.roundSize;
}
export const hold = 600000;
export function introduced(p: Progress, day: number) {
  return p.attempts.filter((a) => a.day === day && a.log?.lastReviewAt === null).length;
}
export function reviewPlan(
  p: Progress,
  now: number,
  day: number,
  exclude: string[] = [],
  limit = roundSize(p),
) {
  const available = (id: string) => !exclude.includes(id) && (p.cooldown[id] ?? 0) <= now;
  const dueAt = (id: string) => p.scheduled[id].dueAt.getTime();
  const scheduled = Object.keys(p.scheduled);
  const due = scheduled
    .filter((id) => available(id) && dueAt(id) <= now)
    .sort((a, b) => dueAt(a) - dueAt(b) || a.localeCompare(b));
  const left = Math.max(0, dailyLimit - introduced(p, day));
  const pool = [...new Set([...p.queued, ...reviewOrder])].filter((id) => !p.scheduled[id]);
  const fresh = pool.filter(available).slice(0, left);
  const upcoming = [
    ...scheduled.map((id) => Math.max(dueAt(id), p.cooldown[id] ?? 0)),
    ...(left ? pool.map((id) => p.cooldown[id] ?? 0) : []),
  ].filter((t) => t > now);
  return {
    due,
    fresh,
    left,
    next: Math.min(...upcoming),
    ids: [...due, ...fresh].slice(0, Math.max(0, limit - exclude.length)),
  };
}

function penalty(a: Result) {
  if (a.outcome === 'revealed') return 3;
  if (a.hinted || a.outcome === 'incorrect') return 2;
  return a.outcome === 'accent' ? 1 : 0;
}
function weighted(costs: number[]) {
  return costs.slice(0, 4).reduce((sum, n, i) => sum + n * (8 >> i), 0);
}
export function weaknessDays(attempts: Attempt[], id: string, today: number) {
  const costs = [
    ...(dailyCosts(attempts.filter((a) => a.cardId === id))
      .get(id)
      ?.days.values() ?? []),
  ].reverse();
  let remaining = 0;
  while (weighted(costs) >= 4) {
    costs.unshift(0);
    remaining++;
  }
  return { remaining, practiced: attempts.some((a) => a.cardId === id && a.day === today) };
}
function dailyCosts(attempts: Attempt[]) {
  const byCard = new Map<string, { days: Map<number, number>; last: number }>();
  for (const a of attempts) {
    const data = byCard.get(a.cardId) ?? { days: new Map<number, number>(), last: 0 };
    const cost = penalty(a);
    data.days.set(a.day, Math.max(data.days.get(a.day) ?? 0, cost));
    if (cost) data.last = Math.max(data.last, a.time);
    byCard.set(a.cardId, data);
  }
  return byCard;
}
export function weakest(attempts: Attempt[]) {
  return [...dailyCosts(attempts)]
    .map(([id, { days, last }]) => ({
      id,
      last,
      score: weighted([...days.values()].reverse()),
    }))
    .filter((c) => c.score >= 4)
    .sort((a, b) => b.score - a.score || b.last - a.last || a.id.localeCompare(b.id))
    .map((c) => c.id);
}

export function freePool(p: Progress, group: Group | undefined, focus: Focus) {
  const seen = new Set(p.attempts.map((a) => a.cardId));
  const hidden = new Set(group ? [] : p.hidden);
  return (group ? groups[group].ids : allIds).filter(
    (id) => !hidden.has(id) && (focus === 'all' || seen.has(id) === (focus === 'seen')),
  );
}

// Drop an unanswered prompt without fabricating an attempt. A graded prompt
// stays in the recap and is simply excluded from future mixed rounds.
export function hideCurrent(p: Progress): Progress {
  const s = p.session;
  if (!s?.current || s.mode !== 'free' || s.group || p.hidden?.includes(s.current)) return p;
  const hidden = [...(p.hidden ?? []), s.current];
  if (s.feedback) return { ...p, hidden };
  const extra = s.extra.filter((id) => id !== s.current);
  const current = extra[p.attempts.length - s.start] ?? null;
  const session = extra.length
    ? { ...s, extra, current, limit: extra.length, hinted: false }
    : null;
  return { ...p, hidden, session };
}
export function shuffled(ids: string[], random: () => number) {
  const list = [...ids];
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}
export function begin(
  p: Progress,
  mode: Mode,
  now: number,
  day: number,
  free: string[] = [],
  group?: Group,
  focus: Focus = 'all',
): Progress {
  if (p.session?.current) return p;
  const ids =
    mode === 'review'
      ? reviewPlan(p, now, day).ids
      : mode === 'weak'
        ? weakest(p.attempts).slice(0, roundSize(p))
        : [...new Set(free)].slice(0, roundSize(p));
  if (!ids.length) return p;
  return {
    ...p,
    source: group ?? p.source,
    session: {
      ...(mode === 'free' ? { group, focus } : {}),
      mode,
      start: p.attempts.length,
      current: ids[0],
      limit: ids.length,
      extra: mode === 'review' ? [] : ids,
      hinted: false,
      feedback: false,
    },
  };
}
export function hint(p: Progress, now: number): Progress {
  const s = p.session;
  if (!s?.current || s.feedback || s.hinted) return p;
  // A learner who ends a hinted prompt still needs a gap before a fresh attempt.
  return {
    ...p,
    session: { ...s, hinted: true },
    cooldown: { ...p.cooldown, [s.current]: now + hold },
  };
}
export function submit(
  p: Progress,
  engine: DefaultScheduler,
  input: string | null,
  time: number,
  day: number,
  attemptId: string,
): Progress {
  const s = p.session;
  if (!s?.current || s.feedback || input?.trim() === '') return p;
  const id = s.current;
  const result = {
    outcome: evaluate(input, cards[id].accepted, p.settings?.checkAccents),
    hinted: s.hinted,
  };
  const change = s.mode === 'review' ? schedule(engine, id, p.scheduled[id], result, time) : null;
  const attempt: Attempt = {
    ...result,
    mode: s.mode,
    id: attemptId,
    cardId: id,
    time,
    day,
    log: change?.revlog ?? null,
  };
  return {
    ...p,
    attempts: [...p.attempts, attempt],
    session: { ...s, feedback: true },
    cooldown: change ? p.cooldown : { ...p.cooldown, [id]: time + hold },
    scheduled: change ? { ...p.scheduled, [id]: change.card } : p.scheduled,
    queued: change ? p.queued.filter((c) => c !== id) : p.queued,
  };
}
export function enqueue(p: Progress, id: string): Progress {
  return p.scheduled[id] || p.queued.includes(id) ? p : { ...p, queued: [...p.queued, id] };
}
export function advance(p: Progress, time: number, day: number): Progress {
  const s = p.session;
  if (!s?.current || !s.feedback) return p;
  const done = p.attempts.slice(s.start).map((a) => a.cardId);
  const next =
    s.mode === 'review' ? reviewPlan(p, time, day, done, s.limit).ids[0] : s.extra[done.length];
  return {
    ...p,
    session: {
      ...s,
      current: done.length < s.limit ? (next ?? null) : null,
      feedback: false,
      hinted: false,
    },
  };
}
export function streak(attempts: Attempt[], today: number) {
  const days = new Set(attempts.map((a) => a.day));
  let day = days.has(today) ? today : today - 1;
  let count = 0;
  while (days.has(day--)) count++;
  return count;
}
