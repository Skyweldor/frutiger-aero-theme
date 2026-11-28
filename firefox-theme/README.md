# Frutiger Aero Blue & Night for Firefox (prototype)

One colour theme for Firefox's tab strip, toolbar, address bar, menus and sidebar. Its header is arranged like the Frutiger Aero header in VS Code: a frosted strip with the tabs on top, and a blue toolbar below it. It holds two looks:

| Look | When Firefox shows it | Goes with the VS Code theme |
| --- | --- | --- |
| Blue: pale frosted tab strip, sky-blue toolbar, white address bar, dark text | The computer is in light mode | Frutiger Aero Daylight |
| Night: blue tab strip, deep navy toolbar, dark address bar, light text | The computer is in dark mode | Frutiger Aero Deep Aqua |

Firefox switches between them by itself. Chrome can't do that, which is why Chrome has two separate themes. The Chrome themes use the same blues and aquas but keep their own arrangement, with the blue strip behind the tabs and a light toolbar.

It goes well with the New Tab page in `../firefox-newtab/`, but each works on its own.

This is a prototype. It is not on addons.mozilla.org yet. Both looks have been run in Firefox 161 on Windows, and the theme passes Mozilla's `web-ext lint`. The colours may still change.

## Try it

1. Open `about:debugging` in Firefox and click **This Firefox**.
2. Click **Load Temporary Add-on...** and choose the `manifest.json` file in this folder.

Firefox removes a temporary add-on when it closes. A lasting install needs the theme to be signed by Mozilla, which hasn't been done yet.

To go back to Firefox's own colours, open `about:addons`, click **Themes** and enable another theme.

## What a Firefox theme can't do

A theme sets a colour for each part of Firefox, plus one picture behind the tab strip. That's all.

- **No glass or gloss on the toolbar.** The toolbar and the address bar are flat colours.
- **No orb buttons, glass window buttons or glowing tabs.** A theme can't change shapes or draw buttons.
- **One icon colour.** The same icon colour is used on the tab strip and on the toolbar, so in the Blue look the icons are dark on both.
- **Focus rings keep the system's accent colour.** Since Firefox 157, themes can't change it.
- **Unfocused windows look the same.** Firefox has no second image for a window that isn't in front, so the glossy strip doesn't dim the way it does in Chrome.

All of these except the focus rings are what the optional **Glass Mode** file in `../firefox-glass-mode/` adds, like Glass Mode in VS Code. It is a `userChrome.css` file that you copy into your Firefox profile, since a theme can't include one.

## Changing the colours

Everything in this folder except this README is written by `scripts/build-firefox-theme.js`. The colours are the `firefox` part of each palette in `scripts/theme-shared.js`, next to the Chrome colours. Edit them there, then run this from the repository root:

```
node scripts/build-firefox-theme.js
```

Before it writes anything, the script checks that text and icons stay readable on what they sit on: at least 4.5:1 for text and 3:1 for icons. If a colour change goes below that, it lists the problem and writes nothing.

| File | What it is |
| --- | --- |
| `manifest.json` | The theme. `theme` holds the Blue look and `dark_theme` the Night look. |
| `images/blue-frame.png` | The glossy strip behind the tabs in the Blue look. Firefox repeats it sideways. |
| `images/night-frame.png` | The same for the Night look. |

To see a change, click **Reload** next to the theme in `about:debugging`.
