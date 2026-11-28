# Frutiger Aero Glass New Tab for Firefox (prototype)

A Firefox add-on that replaces the New Tab page with a Frutiger Aero one: a choice of wallpapers, a glass search box, your most visited sites as clear bubbles, and clock and calendar gadgets. It is the same page as the Chrome version in `../chrome-newtab/`. It needs desktop Firefox 142 or later.

This is a prototype. It is not on addons.mozilla.org yet. It has been run in Firefox 161 on Windows and passes Mozilla's `web-ext lint`.

**This folder is built by a script.** Everything here except this README is copied from `../chrome-newtab/` or written by `scripts/build-firefox-newtab.js`. To change the page, edit it in `chrome-newtab/`, then run this from the repository root:

```
node scripts/build-firefox-newtab.js
```

## Try it

1. Open `about:debugging` in Firefox and click **This Firefox**.
2. Click **Load Temporary Add-on...** and choose the `manifest.json` file in this folder.
3. Open a new tab. Firefox says "Your new tab has changed"; choose **Keep Changes**.
4. The first time the home page opens, Firefox says "Your homepage has changed"; choose **Keep Changes** there too.

Firefox removes a temporary add-on when it closes, and the page's settings go with it. A lasting install needs the add-on to be signed by Mozilla, which hasn't been done yet.

If you have Node.js, this opens Firefox with the add-on already loaded, in a fresh profile that is thrown away afterwards:

```
npx web-ext run --source-dir firefox-newtab
```

## What differs from Chrome

The settings, wallpapers, tile styles and gadgets are the same. These parts differ:

| Part | In Chrome | In Firefox |
| --- | --- | --- |
| Bubbles on Full glass | The wallpaper bends inside each bubble like a glass ball. | A faint blur instead of the bending. Firefox can't bend what is behind an element. The rim, soap film and highlight are the same. |
| Home page | New windows and startup show the New Tab page by themselves. | The add-on also sets the page as the home page, so it shows in new windows and at startup too. Firefox asks you to confirm, and puts your old home page back when the add-on is removed. |
| Address bar | Empty on the New Tab page. | Empty too, with a small "Extension (Frutiger Aero Glass New Tab)" label that Firefox puts on every add-on page. |
| Site icons | Come from Chrome's icon store, which needs the `favicon` permission. | Come with the list of most visited sites. No extra permission. |
| Most visited | Chrome's own list. | Taken from your browsing history. Shortcuts you pinned on Firefox's own New Tab page are not shown. |
| Auto graphics | Picks Lite for 4 GB of memory or less, 2 CPU cores or fewer, or a "reduce transparency" preference. | Firefox reports neither memory nor that preference, so only the cores count: 2 or fewer picks Lite. |
| Calendar week start | Follows the browser's language. | The same from Firefox 153. Older versions start the week on Sunday. |
| Private windows | The page shows there too. | Firefox doesn't run add-ons in private windows unless you allow it, so those show Firefox's own page. |

## Matching browser colours

The page can't change Firefox's tab strip, toolbar or address bar. For those, load the colour theme in `../firefox-theme/`: Frutiger Aero Blue & Night. The two work on their own or together.

## Permissions

| Permission | Why |
| --- | --- |
| `search` | Sends what you type to your own default search engine. |
| `topSites` | Lists your most visited sites as tiles. Firefox describes this as access to browsing history. |

The page makes no network requests and stores only its own settings, in the browser's local storage. The manifest says so in the form Firefox asks for (`data_collection_permissions` is `none`).

## Good to know

- **Settings and clearing data.** In Firefox 161, clearing cookies and site data removed an ordinary site's stored data but left this page's settings alone. Mozilla's documentation still warns that Firefox can clear an add-on's local storage in some cases. If that ever happens, the page simply goes back to its defaults.
- **Most visited needs some history.** In a brand-new Firefox profile the tiles stay hidden until you have visited a few sites.
- **Wallpapers.** `wallpapers/CREDITS.md` lists who made each wallpaper and its licence. Four of them have a licence that isn't confirmed yet. They are left out of any package that is sent to Mozilla for signing.

## Files

- `manifest.json`: the Firefox manifest (Manifest V3), written by the build script from Chrome's.
- `newtab.html`, `newtab.css`, `newtab.js`, `wallpapers.js`, `wallpapers/`, `icons/`: copies of the files in `../chrome-newtab/`. The page itself checks which browser it is running in.
- `README.md`: this file, written by hand.

To check that this folder matches `chrome-newtab/`:

```
node scripts/build-firefox-newtab.js --check
```
