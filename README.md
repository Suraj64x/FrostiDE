# ❄️ SMOKiE iDE

A dark, minimal look for **Antigravity IDE**: 10 flat Nightcoal themes, colored file and folder icons, a clean code font with fancy italics, soft blue frost, and a snowflake taskbar icon.

<img src="icon/smokie-ide.png" width="128" alt="Ice-blue snowflake on a black rounded square">

## Install

1. Download `nightcoal-themes.vsix` from [Releases](https://github.com/Suraj64x/smokie-ide/releases/latest).
2. In the IDE: Extensions → `…` → **Install from VSIX…**
3. Press `Ctrl+Shift+P` and run **SMOKiE iDE: Apply full look**, then close and reopen the IDE.

Only want the colors? Skip step 3 and pick a *Nightcoal* color theme and *Nightcoal Icons*. That part also works in VS Code and its other forks.

## What "Apply full look" does

Antigravity IDE on Windows only. It asks before it does anything, then:

- sets the look settings in [`extension/look.json`](extension/look.json) (your old values are saved first)
- installs the *Nightcoal Code* font for your Windows user
- gives the IDE's shortcuts the snowflake icon (pin the IDE to the taskbar to see it there)
- adds frost, logo and name by editing a style file and the logo **inside the IDE's install folder**
- installs [Carbon product icons](https://open-vsx.org/extension/antfu/icons-carbon) for the sidebar

⚠️ Because of that edit, the IDE may say *"Your installation appears to be corrupt"*. That check compares the IDE's files with the originals, so it also can't warn you about other changes while the look is on.

After an IDE update the look is put back on the next start. Close and reopen once more to see it.

**Undo:** run **SMOKiE iDE: Undo full look**. The font stays installed.

**Your own logo:** save an SVG as `%USERPROFILE%\.antigravity-ide\smokie\logo.svg` before you apply.

The terminal font is [JetBrains Mono](https://www.jetbrains.com/lp/mono/) if you have it, otherwise Cascadia Mono.

## Build

Needs Windows, Node 22 and the Material Icon Theme extension installed in Antigravity IDE.

```
node build.js   # writes nightcoal-themes.vsix
node test.js    # simulates an IDE update on a fake install
```

## Licenses

Code and themes: [MIT](LICENSE). File icons: adapted from [Material Icon Theme](https://github.com/material-extensions/vscode-material-icon-theme) (MIT, license included in the VSIX). *Nightcoal Code* font: [SIL OFL 1.1](licenses/NightcoalCode-OFL.txt), made from Inter and Fantasque Sans Mono.

Not affiliated with Google or Antigravity.
