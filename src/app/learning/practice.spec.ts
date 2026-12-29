import { beforeAll, describe, expect, it } from 'vitest';
import type { DefaultScheduler } from 'ts-fsrs';
import {
  allIds,
  cards,
  entries,
  groups,
  groupKeys,
  pool,
  reviewOrder,
  collections,
} from '../catalog/catalog';
import { evaluate, unaided } from './grading';
import {
  advance,
  Attempt,
  begin,
  emptyProgress,
  enqueue,
  freePool,
  hint,
  hideCurrent,
  hold,
  localDay,
  reviewPlan,
  streak,
  submit,
  weakest,
  weaknessPool,
  weaknessDays,
  defaults,
} from './practice';
import { createScheduler, schedule } from './schedule';

const time = Date.parse('2026-01-01T12:00:00Z');
const day = localDay(time);
let engine: DefaultScheduler;
beforeAll(async () => {
  engine = await createScheduler();
});

describe('catalog and evaluation', () => {
  it('accepts regional equivalents including different noun genders and still requires articles', () => {
    for (const form of ['el móvil', 'el teléfono móvil', 'el celular', 'el teléfono celular'])
      expect(evaluate(form, cards['c012'].accepted)).toBe('correct');
    expect(evaluate('celular', cards['c012'].accepted)).toBe('incorrect');
    expect(evaluate('el telefono celular', cards['c012'].accepted)).toBe('accent');
    expect(evaluate('LA COMPUTADORA', cards['c003'].accepted)).toBe('correct');
    expect(evaluate('el computadora', cards['c003'].accepted)).toBe('incorrect');
    expect(evaluate('alegre', cards['c141'].accepted)).toBe('incorrect');
    expect(evaluate('alegre', cards['c139'].accepted)).toBe('correct');
  });
  it('keeps 1,000 distinct answers, sense cues, grammar and collections consistent', () => {
    expect(allIds).toHaveLength(1000);
    expect(collections).toHaveLength(25);
    expect(new Set(Object.values(cards).map((c) => c.accepted[0])).size).toBe(allIds.length);
    expect(
      new Set(Object.values(cards).map((c) => JSON.stringify([c.prompt.en, c.cue?.en]))).size,
    ).toBe(allIds.length);
    expect(pool(groupKeys).sort()).toEqual([...allIds].sort());
    expect([...reviewOrder].sort()).toEqual([...allIds].sort());
    for (const k of groupKeys) expect(new Set(groups[k].ids).size).toBe(groups[k].ids.length);
    expect(groups.general.ids.filter((id) => groups.body.ids.includes(id))).toHaveLength(4);
    for (const c of Object.values(cards)) {
      const e = entries[c.entryId];
      expect(e.example.es).toBeTruthy();
      expect(e.example.en).toBeTruthy();
      expect(c.prompt.en.split(' ').length).toBeLessThanOrEqual(4);
      expect(c.accepted.length).toBeGreaterThan(0);
      for (const form of c.accepted) expect(evaluate(form, c.accepted)).toBe('correct');
      if (e.partOfSpeech === 'noun') {
        expect(c.articleRule).toBe('required-definite');
        expect([
          e.article + ' ' + e.lemma,
          (e.gender === 'feminine' ? 'las ' : 'los ') + e.plural,
        ]).toContain(c.accepted[0]);
      }
    }
  });
  it('respects whitespace, case, canonical accents and all exact variants first', () => {
    expect(evaluate('  LA   ESTACIO\u0301N ', ['la estación'])).toBe('correct');
    expect(evaluate('la estacion', ['la estación'])).toBe('accent');
    expect(evaluate('si', ['sí', 'si'])).toBe('correct');
    expect(evaluate('no hay de que', cards['c025'].accepted)).toBe('accent');
    expect(evaluate(null, ['hola'])).toBe('revealed');
  });
  it.each([
    ['el ano', 'el año'],
    ['pinguino', 'pingüino'],
    ['la mano', 'las manos'],
    ['mano', 'la mano'],
    ['el mano', 'la mano'],
    ['nuebe', 'nueve'],
  ])('rejects %s for %s', (input, expected) => {
    expect(evaluate(input, [expected])).toBe('incorrect');
  });
});

