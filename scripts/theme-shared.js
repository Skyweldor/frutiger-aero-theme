// The Frutiger Aero browser palettes, and the gradient and PNG code that both
// theme scripts use:
//
//   build-chrome-themes.js    writes chrome-themes/blue/ and chrome-themes/night/
//   build-firefox-theme.js    writes firefox-theme/, one theme holding both looks
//
// This file is the one place to change a colour. Run the script for the
// browser whose colours you changed.
//
// No dependencies: the PNG images are encoded by hand.

'use strict';

const zlib = require('zlib');

// Gradients are lists of [y, colour] stops, in pixels from the top of the
// image. "highlight" lightens the top row by that much, for the thin bright
// edge Aero glass has. The last stop's colour fills the rest of the image and
// is also used as the theme's flat colour for that area.
//
// Each look has a Chrome part and a Firefox part.
//
// Chrome (build-chrome-themes.js):
//   frame           behind the tab strip, when the window is focused
//   frameInactive   the same, when it isn't
//   toolbar         behind the toolbar, the selected tab and the bookmarks bar
//   colors          the other colours, named the way Chrome names them
//
// firefox (build-firefox-theme.js): Firefox's header is arranged like the
// Frutiger Aero header in VS Code rather than like the Chrome themes. Blue has
// a pale frosted strip behind the tabs over a sky-blue toolbar; Night has a
// lighter blue strip over deep navy.
//   frame           the glossy strip behind the tabs (Firefox has no second
//                   image for an unfocused window, so the strip stays the same)
//   colors          every other colour, named the way Firefox names them
const THEMES = {
  blue: {
    name: 'Frutiger Aero Blue',
    description: 'A glossy sky-blue Frutiger Aero theme. Matches the Frutiger Aero Daylight theme for VS Code.',
    frame: { highlight: 0.7, stops: [[1, '#d6f3ff'], [18, '#a6ddf5'], [21, '#7fcaec'], [48, '#5db8e2']] },
    frameInactive: { highlight: 0.5, stops: [[1, '#cfe9f5'], [18, '#a5d3e8'], [21, '#7cbcd9'], [48, '#5aa8cc']] },
    toolbar: { highlight: 0.9, stops: [[1, '#f6fdff'], [40, '#e7f7fd'], [110, '#dbf2fc']] },
    colors: {
      tab_text: '#08283b',
      tab_background_text: '#08283b',
      tab_background_text_inactive: '#0b3550',
      bookmark_text: '#0b3a55',
      toolbar_text: '#08283b',
      toolbar_button_icon: '#1a6f9e',
      omnibox_background: '#ffffff',
      omnibox_text: '#08283b',
      ntp_background: '#dbf2fc',
      ntp_text: '#08283b',
      ntp_link: '#0b6fa8',
    },
    firefox: {
      frame: { highlight: 0.95, stops: [[1, '#f7fcff'], [20, '#e6f4fc'], [22, '#d6ecf8'], [44, '#cbe5f5'], [46, '#c2e1f4']] },
      colors: {
        frame_inactive: '#d6e6ef',
        // Tabs on the frosted strip. Since Firefox 157 the selected tab has no
        // shadow, so its own colour and the aqua line make it stand out.
        tab_background_text: '#0b3a55',
        tab_selected: '#ffffff',
        tab_text: '#08283b',
        tab_line: '#24b58c',
        tab_loading: '#24b58c',
        // The sky-blue toolbar. A theme has one icon colour for both rows, so
        // the icons are dark enough for the strip and the toolbar alike.
        toolbar: '#4aa8dc',
        toolbar_text: '#08283b',
        icons: '#0b3a55',
        toolbar_top_separator: '#ffffffb3',
        toolbar_bottom_separator: '#1f7fb8',
        button_background_hover: '#ffffff55',
        button_background_active: '#ffffff88',
        // White address bar
        toolbar_field: '#ffffff',
        toolbar_field_text: '#08283b',
        toolbar_field_border: '#ffffff',
        toolbar_field_focus: '#ffffff',
        toolbar_field_text_focus: '#08283b',
        toolbar_field_border_focus: '#7ce8ff',
        // Menus, the sidebar and Firefox's own new tab page
        popup: '#f6fdff',
        popup_text: '#08283b',
        popup_border: '#8ecfea',
        popup_highlight: '#0b6fa8',
        popup_highlight_text: '#ffffff',
        sidebar: '#e7f7fd',
        sidebar_text: '#08283b',
        sidebar_border: '#9fd3ea',
        sidebar_highlight: '#0b6fa8',
        sidebar_highlight_text: '#ffffff',
        ntp_background: '#dbf2fc',
        ntp_text: '#08283b',
        ntp_card_background: '#ffffff',
      },
    },
  },
  night: {
    name: 'Frutiger Aero Night',
    description: 'A deep navy and aqua Frutiger Aero theme. Matches the Frutiger Aero Deep Aqua theme for VS Code.',
    frame: { highlight: 0.18, stops: [[1, '#1d5a7e'], [18, '#164a68'], [21, '#0f3a54'], [48, '#0d3249']] },
    frameInactive: { highlight: 0.1, stops: [[1, '#173f57'], [18, '#123448'], [21, '#0d2a3c'], [48, '#0b2534']] },
    toolbar: { highlight: 0.15, stops: [[1, '#1a587b'], [40, '#165172'], [110, '#134a69']] },
    colors: {
      tab_text: '#f0fbff',
      tab_background_text: '#e6f7ff',
      tab_background_text_inactive: '#9bd4eb',
      bookmark_text: '#dcf4ff',
      toolbar_text: '#f0fbff',
      toolbar_button_icon: '#8fdcff',
      omnibox_background: '#0b2e42',
      omnibox_text: '#ffffff',
      ntp_background: '#0b2e42',
      ntp_text: '#f0fbff',
      ntp_link: '#8fdcff',
    },
    firefox: {
      frame: { highlight: 0.25, stops: [[1, '#2873a0'], [20, '#216894'], [22, '#1a5d86'], [44, '#17567d'], [46, '#155176']] },
      colors: {
        frame_inactive: '#123f58',
        // Tabs on the blue strip
        tab_background_text: '#e6f7ff',
        tab_selected: '#0b2e42',
        tab_text: '#f0fbff',
        tab_line: '#58dcff',
        tab_loading: '#58dcff',
        // The deep navy toolbar
        toolbar: '#0d3249',
        toolbar_text: '#f0fbff',
        icons: '#8fdcff',
        toolbar_top_separator: '#ffffff26',
        toolbar_bottom_separator: '#061c2a',
        button_background_hover: '#8fdcff26',
        button_background_active: '#8fdcff40',
        // Dark address bar
        toolbar_field: '#134a69',
        toolbar_field_text: '#ffffff',
        toolbar_field_border: '#2a6d8f',
        toolbar_field_focus: '#134a69',
        toolbar_field_text_focus: '#ffffff',
        toolbar_field_border_focus: '#58dcff',
        // Menus, the sidebar and Firefox's own new tab page
        popup: '#0f425e',
        popup_text: '#f0fbff',
        popup_border: '#2a6d8f',
        popup_highlight: '#1a76a2',
        popup_highlight_text: '#ffffff',
        sidebar: '#0f3b54',
        sidebar_text: '#f0fbff',
        sidebar_border: '#1d5a7e',
        sidebar_highlight: '#1a76a2',
        sidebar_highlight_text: '#ffffff',
        ntp_background: '#0b2e42',
        ntp_text: '#f0fbff',
        ntp_card_background: '#134a69',
      },
    },
  },
};

