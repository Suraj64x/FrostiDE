<p align="center">
  <a href="https://github.com/Suraj64x/FrostiDE/releases/latest"><img src="images/hero.webp" width="100%" alt="FrostiDE: a quiet, frosty look for Antigravity IDE. Snow falls behind a dark code editor."></a>
</p>

<p align="center">
  <a href="https://github.com/Suraj64x/FrostiDE/releases/latest"><img src="https://img.shields.io/github/v/release/Suraj64x/FrostiDE?style=for-the-badge&label=Download&color=2b7cf0&labelColor=0f1a30" alt="Download the latest release"></a>
  <img src="https://img.shields.io/badge/Themes-10-59b6ff?style=for-the-badge&labelColor=0f1a30" alt="10 themes">
  <img src="https://img.shields.io/badge/Icons-1200+-9fe0ff?style=for-the-badge&labelColor=0f1a30" alt="More than 1200 icons">
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-f2b05e?style=for-the-badge&labelColor=0f1a30" alt="MIT license"></a>
</p>

<p align="center"><b>Less interface, more code.</b><br>Dark themes for Antigravity IDE and VS Code, colorful file icons, a coding font with fancy italics and, in Antigravity, a little blue frost at the bottom of the window.</p>

<img src="images/editor.png" width="100%" alt="The editor in Nightcoal Coal with a TypeScript and a Python file side by side">

## 🚀 Install

1. Download `frostide.vsix` from the [latest release](https://github.com/Suraj64x/FrostiDE/releases/latest).
2. In the IDE, open Extensions → `…` → **Install from VSIX…**
3. Press <kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>P</kbd>, run **FrostiDE: Apply full look**, then close and reopen the IDE.

> [!TIP]
> Only want the colors? Skip step 3 and pick a *Nightcoal* color theme and *Nightcoal Icons*. Those also work in VS Code and its other forks.

## 🎨 Ten themes

One calm set of code colors on ten backgrounds. Text contrast is checked on every build.

<img src="images/themes.png" width="100%" alt="A large Coal window and a tile each for Dusk, Abyss, Terracotta, Lagoon, Alpine, Graphite, Gunmetal, Pine and Dune, every one with code in a different language">

## 🗂️ Icons you can read at a glance

Color goes to the badge and the folder stays gray, so you find files by what they are.

<img src="images/icons.png" width="100%" alt="File and folder icons in four groups: languages, frameworks, folders and tools">

## ✍️ Nightcoal Code

Inter for the code, Fantasque Sans Mono for the italics, in one font. Keywords, comments and parameters get the fancy part.

<img src="images/font.png" width="100%" alt="Clean upright letters next to fancy italics">

## ❄️ What the full look changes

It works in Antigravity IDE on Windows, and it asks before it does anything.

| Part | What happens |
|---|---|
| ⚙️ **Settings** | Applies [`look.json`](extension/look.json). Your old values are saved first. |
| 🔤 **Font** | Installs *Nightcoal Code* for your Windows user. |
| 🧊 **Icon** | Gives the IDE's shortcuts the ice cube. Pin the IDE to the taskbar to see it there. |
| 🌨️ **Frost and name** | Edits one style file and the logo inside the IDE's install folder. |
| 🧭 **Sidebar icons** | Installs [Carbon product icons](https://open-vsx.org/extension/antfu/icons-carbon). |

**IDE updated?** The look is put back on the next start. Close and reopen once more to see it.

**Changed your mind?** Run **FrostiDE: Undo full look**. Only the font stays installed.

**Your own logo?** Save an SVG as `%USERPROFILE%\.antigravity-ide\frostide\logo.svg` before you apply.

> [!WARNING]
> Because of the style file edit, the IDE may say *"Your installation appears to be corrupt"*. That check compares the IDE's files with the originals, so while the look is on it can't warn you about other changes either.

<details>
<summary><b>🛠️ Build it yourself</b></summary>

<br>

Needs Windows, Node 22 and the Material Icon Theme extension installed in Antigravity IDE.

```
node build.js                # writes frostide.vsix
node test.js                 # simulates an IDE update on a fake install
node images/make-images.js   # redraws the images on this page (also needs Edge, ffmpeg and the Carbon icons)
```

The images here are drawn from the real theme, font and icon files, and the code in them is colored by the IDE's own syntax engine.

</details>

## 📄 Licenses

Code and themes: [MIT](LICENSE). File icons: adapted from [Material Icon Theme](https://github.com/material-extensions/vscode-material-icon-theme) (MIT, license included in the VSIX). *Nightcoal Code* font: [SIL OFL 1.1](licenses/NightcoalCode-OFL.txt), made from Inter and Fantasque Sans Mono. The terminal uses [JetBrains Mono](https://www.jetbrains.com/lp/mono/) if you have it, otherwise Cascadia Mono.

<sub>Not affiliated with Google or Antigravity.</sub>
