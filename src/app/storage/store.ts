import { computed, Injectable, signal } from '@angular/core';
import type { DefaultScheduler } from 'ts-fsrs';
import { Group } from '../catalog/catalog';
import {
  advance,
  defaults,
  Focus,
  freePool,
  shuffled,
  begin,
  emptyProgress,
  enqueue,
  hint,
  localDay,
  Mode,
  Progress,
  reviewPlan,
  streak,
  submit,
  weaknessPool,
} from '../learning/practice';
import { createScheduler } from '../learning/schedule';
import { load, openDatabase, write } from './database';
import { validate } from './backup';

@Injectable({ providedIn: 'root' })
export class Store {
  readonly data = signal(emptyProgress());
  readonly settings = computed(() => ({ ...defaults, ...this.data().settings }));
  readonly focus = signal<Focus>('all');
  readonly now = signal(Date.now());
  readonly today = computed(() => localDay(this.now()));
  readonly plan = computed(() => reviewPlan(this.data(), this.now(), this.today()));
  readonly weak = computed(() => weaknessPool(this.data(), this.now(), this.today()));
  readonly streak = computed(() => streak(this.data().attempts, this.today()));
  readonly warning = signal('');
  readonly ready = signal(false);
  readonly busy = signal(false);
  private db?: IDBDatabase;
  private revision = 0;
  private writes = Promise.resolve();
  engine!: DefaultScheduler;
  async initialize() {
    try {
      this.engine = await createScheduler();
    } catch {
      this.warning.set('Review engine unavailable. Reopen Hola when connected.');
      return;
    }
    try {
      const db = await openDatabase();
      const saved = await load(db);
      this.revision = saved.revision;
      this.db = db;
      this.data.set(validate(saved.progress, this.engine));
    } catch {
      this.warning.set(
        'Saved progress unavailable. Existing data is untouched. New work stays in this tab. Download a backup before leaving.',
      );
    }
    this.ready.set(true);
  }
  refresh() {
    this.now.set(Date.now());
  }
  update(progress: Progress) {
    if (this.busy() || !this.ready() || progress === this.data()) return;
    this.data.set(progress);
    this.refresh();
    this.writes = this.writes.then(async () => {
      if (!this.db || this.warning()) return;
      try {
        await write(this.db, progress, this.revision);
        this.revision++;
      } catch {
        this.warning.set(
          'Could not save. Storage may be full or another tab changed progress. Download a backup before reloading.',
        );
      }
    });
  }
  async restore(progress: Progress) {
    if (!this.db || this.busy()) throw new Error('Storage unavailable');
    this.busy.set(true);
    try {
      await this.writes;
      await write(this.db, validate(progress, this.engine), this.revision, true);
      this.revision++;
      this.data.set(progress);
      this.warning.set('');
      this.refresh();
    } finally {
      this.busy.set(false);
    }
  }
  start(mode: Mode, group?: Group, focus: Focus = 'all') {
    this.refresh();
    const free = mode === 'free' ? shuffled(freePool(this.data(), group, focus), Math.random) : [];
    this.update(begin(this.data(), mode, this.now(), this.today(), free, group, focus));
  }
  help() {
    this.update(hint(this.data(), Date.now()));
  }
  answer(input: string | null) {
    this.refresh();
    this.update(
      submit(this.data(), this.engine, input, this.now(), this.today(), crypto.randomUUID()),
    );
  }
  next() {
    this.refresh();
    this.update(advance(this.data(), this.now(), this.today()));
  }
  queue(id: string) {
    this.update(enqueue(this.data(), id));
  }
  end() {
    this.update({ ...this.data(), session: null });
  }
}