describe('scheduled recall', () => {
  it('starts with 20, honours custom sizes and stops at the number of distinct available cards', () => {
    const initial = begin(emptyProgress(), 'free', time, day, allIds);
    expect(initial.session?.limit).toBe(20);
    const custom = { ...emptyProgress(), settings: { ...defaults, roundSize: 37 } };
    expect(begin(custom, 'free', time, day, allIds).session?.extra).toEqual(allIds.slice(0, 37));
    expect(begin(custom, 'free', time, day, groups.verbs.ids, 'verbs').session?.limit).toBe(37);
    expect(begin(custom, 'free', time, day, ['c001', 'c001', 'c002']).session?.limit).toBe(2);
    expect(begin(custom, 'review', time, day).session?.limit).toBe(10);
    const attempts = allIds.slice(0, 45).map((cardId, i): Attempt => ({
      id: String(i),
      cardId,
      mode: 'free',
      time,
      day,
      log: null,
      hinted: false,
      outcome: 'incorrect',
    }));
    expect(begin({ ...custom, attempts }, 'weak', time, day).session?.limit).toBe(37);
  });
  it('hides from mixed practice and queued reviews, preserves collection eligibility', () => {
    const p = hideCurrent(
      begin(enqueue(emptyProgress(), 'c049'), 'free', time, day, ['c049', 'c045']),
    );
    expect(p.session?.current).toBe('c045');
    expect(p.session?.limit).toBe(1);
    expect(p.attempts).toEqual([]);
    expect(freePool(p, undefined, 'new')).not.toContain('c049');
    expect(freePool(p, undefined, 'all')).not.toContain('c049');
    expect(freePool(p, 'foodAdvanced', 'all')).toContain('c049');
    expect(reviewPlan(p, time, day).ids).not.toContain('c049');
    expect(reviewPlan({ ...p, hidden: [] }, time, day).ids[0]).toBe('c049');
    expect(hideCurrent(p).session).toBeNull();
    const topic = begin(emptyProgress(), 'free', time, day, ['c049'], 'foodAdvanced');
    expect(hideCurrent(topic)).toBe(topic);
  });
  it('keeps feedback, weaknesses and attempt counts intact after hiding', () => {
    const p = hideCurrent(
      submit(begin(emptyProgress(), 'free', time, day, ['c049']), engine, null, time, day, 'miss'),
    );
    expect(freePool(p, undefined, 'seen')).toEqual([]);
    expect(weakest(p.attempts)).toEqual(['c049']);
    expect(p.attempts.length).toBe(1);
    expect(advance(p, time, day).session?.current).toBeNull();
    expect(freePool({ ...p, hidden: [] }, undefined, 'seen')).toEqual(['c049']);
  });
  it('prevents restarting a hinted card immediately without consuming a daily slot', () => {
    const p = hint(begin(emptyProgress(), 'review', time, day), time);
    const ended = { ...p, session: null };
    expect(reviewPlan(ended, time, day).ids).not.toContain(p.session!.current);
    expect(reviewPlan(ended, time, day).left).toBe(10);
    expect(reviewPlan(ended, time + hold, day).ids[0]).toBe(p.session!.current);
  });
  it('mixes topics for spaced repetition independently of the last collection', () => {
    const p = { ...emptyProgress(), source: 'advanced' as const };
    expect(reviewPlan(p, time, day).fresh.slice(0, 5)).toEqual([
      'c002',
      'c027',
      'c010',
      'c008',
      'c061',
    ]);
    expect(reviewPlan(p, time, day).fresh).toEqual(reviewPlan(emptyProgress(), time, day).fresh);
    expect(reviewPlan(p, time, day).left).toBe(10);
  });
  it('can ignore acute accents without folding ñ, ü or giving credit for hints', () => {
    expect(evaluate('la estacion', ['la estación'], false)).toBe('correct');
    expect(evaluate('el ano', ['el año'], false)).toBe('incorrect');
    expect(evaluate('el pinguino', ['el pingüino'], false)).toBe('incorrect');
    const p = begin(
      { ...emptyProgress(), settings: { ...defaults, checkAccents: false }, queued: ['c001'] },
      'review',
      time,
      day,
    );
    const good = submit(p, engine, 'la estacion', time, day, 'g');
    expect(good.attempts[0].log?.rating).toBe(3);
    expect(weakest(good.attempts)).toEqual([]);
    expect(
      submit(hint(p, time), engine, 'la estacion', time, day, 'h').attempts[0].log?.rating,
    ).toBe(1);
  });
  it('uses deterministic 10-minute retries and keeps assistance separate from correctness', () => {
    let p = hint(begin(emptyProgress(), 'review', time, day), time);
    const id = p.session!.current!;
    expect(submit(p, engine, ' ', time, day, '1')).toBe(p);
    p = submit(p, engine, cards[id].accepted[0], time, day, '1');
    expect(p.attempts[0].outcome).toBe('correct');
    expect(unaided(p.attempts[0])).toBe(false);
    expect(p.scheduled[id].dueAt.getTime()).toBe(time + hold);
    expect(submit(p, engine, null, time, day, '2')).toBe(p);
    expect(schedule(engine, id, undefined, p.attempts[0], time).card).toEqual(p.scheduled[id]);
    expect(reviewPlan(p, time + hold, day).ids[0]).toBe(id);
    expect(advance(p, time + hold, day).session?.current).not.toBe(id);
  });
  it('limits new introductions across sessions and retains unfinished due work across collections', () => {
    let p = { ...emptyProgress(), settings: { ...defaults, newPerDay: 5 } } as ReturnType<
      typeof emptyProgress
    >;
    for (let i = 0; i < 12; i++) {
      const d = Math.floor(i / 5),
        now = time + d * 86400000;
      const fresh = reviewPlan(p, now, day + d).fresh;
      expect(fresh).toHaveLength(5 - (i % 5));
      p = begin(p, 'review', now, day + d);
      const id = p.session!.current!;
      p = submit(p, engine, cards[id].accepted[0], now, day + d, String(i));
      p = { ...p, session: null };
    }
    p = { ...p, source: 'advanced' };
    const later = time + 10 * 86400000;
    expect(reviewPlan(p, later, day + 10).due).toHaveLength(12);
    expect(reviewPlan(p, later, day + 10).ids).toHaveLength(17);
    p = { ...p, settings: { ...defaults, roundSize: 10 } };
    expect(reviewPlan(p, later, day + 10).ids).toHaveLength(10);
    p = begin(p, 'review', later, day + 10);
    p = { ...p, settings: { ...defaults, roundSize: 1 } };
    for (let i = 0; i < 10; i++) {
      p = advance(submit(p, engine, null, later, day + 10, 'late' + i), later, day + 10);
    }
    expect(p.session?.current).toBeNull();
    p = { ...p, settings: defaults };
    const plan = reviewPlan(p, later, day + 10);
    expect(plan.due).toHaveLength(2);
    expect(plan.ids).toEqual([...plan.due, ...reviewOrder.slice(12, 22)]);
    expect(plan.left).toBe(10);
  });
  it('does not change due times, counts or mastery during extra practice', () => {
    let p = submit(begin(emptyProgress(), 'review', time, day), engine, null, time, day, 'a');
    const scheduled = p.scheduled;
    p = begin({ ...p, session: null }, 'weak', time + 5000, day);
    p = submit(p, engine, 'la bolsa', time + 5000, day, 'b');
    expect(p.scheduled).toBe(scheduled);
    expect(reviewPlan(p, time + hold, day).due).toEqual([]);
    expect(reviewPlan(p, time + hold + 5000, day).due).toEqual(['c002']);
    expect(reviewPlan(p, time + hold + 5000, day).left).toBe(9);
  });
  it('queues once and waits after extra exposure before first review', () => {
    let p = submit(
      begin(emptyProgress(), 'free', time, day, ['c040']),
      engine,
      null,
      time,
      day,
      'f',
    );
    p = enqueue(enqueue(p, 'c040'), 'c040');
    expect(p.queued).toEqual(['c040']);
    expect(freePool(p, undefined, 'seen')).toEqual(['c040']);
    expect(freePool(p, undefined, 'new')).toHaveLength(allIds.length - 1);
    expect(reviewPlan(p, time, day).fresh).not.toContain('c040');
    p = begin({ ...p, session: null }, 'review', time + hold, day);
    expect(p.session?.current).toBe('c040');
    expect(submit(p, engine, null, time + hold, day, 'g').queued).toEqual([]);
  });
  it('pauses hidden due cards and allows due-only review after restoring', () => {
    const graded = submit(
      begin(emptyProgress(), 'review', time, day),
      engine,
      null,
      time,
      day,
      'new',
    );
    const p = { ...graded, session: null, settings: { ...defaults, newPerDay: 0 } };
    expect(reviewPlan(p, time + hold, day).ids).toEqual(['c002']);
    const hidden = { ...p, hidden: ['c002'] };
    expect(reviewPlan(hidden, time + hold, day).ids).toEqual([]);
    expect(weaknessPool(hidden, time, day)).toEqual([]);
    expect(weaknessPool(p, time, day)).toEqual(['c002']);
  });
  it('rotates weak cards, retries misses sooner and allows a complete second pass', () => {
    const ids = ['c001', 'c002', 'c003'];
    const attempts = ids.map((cardId, i): Attempt => ({
      cardId,
      time: time - i,
      id: String(i),
      day,
      mode: 'free',
      outcome: 'incorrect',
      hinted: false,
      log: null,
    }));
    const p = { ...emptyProgress(), attempts };
    const grade = (cardId: string, ok: boolean): Attempt => ({
      ...attempts[0],
      mode: 'weak',
      cardId,
      time,
      outcome: ok ? 'correct' : 'incorrect',
    });
    attempts.push(grade('c001', true), grade('c002', false));
    expect(weaknessPool(p, time, day)).toEqual(['c003']);
    attempts.push(grade('c003', true));
    expect(weaknessPool(p, time, day)).toEqual(['c002']);
    expect(weaknessPool(p, time + hold, day)).toHaveLength(3);
    attempts.push(grade('c002', true));
    expect(weaknessPool(p, time, day)).toHaveLength(3);
  });
  it('selects queued, then seen, then unseen cards', () => {
    const p = submit(
      begin(emptyProgress(), 'free', time, day, ['c901']),
      engine,
      null,
      time,
      day,
      'seen',
    );
    expect(reviewPlan(enqueue(p, 'c900'), time + hold, day).fresh.slice(0, 3)).toEqual([
      'c900',
      'c901',
      'c002',
    ]);
  });
  it('uses local midnight for quotas', () => {
    expect(localDay(+new Date(2026, 2, 2, 0)) - localDay(+new Date(2026, 2, 1, 23, 59))).toBe(1);
  });
});

