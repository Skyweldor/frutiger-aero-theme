# Frutiger Aero Glass Theme Suite

[![VS Code Marketplace](https://img.shields.io/visual-studio-marketplace/v/synthcity-digilabs.frutiger-aero-theme?label=VS%20Code%20Marketplace)](https://marketplace.visualstudio.com/items?itemName=synthcity-digilabs.frutiger-aero-theme)
[![Open VSX](https://img.shields.io/open-vsx/v/synthcity-digilabs/frutiger-aero-theme?label=Open%20VSX)](https://open-vsx.org/extension/synthcity-digilabs/frutiger-aero-theme)
[![Open VSX downloads](https://img.shields.io/open-vsx/dt/synthcity-digilabs/frutiger-aero-theme?label=Open%20VSX%20downloads)](https://open-vsx.org/extension/synthcity-digilabs/frutiger-aero-theme)

Glossy, sky-blue and emerald color themes inspired by the mid-2000s Frutiger Aero look, with an optional frosted **glass mode**: a scenic wallpaper behind see-through panels, glass tabs and headers, and an Aero-style title bar.

![Daylight Glass with Scenic Wallpaper glass mode](images/screenshot-daylight-glass.png)

| Deep Aqua | Split editor |
| --- | --- |
| ![Deep Aqua with glass mode](images/screenshot-deep-aqua.png) | ![Two editors side by side under glass](images/screenshot-split-editor.png) |

![Glass bottom panel under the editor](images/screenshot-glass-panel.png)

*Screenshots show the Scenic Wallpaper + Full Glass mode.*

## Install

**From the VS Code Marketplace:** [install Frutiger Aero Glass Theme Suite](https://marketplace.visualstudio.com/items?itemName=synthcity-digilabs.frutiger-aero-theme), or search for "Frutiger Aero" in the Extensions view. Updates install automatically.

**From Open VSX** (VSCodium, Cursor, Windsurf and other editors that install from Open VSX): [install Frutiger Aero Glass Theme Suite from Open VSX](https://open-vsx.org/extension/synthcity-digilabs/frutiger-aero-theme), or search for "Frutiger Aero" in the editor's Extensions view. From a terminal: `codium --install-extension synthcity-digilabs.frutiger-aero-theme` (use your editor's own command in place of `codium`).

**From a GitHub release:** download the `.vsix` file from the [latest release](https://github.com/Skyweldor/frutiger-aero-theme/releases/latest), then either:

- In the Extensions view, click **⋯** at the top, choose **Install from VSIX...** and pick the file, or
- Run `code --install-extension frutiger-aero-theme-1.0.1.vsix` in a terminal.

The `.vsix` works in any VS Code-based editor, including Antigravity, Cursor and VSCodium, so it's the way to go if your editor can't reach either registry.

## Color themes

Open the theme picker (`Ctrl+K Ctrl+T`, or `Cmd+K Cmd+T` on macOS) and choose:

- **Frutiger Aero (Daylight Glass)**: bright cerulean, emerald and sky-blue.
- **Frutiger Aero (Deep Aqua)**: deeper ocean and teal for long sessions.

In editors that rebind those keys, such as Cursor, run **Preferences: Color Theme** from the Command Palette instead.

The color themes work on their own and don't change anything else about VS Code.

## Glass mode (optional)

VS Code themes can only set flat colors, so the glass effects are stylesheets injected by the free [Custom CSS and JS Loader](https://marketplace.visualstudio.com/items?itemName=be5invis.vscode-custom-css) extension. This extension sets everything up for you. In editors that use Open VSX, the loader comes from [its Open VSX listing](https://open-vsx.org/extension/s-h-a-d-o-w/vscode-custom-css), a fork of the same extension.

1. Choose one of the Frutiger Aero color themes.
2. Run **Frutiger Aero: Enable Glass Mode** from the Command Palette (`Ctrl+Shift+P`).
3. If the loader isn't installed yet, click **Install Loader**, then run the command again.
4. Pick a mode:
   - **Scenic Wallpaper + Full Glass** (recommended): wallpaper behind frosted, see-through panels.
   - **Pure CSS Mesh & Orbs**: gradient hills and glass orbs, no image.
   - **Minimal Glass Chrome**: glossy tabs, headers and title bar on a plain editor.
5. Click **Apply Now**. If VS Code then asks to restart, click **Restart**; otherwise **fully quit and reopen** it yourself. Reloading the window isn't enough.

To undo everything, run **Frutiger Aero: Disable Glass Mode**.

### What glass mode changes

- Adds the chosen stylesheets to `vscode_custom_css.imports`. Any imports of your own are kept.
- Makes `sideBar.background` transparent for the two Frutiger Aero themes only, so panels like chat views show the glass. This isn't done in Minimal mode.
- Sets `window.controlsStyle` to `custom` on Windows and Linux, so the minimize, maximize and close buttons can be drawn as glass buttons.

### Good to know

- **"Your installation appears to be corrupt":** the loader works by patching VS Code's files, so VS Code shows this warning. It's expected. Choose **Don't show again**.
- **After a VS Code update,** the patch is removed. Run **Enable Glass Mode** (or the loader's **Reload Custom CSS and JS**) again and restart.
- **After this extension updates,** it offers to re-apply the glass from the new version automatically.
- **Administrator rights:** if VS Code is installed in a protected folder such as `Program Files`, the loader needs VS Code to run as administrator once to apply the patch.
- **Pages that stay mostly solid:** webview pages in the editor area, such as Markdown preview and extension details, show the theme's tinted editor color instead of full glass, because the stylesheets can't reach inside them.
- **Claude Code tool output looks blank:** with Full Glass or Mesh & Orbs, the boxes that show a tool's input and output in the Claude Code panel can appear empty. They fade out using the sidebar color, which glass mode makes transparent. The optional [patch script](scripts/patch-claude-code-webview.js) in this repository fixes it: run `node scripts/patch-claude-code-webview.js`, then reload the window. Run it again after each Claude Code update. Minimal Glass Chrome mode isn't affected.

## Credits

Created by [Skyweldor](https://github.com/Skyweldor) and published by [SynthCity DigiLabs](https://www.synthcitydigilabs.com/) on the [VS Code Marketplace](https://marketplace.visualstudio.com/items?itemName=synthcity-digilabs.frutiger-aero-theme) and [Open VSX](https://open-vsx.org/extension/synthcity-digilabs/frutiger-aero-theme).

## License

[MIT](LICENSE).
