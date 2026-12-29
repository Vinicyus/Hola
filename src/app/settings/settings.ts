import { Component, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { Icon } from '../icon';
import { Store } from '../storage/store';
import {
  maxNewPerDay,
  validDailyLimit,
  Progress,
  maxRoundSize,
  validRoundSize,
} from '../learning/practice';
import { backup, readBackup, missingAttempts } from '../storage/backup';

@Component({
  selector: 'app-settings',
  imports: [Icon, DatePipe],
  templateUrl: './settings.html',
  styles: [
    `
      label {
        position: relative;
        cursor: pointer;
      }
      label:focus-within {
        outline: 3px solid #2979ce;
      }
      input[type='file'] {
        position: absolute;
        opacity: 0;
        inset: 0;
        width: 100%;
        cursor: pointer;
      }
      .danger {
        background: var(--rust);
      }
      .preference {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 20px;
        min-height: 54px;
      }
      .preference small {
        display: block;
        margin-top: 3px;
      }
      input[type='number'] {
        font: inherit;
        font-weight: 700;
        width: 5rem;
        padding: 10px;
        text-align: center;
        color: var(--pine);
        border: 1px solid var(--line);
        border-radius: 12px;
      }
      input[type='checkbox'] {
        appearance: none;
        flex: none;
        width: 46px;
        height: 27px;
        background: #71807b;
        border-radius: 16px;
        cursor: pointer;
        margin: 0;
        padding: 4px;
      }
      input[type='checkbox']:before {
        display: block;
        content: '';
        width: 19px;
        height: 19px;
        background: white;
        border-radius: 100%;
      }
      input:checked {
        background: var(--pine);
      }
      input:checked:before {
        transform: translateX(19px);
      }
      .preview {
        border-top: 1px solid var(--line);
        padding-top: 18px;
      }
      .preview h3 {
        margin-top: 5px;
      }
    `,
  ],
})
export class Settings {
  readonly store = inject(Store);
  readonly options = [
    { key: 'nightMode', title: 'Night mode', info: 'Use darker colors throughout Hola.' },
    {
      key: 'checkAccents',
      title: 'Check accents',
      info: 'Require á, é, í, ó and ú for full credit. Ñ and ü always count.',
    },
    { key: 'sounds', title: 'Sound effects', info: 'Play a short tone after each answer.' },
    {
      key: 'autoplay',
      title: 'Play pronunciation automatically',
      info: 'Hear the Spanish answer after checking or revealing it. Replay is always available.',
    },
  ] as const;
  readonly maxDaily = maxNewPerDay;
  readonly dailyMessage = signal('');
  changeDaily(input: HTMLInputElement) {
    const newPerDay = input.valueAsNumber;
    if (!validDailyLimit(newPerDay)) {
      input.value = String(this.store.settings().newPerDay);
      this.dailyMessage.set('Enter a whole number from 0 to 100.');
      return;
    }
    this.dailyMessage.set('');
    this.store.update({ ...this.store.data(), settings: { ...this.store.settings(), newPerDay } });
  }
  readonly maxRoundSize = maxRoundSize;
  readonly sizeMessage = signal('');
  changeSize(input: HTMLInputElement) {
    const roundSize = input.valueAsNumber;
    if (!validRoundSize(roundSize)) {
      input.value = String(this.store.settings().roundSize);
      this.sizeMessage.set(
        'Enter a whole number from 1 to ' + maxRoundSize + '. Your previous size was kept.',
      );
      return;
    }
    this.sizeMessage.set('');
    this.store.update({ ...this.store.data(), settings: { ...this.store.settings(), roundSize } });
  }
  toggle(key: (typeof this.options)[number]['key']) {
    const settings = this.store.settings();
    this.store.update({ ...this.store.data(), settings: { ...settings, [key]: !settings[key] } });
  }
  readonly pending = signal<ReturnType<typeof readBackup> | null>(null);
  readonly message = signal('');
  readonly missing = missingAttempts;
  private selection = 0;
  count(p: Progress) {
    return Object.keys(p.scheduled).length;
  }
  download() {
    const now = new Date();
    const url = URL.createObjectURL(
      new Blob([backup(this.store.data(), now)], { type: 'application/json' }),
    );
    const a = document.createElement('a');
    a.href = url;
    a.download = 'hola-' + now.toISOString().replaceAll(':', '-') + '.json';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
    this.message.set('Check your downloads and keep the file somewhere safe.');
  }
  async preview(input: HTMLInputElement) {
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;
    const token = ++this.selection;
    this.pending.set(null);
    this.message.set('');
    try {
      const text = await file.text();
      if (token === this.selection) this.pending.set(readBackup(text, this.store.engine));
    } catch {
      if (token === this.selection)
        this.message.set('Invalid or unsupported Hola backup. Progress unchanged.');
    }
  }
  async restore() {
    const file = this.pending();
    if (!file) return;
    try {
      await this.store.restore(file.progress);
      this.pending.set(null);
      this.message.set('Progress restored.');
    } catch {
      this.message.set('Could not save the restore. Progress unchanged.');
    }
  }
}
