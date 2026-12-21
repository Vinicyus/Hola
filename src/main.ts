import { isDevMode, provideBrowserGlobalErrorListeners } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { provideRouter, withInMemoryScrolling } from '@angular/router';
import { provideServiceWorker } from '@angular/service-worker';
import { App } from './app/app';
import { Home } from './app/home/home';

bootstrapApplication(App, {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(
      [
        { path: '', component: Home },
        {
          path: 'practice',
          loadComponent: () => import('./app/practice/practice').then((m) => m.Practice),
        },
        {
          path: 'progress',
          loadComponent: () => import('./app/progress/progress').then((m) => m.ProgressPage),
        },
        {
          path: 'settings',
          loadComponent: () => import('./app/settings/settings').then((m) => m.Settings),
        },
        { path: '**', redirectTo: '' },
      ],
      withInMemoryScrolling({ scrollPositionRestoration: 'top' }),
    ),
    provideServiceWorker('ngsw-worker.js', {
      enabled: !isDevMode(),
      registrationStrategy: 'registerImmediately',
    }),
  ],
}).catch(console.error);
