// Optional offline picture-sheet generator. Input: @twemoji/svg 15.0.0 folder.
// Twemoji graphics © Twitter and other contributors, CC BY 4.0. See docs/architecture.md.
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { cards } from '../src/app/catalog/catalog.ts';

const symbols = new Map();
const scenes = new Map();
const green = '#155949',
  gold = '#ffbf45',
  coral = '#f46b49',
  ink = '#27403c',
  blue = '#599bd4';
function icon(char, x = 80, y = 48, size = 70) {
  const code = Array.from(char.replaceAll('\uFE0F', ''), (c) => c.codePointAt(0).toString(16)).join(
    '-',
  );
  if (!symbols.has(code)) {
    const source = readFileSync(join(process.argv[2], code + '.svg'), 'utf8');
    if (!source.includes('viewBox="0 0 36 36"') || /script|href|<image/i.test(source))
      throw Error(code);
    symbols.set(
      code,
      '<g id="i' +
        code +
        '">' +
        source.slice(source.indexOf('>') + 1, source.lastIndexOf('</svg>')) +
        '</g>',
    );
  }
  return (
    '<use href="#i' +
    code +
    '" transform="translate(' +
    (x - size / 2) +
    ' ' +
    (y - size / 2) +
    ') scale(' +
    (size / 36).toFixed(3) +
    ')"/>'
  );
}
function path(d, fill, stroke = 'none', width = 3) {
  return (
    '<path d="' +
    d +
    '" fill="' +
    fill +
    '" stroke="' +
    stroke +
    '" stroke-width="' +
    width +
    '" stroke-linejoin="round" stroke-linecap="round"/>'
  );
}
const line = (d, color = green, width = 4) => path(d, 'none', color, width);
const oval = (x, y, w, h, color) =>
  '<ellipse cx="' + x + '" cy="' + y + '" rx="' + w + '" ry="' + h + '" fill="' + color + '"/>';
const arrow = line('M65 48h29m-10-10 10 10-10 10');
function pair(a, b) {
  return icon(a, 56, 49, 65) + icon(b, 111, 55, 48);
}
function move(a, b) {
  return icon(a, 34, 48, 47) + arrow + icon(b, 126, 48, 47);
}
function point(x, y) {
  return oval(x, y, 13, 13, coral) + oval(x, y, 8, 8, 'white') + oval(x, y, 5, 5, coral);
}
const scenesFrom = (start, items) =>
  items.forEach((v, i) => {
    if (!v) return;
    if (scenes.has(start + i)) throw Error('duplicate ' + (start + i));
    scenes.set(start + i, v.startsWith('<') ? v : icon(v));
  });
function date(x, n) {
  return (
    '<g transform="translate(' +
    x +
    ' 48)">' +
    path('M-21-20h42v42h-42Z', 'white', ink) +
    path('M-21-20h42v12h-42Z', coral) +
    '<text y="13" text-anchor="middle" font-family="system-ui" font-weight="700" font-size="21" fill="' +
    ink +
    '">' +
    n +
    '</text></g>'
  );
}
const bag =
  line('M64 36V23a16 16 0 0 1 32 0v13', green, 4) +
  path('M51 28h58l5 56H46Z', gold) +
  line('M64 34Q64 61 80 61T96 34', green, 4);
const kitchen =
  path('M13 42h134v42H13Z', '#99cdbd') +
  line('M12 42h136', ink) +
  path('M55 45h50v39H55Z', '#7499ab') +
  path('M60 55h40v24H60Z', ink) +
  line('M65 60h30', 'white', 2) +
  line('M34 42V23q0-12 12-8v9', ink, 4) +
  icon('🍲', 79, 27, 34) +
  path('M127 31Q112 29 112 14Q126 15 127 26Q127 10 141 10Q140 26 127 31', green) +
  path('M116 27h22l-3 14h-16Z', coral);
