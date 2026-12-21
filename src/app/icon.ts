import { Component, input } from '@angular/core';
const paths = {
  speaker: 'M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8m3-11q7 7 0 14',
  body: 'M14.5 4a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0M3 8l9 2 9-2m-9 2v4m-5 8 5-8 5 8',
  food: 'M3 3v5a3 3 0 0 0 6 0V3M6 3v18m13 0V3q-6 3-5 11h5',
  house: 'M2 11 12 3l10 8m-17-2v12h14V9M10 21v-7h4v7',
  shirt: 'M8 3a4 4 0 0 0 8 0l6 3-2 6-3-1v10H7V11l-3 1-2-6Z',
  paw: 'M5 17c-1 5 4 3 7 3s8 2 7-3q-1-6-7-6t-7 6ZM5 10a1.5 2 0 1 1-3 0 1.5 2 0 1 1 3 0M22 10a1.5 2 0 1 1-3 0 1.5 2 0 1 1 3 0M10 5a1.5 2 0 1 1-3 0 1.5 2 0 1 1 3 0M17 5a1.5 2 0 1 1-3 0 1.5 2 0 1 1 3 0',
  number: 'M10 3 6 21M18 3l-4 18M4 9h17M3 15h17',
  palette: 'M12 2a10 10 0 0 0 0 20c6 0-2-7 5-7 8 0 5-13-5-13ZM7 10v1m4-5v1m5 1v1M7 15v1',
  family: 'M12 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M1 21a7 7 0 0 1 14 0m1-18a4 4 0 1 1 0 8m1 3q6 1 6 7',
  train: 'M5 5q0-3 7-3t7 3v10q0 3-3 3H8q-3 0-3-3ZM5 11h14M12 3v8m-4 3h1m6 0h1M8 18l-3 4m11-4 3 4',
  heart: 'M12 21 3 12C-2 4 8-1 12 7c4-8 14-3 9 5Z',
  bolt: 'M14 2 4 14h7l-1 8 10-13h-7Z',
  talk: 'M3 6q0-3 3-3h12q3 0 3 3v9q0 3-3 3h-8l-7 4ZM8 9h8m-8 4h5',
  repeat: 'M3 11q0-6 6-6h11m-4-4 4 4-4 4m5 4q0 6-6 6H4m4-4-4 4 4 4',
  practice: 'M4 5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v15H6a2 2 0 0 1-2-2Zm0 13a2 2 0 0 1 2-2h14M9 7h6',
  chart: 'M4 20V10h3v10zm6.5 0V4h3v16zM17 20v-7h3v7z',
  fire: 'M9 3q2 4-2 7l-1-2Q0 18 10 21c10 3 15-10 5-17q1 3-1 5-1-5-5-6Z',
  gear: 'm9 4 1-2h4l1 2 2 1 2.5-.2 2 3.5-1.5 2v3.4l1.5 2-2 3.5L17 19l-2 1-1 2h-4l-1-2-2-1-2.5.2-2-3.5 1.5-2v-3.4l-1.5-2 2-3.5L7 5ZM15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0',
  calendar: 'M3 7q0-2 2-2h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2ZM8 3v4m8-4v4M3 10h18M8 15h2m4 0h2',
  arrow: 'M4 12h16m-7-7 7 7-7 7',
  back: 'M20 12H4m7-7-7 7 7 7',
  down: 'm6 9 6 6 6-6',
  right: 'm9 5 7 7-7 7',
  layers: 'm2 7 10-5 10 5-10 5Zm0 5 10 5 10-5M2 17l10 5 10-5',
  target: 'M21 12a9 9 0 1 1-9-9m5 9a5 5 0 1 1-5-5m0 5 6-6m-1 1V4l3-3v3h3l-3 3Z',
  shuffle: 'M3 6h2q3 0 5 4m4 5q2 3 4 3h3m-3-3 3 3-3 3M3 18h2c6 0 8-12 13-12h3m-3-3 3 3-3 3',
  check: 'm5 12 5 5 9-10',
  circle: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM8 12l3 3 5-6',
  cloud: 'M7 18H6a5 5 0 0 1-1-10 7 7 0 0 1 13 1 4.5 4.5 0 0 1 0 9h-1M9 15l2 2 4-5',
  close: 'M6 6l12 12M18 6 6 18',
  hint: 'M9 17c0-4-4-4-4-9a7 7 0 1 1 14 0c0 5-4 5-4 9Zm1 4h4',
  eye: 'M2 12q10-16 20 0-10 16-20 0Zm13 0a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  download: 'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
  upload: 'M12 15V3m-5 5 5-5 5 5M4 15v5h16v-5',
  plus: 'M12 4v16M4 12h16',
  clock: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM12 6v6l4 2',
};
@Component({
  selector: 'app-icon',
  template:
    '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path [attr.d]="paths[name()]" /></svg>',
  styles: [
    ':host{display:inline-flex;width:1.3em;height:1.3em;flex:none}svg{width:100%;height:100%}',
  ],
})
export class Icon {
  readonly name = input.required<keyof typeof paths>();
  readonly paths = paths;
}