// Every row of a theme image is a single colour, so the width only matters
// where a browser repeats the image sideways, and any width works.
const IMAGE_WIDTH = 512;
const FRAME_HEIGHT = 160;

// ---------------------------------------------------------------------------
// Colours

function rgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [n >> 16, (n >> 8) & 255, n & 255];
}

function last(list) {
  return list[list.length - 1];
}

// colourAt(y) for a gradient: straight lines between the stops, flat outside them.
function gradient({ stops, highlight = 0 }) {
  const points = stops.map(([y, hex]) => [y, rgb(hex)]);
  return (y) => {
    let colour = y <= points[0][0] ? points[0][1] : last(points)[1];
    for (let i = 0; i < points.length - 1; i++) {
      const [y0, c0] = points[i];
      const [y1, c1] = points[i + 1];
      if (y > y0 && y <= y1) {
        const t = (y - y0) / (y1 - y0);
        colour = c0.map((v, k) => v + (c1[k] - v) * t);
        break;
      }
    }
    if (y === 0) colour = colour.map((v) => v + (255 - v) * highlight);
    return colour.map(Math.round);
  };
}

// ---------------------------------------------------------------------------
// PNG encoding (RGB, one colour per row)

const CRC_TABLE = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});

function crc32(bytes) {
  let c = 0xffffffff;
  for (const b of bytes) c = CRC_TABLE[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body));
  return Buffer.concat([length, body, crc]);
}

function stripedPng(width, height, colourAt) {
  const rowBytes = 1 + width * 3;
  const raw = Buffer.alloc(rowBytes * height); // starts as zeros
  for (let y = 0; y < height; y++) {
    const row = y * rowBytes;
    // Filter type 1 ("Sub") stores each pixel as its difference from the one
    // to its left. Every row is a single colour, so only the first pixel needs
    // writing and the rest stay zero, which compresses to almost nothing.
    raw[row] = 1;
    raw.set(colourAt(y), row + 1);
  }
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  header[8] = 8; // bits per channel
  header[9] = 2; // RGB
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', header),
    chunk('IDAT', zlib.deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

module.exports = { THEMES, IMAGE_WIDTH, FRAME_HEIGHT, rgb, last, gradient, stripedPng };