scenesFrom(1, [
  '🚉',
  bag,
  '💻',
  null,
  '❤️',
  pair('💬', '💡'),
  pair('📆', '🔄'),
  '🔑',
  pair('🍽', '🍝'),
  '🍞',
  pair('📅', '📍'),
  '📱',
  pair('🥺', '🙏'),
  null,
  null,
  '☕',
  pair('🛏', '😴'),
  '📖',
  pair('🌅', '👋'),
  '🚆',
  '✍',
  null,
  move('🌙', '🌅'),
  '🥛',
  pair('😊', '🤝'),
  '🪟',
  '🧑',
  '👐',
  '👀',
  '👄',
  '🦵',
  '🦶',
  '👃',
  '💪',
  null,
  icon('🦷', 57, 48, 55) + icon('🦷', 105, 48, 55),
  icon('🤚', 80, 44, 72) + point(84, 75),
  icon('🦶') + point(95, 33),
  icon('👁') + point(80, 30),
  icon('👊') + point(72, 34),
  '🍎',
  '🧀',
  '🥚',
  '🍅',
  '🍲',
  pair('🍊', '🧃'),
  null,
  '🍆',
  null,
  icon('🍳') + line('M120 16 88 39m4-11-4 11 12 1', coral, 4),
  '🚪',
  '🪑',
  '🛏',
  kitchen,
  pair('🛁', '🚽'),
  '🏠',
  null,
  null,
  null,
  '🚰',
  '👔',
  '👕',
  '👞',
  '👗',
  null,
  '🧥',
  '🧦',
  '🧣',
  null,
  icon('👕') + point(110, 35),
  icon('👟') + point(90, 46),
  null,
  '🐕',
  '🐈',
  '🐎',
  '🐄',
  '🦆',
  '🐇',
  '🐟',
  '🐑',
  '🦇',
  null,
  '🐿',
  '🐧',
]);
scenesFrom(129, [
  '🚗',
  '🚌',
  '✈',
  '🚲',
  pair('🏢', '🛫'),
  '🚇',
  pair('🚉', '🧍'),
  null,
  pair('🚶', '🏙'),
  '🚦',
  '😄',
  '😢',
  '😠',
  '😬',
  '😨',
  '🤩',
  '😟',
  '😌',
  pair('😒', '🏆'),
  pair('😊', '🥇'),
  '😵',
  pair('🗣', '💬'),
  pair('🧑', '📖'),
  move('🚶', '🏠'),
  pair('🧑', '🥛'),
  move('💵', '🛍'),
  move('🔒', '🔓'),
  move('🔓', '🔒'),
  pair('🤔', '🍎') + icon('🍐', 110, 20, 30),
  pair('🧠', '💡'),
  icon('🧑', 26, 48, 41) + arrow + icon('📕', 80, 23, 24) + icon('👩', 134, 48, 41),
  icon('👩', 26, 48, 41) + arrow + icon('📕', 80, 23, 24) + icon('🧑', 134, 48, 41),
  pair('⏳', '💪'),
  date(34, 12) + arrow + date(126, 15),
  move('🪙', '🏦'),
  pair('🔍', '💡'),
  pair('🙏', '❤️'),
  pair('👋', '🕓'),
  pair('🌙', '😴'),
  pair('💬', '✅'),
  pair('🙋', '💬'),
  pair('🌦', '☂'),
  date(28, 2) +
    date(80, 9) +
    date(132, 23) +
    oval(28, 80, 5, 5, green) +
    oval(132, 80, 5, 5, green),
  line('M28 62h104M44 50v24M80 54v16M116 54v16') + line('M44 34h85m-10-9 10 9-10 9', coral),
  pair('😲', '⚡'),
]);
scenesFrom(14, [
  path('M67 9h26l35 78H32Z', '#57706b') +
    line('M80 20v9m0 15v12m0 15v10', 'white') +
    icon('🏠', 31, 32, 42) +
    icon('🏠', 129, 32, 42),
]);
scenesFrom(22, [
  path('M37 43h86v37h-9V51H46v29h-9Z', '#95542d') +
    path('M30 46l15-24h70l15 24v7H30Z', '#d89050') +
    line('M33 46h94', '#f2ba78'),
]);
scenesFrom(35, [
  oval(80, 19, 15, 15, '#623e31') +
    path('M70 30h20l24 9 10 44H36l10-44Z', blue) +
    line('M80 42v31', '#457ab0') +
    point(80, 54),
]);
scenesFrom(47, [
  Array.from(
    { length: 6 },
    (_, i) =>
      '<g transform="translate(' +
      (42 + (i % 3) * 36) +
      ' ' +
      (31 + Math.floor(i / 3) * 35) +
      ') rotate(' +
      i * 73 +
      ')">' +
      path('M-14 0Q-14-15 1-13L14-18 12-6Q22 12 2 15Q-14 16-14 0', '#ddb16a') +
      line('M-5-6Q3-3 3 6', '#fae0a6', 4) +
      '</g>',
  ).join(''),
]);
scenesFrom(49, [
  path('M63 75C3 51 20 3 51 12Q75 18 77 72Z', '#263d58', '#55688a') +
    path('M69 80Q69 33 106 14C153-1 151 60 84 80Z', '#243444', '#566589') +
    path('M79 68Q86 37 104 27C136 14 131 53 79 68', '#ff9937') +
    line('M89 59Q127 36 108 32', '#ffcf77') +
    line('M43 22Q23 30 55 56', '#6288a3'),
]);
scenesFrom(57, [
  path('M42 15h76v69H42Z', '#a1633a') +
    path('M47 19h66v25H47Z', '#dd9a54') +
    path('M47 49h66l12 15H35Z', '#704124') +
    path('M35 64h90v21H35Z', '#e2a05c') +
    line('M73 29h14m-14 45h14', '#73402e'),
  path('M44 13h72v70H44Z', '#fff', green) +
    oval(80, 48, 28, 28, '#cbdddb') +
    oval(68, 48, 5, 5, ink) +
    oval(92, 48, 5, 5, ink),
  path(
    'M29 20Q28 11 44 19Q80 10 116 19Q132 11 131 20Q123 48 131 76Q132 85 116 77Q80 86 44 77Q28 85 29 76Q37 48 29 20Z',
    '#fff',
    '#89b6d8',
  ) + line('M43 68Q80 76 117 68', '#d9eaf5', 7),
]);
scenesFrom(65, [
  path('M56 14h48l20 61Q80 88 36 75Z', '#a592e4') +
    line('M55 22h50M68 33 59 77m33-44 9 44', '#7161b6', 5),
]);
scenesFrom(69, [
  line('M68 80V15m24 65V15', blue, 13) +
    Array.from({ length: 8 }, (_, i) => line('M68 ' + (15 + i * 9) + 'h24', ink, 4)).join('') +
    path('M70 28h20l-3 22H73Z', gold) +
    line('M80 40v20', '#fff', 4),
]);
scenesFrom(72, [
  line('M17 49h125', '#8d523b', 31) +
    path('M55 28h50v42H55Z', 'none', gold, 8) +
    line('M55 49h36', gold, 5),
]);
scenesFrom(82, [icon('🦔')]);
scenesFrom(136, [
  oval(80, 48, 42, 42, '#556966') +
    oval(80, 48, 20, 20, '#95d4a0') +
    line('M45 48h-25m95 0h25M80 14V4m0 79v9', '#556966', 20) +
    line('M112 46Q109 18 80 17l9-7m-9 7 9 8M48 50Q51 78 80 79l-9 7m9-7-9-8', 'white', 3),
]);
for (const [id, n] of Object.entries({
  4: 9,
  15: 20,
  ...Object.fromEntries(
    [0, 1, 2, 3, 4, 5, 6, 7, 8, 10, 11, 12, 15, 16, 22, 30, 100, 500, 700, 1000].map((n, i) => [
      85 + i,
      n,
    ]),
  ),
})) {
  scenes.set(
    +id,
    '<text x="80" y="68" text-anchor="middle" font-family="system-ui" font-weight="800" font-size="58" fill="' +
      green +
      '">' +
      n +
      '</text>',
  );
}
[
  'e13836',
  '2867db',
  'ffcf12',
  '299a4b',
  'ffffff',
  '171817',
  '86512d',
  '909397',
  '35c9be',
  'ff2400',
  'ead9b7',
  '13295b',
].forEach((hex, i) =>
  scenes.set(
    i + 105,
    path('M42 52Q28 22 68 13T118 46Q132 77 88 83T42 52Z', '#' + hex, '#23373538', 2),
  ),
);
function family(parent, child, top, extra = '') {
  const left = extra ? 50 : 80;
  return (
    line('M' + left + ' 38V59', ink, 2) +
    (extra ? line('M67 23H93', ink, 2) + icon(extra, 110, 23, 32) : '') +
    oval(left, top ? 23 : 73, 22, 22, coral) +
    icon(parent, left, 23, 32) +
    icon(child, left, 73, 32)
  );
}
scenesFrom(117, [
  family('👩', '🧒', true),
  family('👨', '🧒', true),
  line('M80 30v15H48v18M80 45h32v18') +
    icon('👩', 80, 18, 31) +
    oval(48, 69, 23, 23, coral) +
    icon('👦', 48, 69, 34) +
    icon('👧', 112, 69, 34),
  line('M80 30v15H48v18M80 45h32v18') +
    icon('👩', 80, 18, 31) +
    oval(112, 69, 23, 23, coral) +
    icon('👦', 48, 69, 34) +
    icon('👧', 112, 69, 34),
  family('🧑', '👦', false),
  family('🧑', '👧', false),
  family('👴', '🧒', true),
  family('👵', '🧒', true),
  family('👩', '👧', false, '🧑'),
  family('👩', '👦', false, '🧑'),
  family('👴', '👩', true) + icon('💍', 112, 72, 24) + icon('🧑', 139, 72, 23),
  family('👩', '🧒', true, '👨') + icon('💍', 80, 24, 19),
]);
// The extended catalog uses one icon, a paired scene, or a calendar number.
const pictures = JSON.parse(readFileSync(new URL('./core-cues.json', import.meta.url), 'utf8'));
for (const [code, picture] of Object.entries(pictures)) {
  const chars = Array.from(picture.replaceAll('\uFE0F', ''));
  const image = /^\d+$/.test(picture)
    ? date(80, picture)
    : /\p{Regional_Indicator}/u.test(picture)
      ? icon(picture)
      : chars.length === 2
        ? pair(...chars)
        : icon(picture);
  scenesFrom(Number(code), [image]);
}
const ids = Object.keys(cards);
const sheet = ids.map((id) => {
  const scene = scenes.get(Number(id.slice(1)));
  if (!scene) throw Error('Missing scene ' + id);
  return '<symbol id="' + id + '" viewBox="0 0 160 96">' + scene + '</symbol>';
});
writeFileSync(
  'public/cues.svg',
  '<svg xmlns="http://www.w3.org/2000/svg"><defs>' +
    [...symbols.values()].join('') +
    '</defs>' +
    sheet.join('\n') +
    '</svg>',
);
