// Builds the Firefox colour theme in firefox-theme/:
//   Frutiger Aero Blue & Night
//
// It is one theme that holds both looks. Firefox shows Blue while the computer
// is in light mode and Night while it is in dark mode, and switches by itself:
// the manifest's "theme" key is the light look and "dark_theme" the dark one.
//
// The colours are the "firefox" part of each palette in theme-shared.js. They
// use the same blues and aquas as the Chrome themes, but the header is arranged
// like the Frutiger Aero header in VS Code: the frosted strip on top and the
// blue toolbar below it.
//
//   node scripts/build-firefox-theme.js
//
// Before writing anything it checks that text and icons stay readable on what
// they sit on, and stops if a colour change has made them too faint.
//
// firefox-theme/README.md is written by hand and left alone here.
// No dependencies: the PNG images are encoded by hand.

'use strict';

const fs = require('fs');
const path = require('path');
const { THEMES, IMAGE_WIDTH, FRAME_HEIGHT, rgb, last, gradient, stripedPng } = require('./theme-shared');

const OUT = path.join(__dirname, '..', 'firefox-theme');

const ADDON = {
  name: 'Frutiger Aero Blue & Night',
  version: '0.1.0',
  description:
    'A frosted tab strip over a sky-blue toolbar in light mode, deep navy and aqua in dark mode. Styled after the Frutiger Aero theme for VS Code.',
  // The theme's permanent name inside Firefox. It can't change once a version
  // has been signed: to Firefox, another ID is another add-on.
  id: 'frutiger-aero-theme@synthcity-digilabs',
  minVersion: '140.0',
};

// Which palette is shown in which mode.
const LOOKS = { theme: 'blue', dark_theme: 'night' };

function lookFor(key) {
  const { frame, colors } = THEMES[key].firefox;
  return {
    images: {
      additional_backgrounds: [`images/${key}-frame.png`],
    },
    properties: {
      // Start at the top left and repeat sideways, however wide the window is.
      additional_backgrounds_alignment: ['left top'],
      additional_backgrounds_tiling: ['repeat-x'],
    },
    colors: { frame: last(frame.stops)[1], ...colors },
  };
}

// ---------------------------------------------------------------------------
// Readability: the WCAG AA levels, 4.5:1 for text and 3:1 for icons.

function luminance(hex) {
  const weights = [0.2126, 0.7152, 0.0722];
  return rgb(hex)
    .map((v) => v / 255)
    .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
    .reduce((sum, c, i) => sum + c * weights[i], 0);
}

function contrast(a, b) {
  const [lighter, darker] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (lighter + 0.05) / (darker + 0.05);
}

// Every [what, foreground, background, minimum] pair in one look. Text and
// icons on the tab strip are checked against every colour in its gradient.
function readabilityChecks(key) {
  const { frame, colors: c } = THEMES[key].firefox;
  const strip = frame.stops.map(([, hex]) => hex);
  return [
    ...strip.map((bg) => ['tab titles on the tab strip', c.tab_background_text, bg, 4.5]),
    ...strip.map((bg) => ['icons on the tab strip', c.icons, bg, 3]),
    ['selected tab', c.tab_text, c.tab_selected, 4.5],
    ['toolbar text', c.toolbar_text, c.toolbar, 4.5],
    ['icons on the toolbar', c.icons, c.toolbar, 3],
    ['address bar', c.toolbar_field_text, c.toolbar_field, 4.5],
    ['address bar, focused', c.toolbar_field_text_focus, c.toolbar_field_focus, 4.5],
    ['menus', c.popup_text, c.popup, 4.5],
    ['menu item under the pointer', c.popup_highlight_text, c.popup_highlight, 4.5],
    ['sidebar', c.sidebar_text, c.sidebar, 4.5],
    ['selected sidebar item', c.sidebar_highlight_text, c.sidebar_highlight, 4.5],
    ["Firefox's own new tab page", c.ntp_text, c.ntp_background, 4.5],
  ].map(([what, fg, bg, minimum]) => ({ look: THEMES[key].name, what, fg, bg, minimum, ratio: contrast(fg, bg) }));
}

const checks = Object.values(LOOKS).flatMap(readabilityChecks);
const tooFaint = checks.filter((check) => check.ratio < check.minimum);
if (tooFaint.length) {
  console.error('Too faint to read; nothing was written:');
  for (const { look, what, fg, bg, minimum, ratio } of tooFaint) {
    console.error(`  ${look}, ${what}: ${fg} on ${bg} is ${ratio.toFixed(2)}:1, needs ${minimum}:1`);
  }
  process.exit(1);
}

// ---------------------------------------------------------------------------

const manifest = {
  manifest_version: 3,
  name: ADDON.name,
  version: ADDON.version,
  description: ADDON.description,
  browser_specific_settings: {
    gecko: { id: ADDON.id, strict_min_version: ADDON.minVersion },
  },
};
for (const [manifestKey, paletteKey] of Object.entries(LOOKS)) manifest[manifestKey] = lookFor(paletteKey);

fs.mkdirSync(path.join(OUT, 'images'), { recursive: true });
fs.writeFileSync(path.join(OUT, 'manifest.json'), `${JSON.stringify(manifest, null, 2)}\n`);
for (const paletteKey of Object.values(LOOKS)) {
  const png = stripedPng(IMAGE_WIDTH, FRAME_HEIGHT, gradient(THEMES[paletteKey].firefox.frame));
  fs.writeFileSync(path.join(OUT, 'images', `${paletteKey}-frame.png`), png);
}

const closest = checks.reduce((low, check) => (check.ratio / check.minimum < low.ratio / low.minimum ? check : low));
console.log(`${ADDON.name} ${ADDON.version}: ${path.relative(process.cwd(), OUT)}`);
console.log(`Readable: all ${checks.length} colour pairs pass. Closest to the limit: ${closest.look}, ${closest.what}, ${closest.ratio.toFixed(2)}:1 (needs ${closest.minimum}:1).`);
