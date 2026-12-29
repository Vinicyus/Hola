import {
  afterNextRender,
  Component,
  computed,
  OnDestroy,
  ElementRef,
  inject,
  Injector,
  signal,
  viewChild,
} from '@angular/core';
import { PracticeAudio } from './audio';
import { freePool, weaknessDays, hideCurrent } from '../learning/practice';
import { Router, RouterLink } from '@angular/router';
import { cards, entries, Card, Entry, groups } from '../catalog/catalog';
import { attemptLabel, modeNames } from './labels';
import { unaided } from '../learning/grading';
import { Icon } from '../icon';
import { Store } from '../storage/store';

@Component({
  selector: 'app-practice',
  imports: [Icon, RouterLink],
  templateUrl: './practice.html',
  styleUrl: './practice.scss',
})
export class Practice implements OnDestroy {
  readonly audio = inject(PracticeAudio);
  readonly groups = groups;
  ngOnDestroy() {
    this.audio.stop();
  }
  readonly store = inject(Store);
  readonly data = this.store.data;
  readonly repeatable = computed(() => {
    const s = this.data().session;
    return (
      s?.mode === 'free' &&
      !s.current &&
      freePool(this.data(), s.group, s.focus ?? 'all').length > 0
    );
  });
  readonly recovery = computed(() => {
    const s = this.data().session;
    return s?.mode === 'weak' && s.feedback && s.current
      ? weaknessDays(this.data().attempts, s.current, this.store.today())
      : null;
  });
  again() {
    const s = this.data().session;
    if (!s || !this.repeatable()) return;
    this.store.start('free', s.group, s.focus);
    this.focus();
  }
  private readonly router = inject(Router);
  private readonly injector = inject(Injector);
  readonly input = viewChild<ElementRef<HTMLInputElement>>('answer');
  readonly next = viewChild<ElementRef<HTMLButtonElement>>('next');
  readonly title = viewChild<ElementRef<HTMLHeadingElement>>('recap');
  readonly cards = cards;
  readonly entries = entries;
  readonly modes = modeNames;
  readonly label = attemptLabel;
  readonly unaided = unaided;
  readonly letters = 'áéíóúüñ';
  readonly typed = signal('');
  readonly skipped = signal('');
  hide() {
    const current = this.data().session?.current;
    if (!current) return;
    const feedback = this.data().session?.feedback;
    this.store.update(hideCurrent(this.data()));
    if (feedback) return;
    if (!this.data().session) {
      void this.router.navigateByUrl('/');
      return;
    }
    this.skipped.set(cards[current].prompt.en);
    this.typed.set('');
    const field = this.input()?.nativeElement;
    if (field) field.value = '';
    this.focus();
  }
  constructor() {
    if (!this.data().session) void this.router.navigateByUrl('/', { replaceUrl: true });
    this.focus();
  }
  private focus() {
    afterNextRender(
      () => {
        const field = this.input() ?? this.next() ?? this.title();
        field?.nativeElement.focus({ preventScroll: true });
        const anchor = document.querySelector(this.next() ? '#feedback' : '#prompt');
        if (anchor && anchor.getBoundingClientRect().top < 0) {
          anchor.scrollIntoView({ block: 'start' });
        }
      },
      { injector: this.injector },
    );
  }
  insert(letter: string) {
    const field = this.input()?.nativeElement;
    if (!field) return;
    field.setRangeText(letter, field.selectionStart ?? 0, field.selectionEnd ?? 0, 'end');
    this.typed.set(field.value);
    field.focus();
  }
  ignoreRepeat(event: KeyboardEvent) {
    if (event.key === 'Enter' && event.repeat) event.preventDefault();
  }
  submit(answer: string | null) {
    if (answer?.trim() === '' || !this.data().session?.current || this.data().session?.feedback)
      return;
    this.skipped.set('');
    this.store.answer(answer);
    const a = this.data().attempts.at(-1);
    if (a) this.audio.feedback(a.cardId, a, this.store.settings());
    this.focus();
  }
  advance() {
    this.skipped.set('');
    this.audio.stop();
    this.store.next();
    this.typed.set('');
    this.focus();
  }
  finish() {
    this.store.end();
    void this.router.navigateByUrl('/');
  }
  instruction(card: Card, entry: Entry) {
    if (entry.partOfSpeech === 'adjective') return 'Masculine singular · No article';
    if (entry.partOfSpeech === 'proper noun') return 'Month · No article';
    if (entry.partOfSpeech === 'interrogative') return 'Question word · No punctuation';
    if (card.articleRule === 'required-definite') return 'Include the definite article';
    return entry.partOfSpeech === 'verb' ? 'Use the infinitive · No article' : 'No article needed';
  }
  first(card: Card) {
    const word = card.accepted[0];
    return (card.articleRule === 'required-definite' ? word.split(' ')[1] : word)[0];
  }
  articleError(card: Card) {
    if (card.articleRule === 'none' || !this.typed()) return false;
    const article = this.typed().trim().toLowerCase().split(/\s+/)[0];
    return !card.accepted.some((form) => form.split(' ')[0] === article);
  }
}
