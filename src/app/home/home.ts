import { Component, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { Router } from '@angular/router';
import { Group, groups, collections, Collection, cards } from '../catalog/catalog';
import { Focus, Mode, freePool } from '../learning/practice';
import { Store } from '../storage/store';
import { Icon } from '../icon';
import { modeNames } from '../practice/labels';

@Component({
  selector: 'app-home',
  imports: [DatePipe, Icon],
  templateUrl: './home.html',
  styleUrl: './home.scss',
})
export class Home {
  readonly store = inject(Store);
  private readonly router = inject(Router);
  readonly data = this.store.data;
  readonly plan = this.store.plan;
  readonly groups = groups;

  readonly cards = cards;
  restoreWord(id: string) {
    this.store.update({ ...this.data(), hidden: this.data().hidden?.filter((x) => x !== id) });
  }
  readonly collections = collections;
  readonly icons = {
    general: 'layers',
    body: 'body',
    food: 'food',
    clothing: 'shirt',
    animals: 'paw',
    home: 'house',
    numbers: 'number',
    colors: 'palette',
    family: 'family',
    travel: 'train',
    emotions: 'heart',
    verbs: 'bolt',
    expressions: 'talk',
    routine: 'clock',
    questions: 'hint',
    people: 'family',
    time: 'calendar',
    place: 'arrow',
    quantity: 'number',
    qualities: 'palette',
    health: 'heart',
    work: 'chart',
    study: 'practice',
    tech: 'talk',
    nature: 'cloud',
  } as const;
  iconFor(c: Collection) {
    const id = c.keys[0];
    return this.icons[id as keyof typeof this.icons] ?? 'layers';
  }
  readonly focus = this.store.focus;
  readonly seen = computed(() => new Set(this.data().attempts.map((a) => a.cardId)));
  readonly filters = computed(
    () =>
      [
        { key: 'all', title: 'All words', size: freePool(this.data(), undefined, 'all').length },
        { key: 'seen', title: 'Seen', size: freePool(this.data(), undefined, 'seen').length },
        { key: 'new', title: 'Unseen', size: freePool(this.data(), undefined, 'new').length },
      ] as const,
  );
  readonly available = computed(() => this.filters().find((f) => f.key === this.focus())!.size);
  readonly round = computed(() => Math.min(this.store.settings().roundSize, this.available()));
  readonly active = computed(() => (this.data().session?.current ? this.data().session : null));
  readonly next = computed(() => (Number.isFinite(this.plan().next) ? this.plan().next : null));
  readonly modes = modeNames;
  readonly modal = signal<Mode>('free');
  readonly topic = signal(collections[0]);
  readonly level = signal<Group>('general');
  count(ids: string[]) {
    return ids.filter((id) => this.seen().has(id)).length;
  }
  resume() {
    void this.router.navigateByUrl('/practice');
  }
  open(mode: Mode, dialog: HTMLDialogElement, collection?: Collection) {
    this.store.refresh();
    this.modal.set(mode);
    if (collection) {
      this.topic.set(collection);
      this.level.set(
        collection.keys.includes(this.data().source) ? this.data().source : collection.keys[0],
      );
    }
    if (
      this.active() ||
      collection ||
      mode === 'review' ||
      (mode === 'weak' && !this.store.weak().length)
    ) {
      dialog.showModal();
    } else this.start(mode);
  }
  start(mode: Mode, group?: Group) {
    if (this.active()) return;
    const focus: Focus = mode === 'free' && !group ? this.focus() : 'all';
    this.store.start(mode, group, focus);
    if (this.active()) this.resume();
  }
}
