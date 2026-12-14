# Changelog

## Unreleased

- README: Open VSX install instructions, registry badges and a credits section.
- Publishing: one GitHub Action now publishes each tagged release to both the VS Code Marketplace and Open VSX.

## 1.0.1

- Fixed **Enable Glass Mode** failing with "vscode_custom_css.imports is not a registered configuration" when the Custom CSS and JS Loader wasn't installed yet. The command now offers to install the loader first.
- **Install Loader** now works in Cursor, VSCodium and other editors that use Open VSX, where the loader is published under a different ID. Glass mode recognizes either one.
- On Windows and Linux, VS Code's own "A setting has changed that requires a restart" dialog no longer comes up before **Apply Now** or **Remove Now**. It now appears once the glass is applied or removed, and its **Restart** button finishes the job.

## 1.0.0

- Two color themes: **Frutiger Aero (Daylight Glass)** and **Frutiger Aero (Deep Aqua)**.
- **Frutiger Aero: Enable Glass Mode** command with three modes: Scenic Wallpaper + Full Glass, Pure CSS Mesh & Orbs, and Minimal Glass Chrome.
- See-through glass for the sidebar, editor, bottom panel and secondary sidebar, including VS Code's "modern UI" floating panels.
- Aero-style title bar: frosted caption, glowing title text, glass caption buttons and blue orb Back/Forward buttons.
- Readable dark-aqua menus and pickers.
- **Frutiger Aero: Disable Glass Mode** command that removes everything the enable command set.
- High-contrast I-beam mouse pointer over code and a soft glow on the typing caret.
- Pale aqua links that stay readable over the wallpaper, and a soft text shadow on the Welcome page.