describe('weakness ranking', () => {
  it('weights separate days, ignores repetition and eventually lets a card leave', () => {
    function attempt(
      cardId: string,
      d: number,
      outcome: Attempt['outcome'],
      hinted = false,
    ): Attempt {
      return {
        cardId,
        day: d,
        id: cardId + d,
        time: d * 86400000,
        outcome,
        hinted,
        log: null,
        mode: 'free',
      };
    }
    const list = [
      attempt('a', 1, 'incorrect'),
      attempt('a', 2, 'incorrect'),
      attempt('b', 2, 'incorrect'),
      attempt('c', 2, 'accent'),
      attempt('d', 2, 'correct', true),
      attempt('e', 2, 'correct'),
    ];
    expect(weakest(list)).toEqual(['a', 'b', 'd', 'c']);
    const tries = [
      attempt('a', 1, 'revealed'),
      attempt('a', 1, 'correct'),
      attempt('a', 2, 'correct'),
      attempt('a', 3, 'correct'),
    ];
    expect(weakest(tries)).toEqual(['a']);
    expect(weaknessDays(tries.slice(0, 2), 'a', 1).remaining).toBe(3);
    expect(weaknessDays(tries, 'a', 3).remaining).toBe(1);
    expect(weaknessDays(list, 'c', 2).remaining).toBe(2);
    expect(weakest([...tries, attempt('a', 4, 'correct')])).toEqual([]);
    expect(streak(tries, 4)).toBe(3);
  });
});
