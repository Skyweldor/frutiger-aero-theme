// Builds firefox-newtab/, the Firefox version of the New Tab page.
//
// chrome-newtab/ is the one copy of the page that people edit, and the folder
// Chrome loads. This script copies its files into firefox-newtab/ as they are
// and writes a Firefox manifest.json next to them. Nothing else differs: the
// page itself checks which browser it is running in (see isFirefox in newtab.js).
//
//   node scripts/build-firefox-newtab.js           writes firefox-newtab/
//   node scripts/build-firefox-newtab.js --check   changes nothing; fails if
//                                                  firefox-newtab/ is out of date
//
// Run it after any change in chrome-newtab/. Don't edit firefox-newtab/ by
// hand, except its README.md, which is written by hand and left alone here.
//
// No dependencies.

'use strict';

const fs = require('fs');
const path = require('path');

const SRC = path.join(__dirname, '..', 'chrome-newtab');
const OUT = path.join(__dirname, '..', 'firefox-newtab');

// The parts of the manifest that only Firefox has.
const FIREFOX = {
  // The add-on's permanent name inside Firefox. It can't change once a version
  // has been signed: to Firefox, another ID is another add-on.
  id: 'frutiger-aero-newtab@synthcity-digilabs',
  // The oldest Firefox that understands data_collection_permissions on every
  // platform. Desktop has it from 140, but web-ext lint warns below 142, where
  // Firefox for Android got it.
  minVersion: '142.0',
  // Chrome permissions Firefox doesn't have. It hands site icons over with the
  // list of most visited sites, so it needs no "favicon" permission.
  dropPermissions: ['favicon'],
};

// Not copied from chrome-newtab/: each folder has its own of these two.
const OWN_FILES = new Set(['manifest.json', 'README.md']);
// Files a browser or an operating system may leave behind.
const JUNK = new Set(['Cached Theme.pak', 'Thumbs.db', '.DS_Store', 'desktop.ini']);
const TEXT = new Set(['.html', '.css', '.js', '.json', '.md', '.txt', '.svg']);

function firefoxManifest(chrome) {
  const { permissions, ...shared } = chrome;
  return {
    ...shared,
    // Chrome also shows its New Tab page in new windows and at startup. Firefox
    // shows the home page there, so the same page is set as the home page too.
    chrome_settings_overrides: { homepage: chrome.chrome_url_overrides.newtab },
    permissions: permissions.filter((name) => !FIREFOX.dropPermissions.includes(name)),
    browser_specific_settings: {
      gecko: {
        id: FIREFOX.id,
        strict_min_version: FIREFOX.minVersion,
        // The page sends nothing anywhere. Firefox asks every new add-on to say so.
        data_collection_permissions: { required: ['none'] },
      },
    },
  };
}

// Every file below a folder, as paths relative to it with forward slashes.
function listFiles(dir, prefix = '') {
  if (!fs.existsSync(dir)) return [];
  const found = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (JUNK.has(entry.name)) continue;
    const relative = prefix + entry.name;
    if (entry.isDirectory()) found.push(...listFiles(path.join(dir, entry.name), `${relative}/`));
    else found.push(relative);
  }
  return found;
}

// What firefox-newtab/ should hold: path -> contents.
function expectedFiles() {
  const files = new Map();
  for (const relative of listFiles(SRC)) {
    if (OWN_FILES.has(relative)) continue;
    files.set(relative, fs.readFileSync(path.join(SRC, relative)));
  }
  const chrome = JSON.parse(fs.readFileSync(path.join(SRC, 'manifest.json'), 'utf8'));
  files.set('manifest.json', Buffer.from(`${JSON.stringify(firefoxManifest(chrome), null, 2)}\n`));
  return files;
}

// Git may check text files out with Windows line endings, so those are
// compared without them. Everything else must match byte for byte.
function sameContents(relative, a, b) {
  if (!TEXT.has(path.extname(relative))) return a.equals(b);
  const unix = (buffer) => buffer.toString('utf8').replace(/\r\n/g, '\n');
  return unix(a) === unix(b);
}

// How firefox-newtab/ on disk differs from what it should hold.
function differences(expected) {
  const problems = [];
  for (const [relative, contents] of expected) {
    const file = path.join(OUT, relative);
    if (!fs.existsSync(file)) problems.push(`missing    ${relative}`);
    else if (!sameContents(relative, contents, fs.readFileSync(file))) problems.push(`out of date ${relative}`);
  }
  for (const relative of listFiles(OUT)) {
    if (!expected.has(relative) && relative !== 'README.md') problems.push(`left over  ${relative}`);
  }
  return problems;
}

const expected = expectedFiles();

if (process.argv.includes('--check')) {
  const problems = differences(expected);
  if (problems.length) {
    console.error(`firefox-newtab/ doesn't match chrome-newtab/:\n  ${problems.join('\n  ')}`);
    console.error('Run: node scripts/build-firefox-newtab.js');
    process.exit(1);
  }
  console.log(`firefox-newtab/ is up to date (${expected.size} files).`);
} else {
  for (const relative of listFiles(OUT)) {
    if (expected.has(relative) || relative === 'README.md') continue;
    fs.rmSync(path.join(OUT, relative));
    console.log(`removed ${relative} (no longer in chrome-newtab/)`);
  }
  for (const [relative, contents] of expected) {
    const file = path.join(OUT, relative);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, contents);
  }
  const { version } = JSON.parse(expected.get('manifest.json').toString('utf8'));
  console.log(`Frutiger Aero Glass New Tab ${version} for Firefox: ${path.relative(process.cwd(), OUT)} (${expected.size} files)`);
}
