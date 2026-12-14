// Adds what no setting can: frost, the logo + "FrostiDE" at the top left, and the code font on Explorer file names.
// The extension runs this; by hand: node patch-ide.js [--undo]   (restart the IDE after either)
const fs = require('fs'), path = require('path'), crypto = require('crypto'), os = require('os');
const HOME = process.env.FROSTIDE_HOME || path.join(os.homedir(), '.antigravity-ide', 'frostide'), FLAG = path.join(HOME, 'on'), MARK = '\n/* nightcoal-patch */';
const ICON = '.monaco-workbench .part.titlebar>.titlebar-container>.titlebar-left>.window-appicon:not(.codicon)';
// Frost: two tiles of snowflakes. Only transform and opacity animate (cheap on the GPU); it stops when the IDE is unfocused or Windows animations are off.
const BLUE = '#6fb3ff', flakes = (width, height, n, seed) => {   // the two tiles differ in both sizes, so no pattern shows
  const r = () => (seed = seed * 16807 % 2147483647) / 2147483647, n1 = (v, d = 1) => v.toFixed(d);
  const arm = [0, 60, 120].map(a => `<path d="M0-4V4M-1.3-3 0-1.9 1.3-3M-1.3 3 0 1.9 1.3 3" transform="rotate(${a})"/>`).join('');
  const one = i => {   // one flake per column keeps a sparse sky even; every third is a plain dot
    const x = n1((i + .2 + r() * .6) / n * width), y = n1(12 + r() * (height - 24));
    return i % 3 ? `<g transform="translate(${x} ${y}) rotate(${n1(r() * 60, 0)}) scale(${n1(1.35 + r() * .55, 2)})" fill="none" stroke="${BLUE}" stroke-width=".75" stroke-linecap="round" opacity="${n1(.65 + r() * .35, 2)}">${arm}</g>`
      : `<circle cx="${x}" cy="${y}" r="${n1(1.2 + r() * .8, 2)}" opacity="${n1(.5 + r() * .4, 2)}"/>`;
  };
  return `url("data:image/svg+xml;base64,${Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" fill="${BLUE}">${Array.from({ length: n }, (_, i) => one(i)).join('')}</svg>`).toString('base64')}")`;
};
const W = '.monaco-workbench', TOP = ':is(.part.titlebar,.part.editor>.content .editor-group-container.empty)';
const both = (...hosts) => hosts.flatMap(h => [h + '::before', h + '::after']).join(',');
const FROST = `
@keyframes nightcoal-fall{to{transform:translate3d(0,var(--fall),0)}}
@keyframes nightcoal-drift{0%{transform:translate3d(0,-50px,0);opacity:0}30%,65%{opacity:.8}100%{transform:translate3d(14px,60px,0);opacity:0}}
${W} ${TOP}{position:relative;overflow:hidden}
${both(W, `${W} ${TOP}`)}{content:"";position:absolute;pointer-events:none;background:${flakes(1130, 760, 26, 71993)}}
${W}::after,${W} ${TOP}::after{background-image:${flakes(870, 590, 14, 990017)}}
${both(`${W} ${TOP}`)}{--fall:760px;inset:calc(-1*var(--fall)) 0 0;opacity:.7;animation:nightcoal-fall 110s linear infinite}
${W} ${TOP}::after{--fall:590px;animation-duration:56s}
${both(W)}{inset:auto 0 0;height:26%;z-index:20;opacity:0;-webkit-mask-image:radial-gradient(62% 105% at 50% 0,transparent 55%,#000);animation:nightcoal-drift 18s linear infinite}
${W}::after{animation-delay:-9s}
${both(W + ':has(.part.titlebar.inactive)', `${W}:has(.part.titlebar.inactive) ${TOP}`)}{animation-play-state:paused}
${both(W + '.monaco-reduce-motion', `${W}.monaco-reduce-motion ${TOP}`)}{display:none}
@media (prefers-reduced-motion:reduce){${both(W, `${W} ${TOP}`)}{display:none}}
`;
const PATCH = `${MARK}
${ICON}{width:auto;padding-left:39px;background-size:22px;background-position:9px center;display:flex;align-items:center}
${ICON}::after{content:"FrostiDE";font:600 13px 'Nightcoal Code','Segoe UI',sans-serif;font-feature-settings:'cv11';letter-spacing:.2px;color:var(--vscode-editor-foreground);white-space:nowrap}
.monaco-workbench :is(.explorer-folders-view,.open-editors) .monaco-icon-label-container{font-family:'Nightcoal Code','Segoe UI',sans-serif;font-feature-settings:'cv11','cv03','cv04','cv09'}
.monaco-workbench :is(.explorer-folders-view,.open-editors) .label-name{font-style:normal!important}${FROST}`;
const files = app => ({ css: path.join(app, 'out/vs/workbench/workbench.desktop.main.css'), logo: path.join(app, 'out/media/code-icon.svg'), logoBackup: path.join(app, 'out/media/code-icon.original.svg') });
const write = (f, data) => { fs.writeFileSync(f + '.new', data); fs.renameSync(f + '.new', f); };   // never leaves a half-written file
const isPatched = app => fs.readFileSync(files(app).css, 'utf8').includes(MARK), isCurrent = app => fs.readFileSync(files(app).css, 'utf8').includes(PATCH);   // an older version of ours is patched but not current
const myLogo = () => [path.join(HOME, 'logo.svg'), path.join(__dirname, 'frostide.svg'), path.join(__dirname, '../icon/frostide.svg')].find(fs.existsSync);   // drop your own logo.svg in HOME

function original(app) {   // the IDE's own CSS without our part; refuses a file someone else changed
  const clean = fs.readFileSync(files(app).css, 'utf8').split(MARK)[0];
  const want = JSON.parse(fs.readFileSync(path.join(app, 'product.json'), 'utf8')).checksums?.['vs/workbench/workbench.desktop.main.css'];
  if (crypto.createHash('sha256').update(clean).digest('base64').replace(/=+$/, '') !== want) throw Error('the IDE style file was already changed by something else');
  return clean;
}
function patch(app) {
  const f = files(app), clean = original(app);
  if (!isPatched(app)) fs.copyFileSync(f.logo, f.logoBackup);   // unpatched means the logo is still the IDE's own
  write(f.logo, fs.readFileSync(myLogo())); write(f.css, clean + PATCH);
  fs.mkdirSync(HOME, { recursive: true }); fs.writeFileSync(FLAG, '');
}
function undo(app) {
  const f = files(app), clean = original(app);
  if (isPatched(app)) { write(f.css, clean); if (fs.existsSync(f.logoBackup)) fs.renameSync(f.logoBackup, f.logo); }
  fs.rmSync(FLAG, { force: true });
}
module.exports = { patch, undo, isCurrent, HOME, FLAG };
if (require.main === module) {
  const app = path.join(process.env.LOCALAPPDATA, 'Programs/Antigravity IDE/resources/app'), off = process.argv.includes('--undo');
  (off ? undo : patch)(app); console.log(off ? 'undone' : 'patched');
}
