// Builds the two Chrome colour themes in chrome-themes/:
//   chrome-themes/blue/    Frutiger Aero Blue   (light, matches Frutiger Aero Daylight)
//   chrome-themes/night/   Frutiger Aero Night  (dark, matches Frutiger Aero Deep Aqua)
//
// Each theme is a manifest.json plus three gradient images, all written from
// the palettes in theme-shared.js, which is the one place to change a colour.
// The Firefox theme (build-firefox-theme.js) is written from the same palettes.
//
//   node scripts/build-chrome-themes.js
//
// No dependencies: the PNG images are encoded by hand.

'use strict';

const fs = require('fs');
const path = require('path');
const { THEMES, IMAGE_WIDTH, FRAME_HEIGHT, rgb, last, gradient, stripedPng } = require('./theme-shared');

const OUT = path.join(__dirname, '..', 'chrome-themes');

// Chrome draws:
//   frame           behind the tab strip, when the window is focused
//   frameInactive   the same, when it isn't
//   toolbar         behind the toolbar, the selected tab and the bookmarks bar
// It repeats theme images sideways, so their width doesn't matter.
const TOOLBAR_HEIGHT = 256; // tall enough that it never repeats behind the bookmarks bar

function manifestFor(theme) {
  const colours = {
    frame: last(theme.frame.stops)[1],
    frame_inactive: last(theme.frameInactive.stops)[1],
    toolbar: last(theme.toolbar.stops)[1],
    ...theme.colors,
  };
  return {
    manifest_version: 3,
    name: theme.name,
    version: '0.1.0',
    description: theme.description,
    theme: {
      images: {
        theme_frame: 'images/frame.png',
        theme_frame_inactive: 'images/frame-inactive.png',
        theme_toolbar: 'images/toolbar.png',
      },
      colors: Object.fromEntries(Object.entries(colours).map(([key, hex]) => [key, rgb(hex)])),
    },
  };
}

// JSON with each [r, g, b] on one line
function formatJson(value) {
  return JSON.stringify(value, null, 2).replace(/\[\s+([\d,\s]+?)\s+\]/g, (_, inner) => `[${inner.split(/,\s*/).join(', ')}]`) + '\n';
}

for (const [folder, theme] of Object.entries(THEMES)) {
  const dir = path.join(OUT, folder);
  fs.mkdirSync(path.join(dir, 'images'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'manifest.json'), formatJson(manifestFor(theme)));
  const images = [
    ['frame.png', FRAME_HEIGHT, theme.frame],
    ['frame-inactive.png', FRAME_HEIGHT, theme.frameInactive],
    ['toolbar.png', TOOLBAR_HEIGHT, theme.toolbar],
  ];
  for (const [file, height, spec] of images) {
    const png = stripedPng(IMAGE_WIDTH, height, gradient(spec));
    fs.writeFileSync(path.join(dir, 'images', file), png);
  }
  console.log(`${theme.name}: ${path.relative(process.cwd(), dir)}`);
}
