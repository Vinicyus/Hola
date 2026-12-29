import { Component, computed, inject } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { allIds, collections, cards } from '../catalog/catalog';
import { Store } from '../storage/store';
import { unaided } from '../learning/grading';
import { introduced, Attempt } from '../learning/practice';
import { Icon } from '../icon';
import { attemptLabel, modeNames } from '../practice/labels';

function accuracy(attempts: Attempt[]) {
  const hits = attempts.filter(unaided).length;
  return {
    percent: attempts.length ? Math.round((100 * hits) / attempts.length) + '%' : '—',
    hits,
    total: attempts.length,
  };
}
@Component({
  selector: 'app-progress',
  imports: [Icon, RouterLink, DatePipe],
  templateUrl: './progress.html',
  styles: [
    `
      .grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 12px;
      }
      .grid div {
        padding: 12px;
        background: var(--inset, #f3f7f2);
        border-radius: 14px;
      }
      .grid b {
        display: block;
        font-size: 1.55rem;
        color: var(--pine);
      }
      .line {
        padding: 12px 0;
        border-bottom: 1px solid var(--line);
      }
      .right {
        text-align: right;
      }
      .line small {
        display: block;
      }
      progress {
        margin-top: 8px;
      }
      @media (min-width: 640px) {
        .grid {
          grid-template-columns: repeat(4, 1fr);
        }
      }
    `,
  ],
})
export class ProgressPage {
  readonly store = inject(Store);
  readonly cards = cards;
  readonly collections = collections;
  readonly label = attemptLabel;
  readonly modes = modeNames;
  readonly total = allIds.length;
  readonly attempts = computed(() => this.store.data().attempts);
  readonly todayNew = computed(() => introduced(this.store.data(), this.store.today()));
  readonly seen = computed(() => new Set(this.attempts().map((a) => a.cardId)));
  count(ids: string[]) {
    return ids.filter((id) => this.seen().has(id)).length;
  }
  readonly stats = computed(() => {
    const recent = this.attempts().filter(
      (a) => a.day > this.store.today() - 7 && a.day <= this.store.today(),
    );
    return {
      review: accuracy(recent.filter((a) => a.mode === 'review')),
      extra: accuracy(recent.filter((a) => a.mode !== 'review')),
      accent: recent.filter((a) => a.outcome === 'accent').length,
      hints: recent.filter((a) => a.hinted).length,
      reveals: recent.filter((a) => a.outcome === 'revealed').length,
    };
  });
}
