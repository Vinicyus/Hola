import {
  Component,
  effect,
  HostListener,
  inject,
  isDevMode,
  OnDestroy,
  signal,
} from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet, Router } from '@angular/router';
import { Icon } from './icon';
import { Store } from './storage/store';
import { offlineReady } from './offline';

@Component({
  selector: 'app-root',
  imports: [Icon, RouterLink, RouterLinkActive, RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App implements OnDestroy {
  readonly store = inject(Store);
  readonly router = inject(Router);
  readonly offline = signal('');
  private timer = window.setInterval(() => this.refresh(), 15000);
  private poll?: number;
  constructor() {
    effect(() =>
      document.documentElement.classList.toggle('night', this.store.settings().nightMode),
    );
    void this.store.initialize();
    if (isDevMode()) return;
    if (!('serviceWorker' in navigator) || !('caches' in window)) {
      this.offline.set('Offline storage unavailable');
      return;
    }
    this.offline.set('Preparing offline access…');
    this.poll = window.setInterval(() => void this.check(), 2000);
    void this.check();
  }
  private async check() {
    try {
      if (!(await offlineReady())) return;
      this.offline.set('Ready offline');
    } catch {
      this.offline.set('Offline storage unavailable');
    }
    clearInterval(this.poll);
  }
  @HostListener('window:focus')
  @HostListener('document:visibilitychange')
  refresh() {
    this.store.refresh();
  }
  ngOnDestroy() {
    clearInterval(this.timer);
    clearInterval(this.poll);
  }
}
