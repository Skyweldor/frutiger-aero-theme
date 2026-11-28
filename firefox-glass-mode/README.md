# Glass Mode for Firefox (optional, prototype)

An extra for the Frutiger Aero Blue & Night theme in `../firefox-theme/`. It adds the parts of the Frutiger Aero header in VS Code that a Firefox theme can't draw. It is the Firefox counterpart of Glass Mode in VS Code.

| Part | Blue (light mode) | Night (dark mode) |
| --- | --- | --- |
| Behind the tabs | Glossy Windows 7 caption, paler while the window isn't in front | Glossy blue strip |
| Selected tab | Glossy white with an aqua glow | Dark glass with an aqua glow |
| Window buttons (Windows) | Glass buttons with a red Close; they glow when you point at them | The same in dark glass |
| Back and Forward | Blue glass orbs, muted when there's nothing to go back to | The same |
| Toolbar | Glossy sky blue with white icons | Glossy navy with aqua icons |
| Address bar | Glass | Dark glass |

It is one file, `userChrome.css`. It isn't an add-on: Firefox doesn't let add-ons change its own buttons and bars this way, so the file goes into your Firefox profile. On Windows a double-click does that for you; elsewhere it's copied in by hand.

**It only works with the Frutiger Aero Blue & Night theme.** With any other theme the file does nothing, so switching themes is safe. It follows the theme between Blue and Night by itself.

## Install on Windows (double-click)

1. Double-click `install-windows.cmd`. A window shows what it did; press a key to close it.
2. Close Firefox completely (every window) if it was open, and open it again.

That's all. If Windows shows "Windows protected your PC" (it does for files from the internet that aren't signed), click **More info** and then **Run anyway**.

What it changes, in the profile Firefox opens by default (if you have more than one Firefox, such as Developer Edition, it asks which):

- `chrome\userChrome.css`: Glass Mode is added between two marker lines. If you already have a `userChrome.css`, Glass Mode goes after your own changes and a copy of the old file is kept next to it (`userChrome.css.backup-<date>`).
- `user.js`: one line turns on Firefox's setting for `userChrome.css`.

Running it again updates Glass Mode in place, for example after you download a newer version. `glass-mode-windows.ps1` is the script both `.cmd` files run; keep the files together.

## Install by hand (any system)

1. Type `about:config` in the address bar and click **Accept the Risk and Continue**.
2. Search for `toolkit.legacyUserProfileCustomizations.stylesheets` and click the toggle button so it reads `true`.
3. Type `about:support` in the address bar. Next to **Profile Folder**, click **Open Folder**.
4. In that folder, make a folder named `chrome` (if there isn't one) and copy `userChrome.css` into it.
   If there is already a `userChrome.css` there, it holds someone's own changes: paste this file's contents at the end of it instead of replacing it.
5. Close Firefox completely and open it again. Firefox reads the file only when it starts.

If you loaded the theme with **Load Temporary Add-on** in `about:debugging`, Firefox removed it when it closed. Load `firefox-theme/manifest.json` again after the restart.

## Remove

On Windows, double-click `remove-windows.cmd` and restart Firefox. It takes out only what the installer added, and also a copy you put in by hand; your own changes stay.

By hand: delete `userChrome.css` from the `chrome` folder (or the Glass Mode part of it) and restart Firefox.

Either way Firefox's `userChrome.css` setting stays on, which does nothing without the file. To turn it off too, set `toolkit.legacyUserProfileCustomizations.stylesheets` back to `false` in `about:config`.

## Good to know

- **Unofficial.** Mozilla doesn't support `userChrome.css`, and Firefox renames its inner parts now and then. If the header looks wrong after a Firefox update, remove the file until it has been updated. It was made for Firefox 161 on Windows.
- **Tested** in Firefox 161 on Windows 10: Blue and Night, pointing at buttons, the address bar with its results open, compact and touch sizes, vertical tabs, and another theme (where it changed nothing). The Windows installer and remover were tested on a new profile, a profile with its own `userChrome.css` and `user.js` (both given back exactly on removal), a hand-copied Glass Mode, a `user.js` that turned the setting off, two Firefoxes on one computer, and with Firefox open.
- **Window buttons on Windows only.** On macOS and Linux the system's own window buttons stay. The rest hasn't been tried on macOS or Linux yet.
- **Readable.** Text keeps at least 4.5:1 against what's behind it and icons 3:1, the same limits the theme uses, measured on pictures of Firefox 161. That's why the toolbar's bright shine stops above the icons, and why the bookmarks bar keeps dark text.
- **Empty bookmarks bar.** Firefox's blue "Manage bookmarks" link is hard to read on blue, so the file shows it in the theme's text colour, underlined.
- **Not on addons.mozilla.org.** Mozilla's add-on site only takes add-ons, and this is a file.

## Changing it

The colours are at the top of `userChrome.css`, as `--fa-...` settings: Blue first, Night below it. The parts that exist in VS Code's Glass Mode use the same values as `css/frutiger-aero-minimal-glass.css`. Restart Firefox to see a change.
