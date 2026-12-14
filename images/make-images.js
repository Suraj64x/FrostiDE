// Draws the README images from the real theme, font and icon files. Code is colored by the IDE's own syntax engine.
// Needs Antigravity IDE, the Carbon icons extension, Microsoft Edge and ffmpeg. Run: node build.js && node images/make-images.js [name]
const fs = require('fs'), path = require('path'), os = require('os'), { execFileSync, spawn } = require('child_process');
const ROOT = path.join(__dirname, '..'), APP = path.join(process.env.LOCALAPPDATA, 'Programs/Antigravity IDE/resources/app'), EXTS = path.join(os.homedir(), '.antigravity-ide/extensions');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'img-')), url = f => require('url').pathToFileURL(f).href;
execFileSync('C:/Windows/System32/tar.exe', ['-xf', path.join(ROOT, 'nightcoal-themes.vsix'), '-C', tmp]);
const EXT = path.join(tmp, 'extension'), json = f => JSON.parse(fs.readFileSync(f, 'utf8'));
const carbonDir = path.join(EXTS, fs.readdirSync(EXTS).filter(d => d.startsWith('antfu.icons-carbon-')).pop()), carbon = json(path.join(carbonDir, 'icons-carbon.json'));
const icons = json(path.join(EXT, 'nightcoal-icons.json')), NAMES = fs.readdirSync(path.join(EXT, 'themes')).map(f => f.replace('.json', '')).sort((a, b) => (b === 'Coal') - (a === 'Coal'));
const theme = n => json(path.join(EXT, 'themes', n + '.json')), esc = s => s.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));

// ---- real syntax colors
const tm = require(APP + '/node_modules/vscode-textmate'), onig = require(APP + '/node_modules/vscode-oniguruma');
const GRAMMAR = { 'source.ts': 'typescript-basics/syntaxes/TypeScript.tmLanguage.json', 'source.python': 'python/syntaxes/MagicPython.tmLanguage.json' };
let registry;
async function paint(code, name, scope = 'source.ts') {
  const t = theme(name); registry ??= (await onig.loadWASM(fs.readFileSync(APP + '/node_modules/vscode-oniguruma/release/onig.wasm').buffer), new tm.Registry({
    onigLib: Promise.resolve({ createOnigScanner: p => new onig.OnigScanner(p), createOnigString: s => new onig.OnigString(s) }),
    loadGrammar: async s => GRAMMAR[s] ? tm.parseRawGrammar(fs.readFileSync(path.join(APP, 'extensions', GRAMMAR[s]), 'utf8'), 'g.json') : null }));
  registry.setTheme({ settings: [{ settings: { foreground: t.colors['editor.foreground'], background: t.colors['editor.background'] } }, ...t.tokenColors] });
  const g = await registry.loadGrammar(scope), map = registry.getColorMap(); let st = tm.INITIAL;
  return code.split('\n').map(l => {
    const r = g.tokenizeLine2(l, st); st = r.ruleStack; let out = '';
    for (let i = 0; i < r.tokens.length; i += 2) {   // metadata bits: font style 11-14, foreground 15-23
      const m = r.tokens[i + 1], fs = m >>> 11 & 15, text = l.slice(r.tokens[i], r.tokens[i + 2] ?? l.length);
      out += `<span style="color:${map[m >>> 15 & 511]}${fs & 1 ? ';font-style:italic' : ''}${fs & 2 ? ';font-weight:700' : ''}">${esc(text)}</span>`;
    }
    return out;
  });
}

// ---- parts
const svgIcon = id => `<img src="${url(path.join(EXT, icons.iconDefinitions[id].iconPath))}">`;
const fileIcon = n => { const p = n.toLowerCase().split('.'); let id = icons.fileNames[n.toLowerCase()]; for (let i = 1; !id && i < p.length; i++) id = icons.fileExtensions[p.slice(i).join('.')] || icons.languageIds[{ ts: 'typescript', py: 'python', css: 'css', html: 'html', js: 'javascript', md: 'markdown', yml: 'yaml', json: 'json' }[p.slice(i).join('.')]]; return svgIcon(id || icons.file); };
const folderIcon = (n, open) => svgIcon((open ? icons.folderNamesExpanded : icons.folderNames)[n.toLowerCase()] || (open ? icons.folderExpanded : icons.folder));
const ui = k => `<i class="ui">${String.fromCodePoint(parseInt(carbon.iconDefinitions[k].fontCharacter.replace(/\\/g, ''), 16))}</i>`;
const ctl = d => `<svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor"><path d="${d}"/></svg>`, X = ctl('M2 2 10 10M10 2 2 10');   // window controls
const LOGO = url(path.join(ROOT, 'icon/smokie-ide.svg'));
const rng = seed => () => (seed = seed * 16807 % 2147483647) / 2147483647;
const FLAKE = [0, 60, 120].map(a => `<path d="M0-4V4M-1.3-3 0-1.9 1.3-3M-1.3 3 0 1.9 1.3 3" transform="rotate(${a})"/>`).join('');
// flakes fall a whole number of heights per loop, so an animation has no seam
const flakes = (n, w, h, seed, [lo, hi], t = 0, fade = '') => { const r = rng(seed); return `<svg class="flakes" width="${w}" height="${h}" style="${fade}" fill="none" stroke="#7fbcff" stroke-width=".7" stroke-linecap="round">${Array.from({ length: n }, (_, i) => {
  const x = (i + .15 + r() * .7) / n * w, s = lo + r() ** 2 * (hi - lo), H = h + 80, y = (r() * H + t * H) % H - 40, sway = Math.sin(2 * Math.PI * (t + r())) * 10, spin = r() * 60 + t * 60 * (r() > .5 ? 1 : -1);
  return `<g transform="translate(${(x + sway).toFixed(2)} ${y.toFixed(2)}) rotate(${spin.toFixed(2)}) scale(${s.toFixed(2)})" opacity="${(.35 + r() * .6).toFixed(2)}">${FLAKE}</g>`; }).join('')}</svg>`; };
const CODE = `import { crystal } from './crystal'

/** Grows a snowflake, one arm at a time. */
export async function freeze(drops: number, cold = -12) {
  const arms = await crystal.grow({ drops, cold })

  if (arms.length < 6) return null
  return arms.map((arm) => \`*\${arm.id}\`).join(' ')
}

export class Winter {
  private flakes = new Map<string, Flake>()
  readonly silent = true

  async fall(count: number) {
    for (const flake of await this.sky.next(count)) {
      this.flakes.set(flake.id, flake)
    }
    return this.flakes.size > 0 && this.silent
  }
}`;
const PY = `from dataclasses import dataclass

@dataclass
class Sky:
    """Drops the next flakes."""
    depth: float = 3.5
    clear: bool = False

    def next(self, count: int):
        if self.clear:
            raise ValueError("no snow")
        for i in range(count):
            yield f"flake-{i:02}"

sky = Sky(depth=4.2)
print(len(list(sky.next(24))))`;
const TREE = [[0, '.github', 0], [0, 'src', 1], [1, 'components', 0], [1, 'hooks', 0], [1, 'styles', 0], [1, 'crystal.ts'], [1, 'freeze.ts', 'on'], [1, 'sky.py'], [0, 'tests', 0], [0, 'assets', 0], [0, '.gitignore'], [0, 'Dockerfile'], [0, 'index.html'], [0, 'package.json'], [0, 'README.md'], [0, 'tsconfig.json'], [0, 'vite.config.ts']];
async function ide({ name = 'Coal', w, h, frost = '', split = 0 }) {
  const t = theme(name), c = t.colors, lines = await paint(CODE, name), py = await paint(PY, name, 'source.python');
  const pre = (ls, cur) => `<pre>${ls.map((l, i) => `<div><u style="color:${i === cur ? c['editorLineNumber.activeForeground'] : c['editorLineNumber.foreground']}">${i + 1}</u>${l || ' '}</div>`).join('')}</pre>`;
  return `<div class="win" style="width:${w}px;height:${h}px;background:${c['editor.background']};color:${c['sideBar.foreground']}">
  <div class="bar"><img src="${LOGO}"><b style="color:${c['editor.foreground']}">SMOKiE iDE</b><span>frostbite</span><em>${ctl('M1 6H11')}${ctl('M1.5 1.5H10.5V10.5H1.5Z')}${X}</em></div>
  <div class="main"><nav>${['files', 'search', 'source-control', 'debug-alt', 'extensions'].map((k, i) => `<div style="color:${i ? c['activityBar.inactiveForeground'] : c['activityBar.foreground']}">${ui(k)}</div>`).join('')}</nav>
  <aside><h6>Explorer</h6>${TREE.map(([d, n, o]) => `<div class="row" style="padding-left:${14 + d * 16}px;${o === 'on' ? `background:${c['list.inactiveSelectionBackground']};color:${c['list.inactiveSelectionForeground']}` : ''}">${o === 0 || o === 1 ? folderIcon(n, o) : fileIcon(n)}${n}</div>`).join('')}</aside>
  <section><div class="tabs"><div style="color:${c['tab.activeForeground']};box-shadow:inset 0 2px ${c['tab.activeBorderTop']}">${fileIcon('freeze.ts')}freeze.ts${X}</div><div style="color:${c['tab.inactiveForeground']}">${fileIcon('crystal.ts')}crystal.ts</div></div>
  ${pre(lines, 4)}</section>${split ? `<section style="flex:none;width:${split}px;border-left:1px solid ${c['editorGroup.border']}"><div class="tabs"><div style="color:${c['tab.inactiveForeground']}">${fileIcon('sky.py')}sky.py</div></div>${pre(py)}</section>` : ''}</div>${frost}</div>`;
}
const CSS = `@font-face{font-family:NC;src:url(${url(path.join(ROOT, 'fonts/NightcoalCode-Regular.ttf'))});font-weight:100 900}
@font-face{font-family:NC;src:url(${url(path.join(ROOT, 'fonts/NightcoalCode-Italic.ttf'))});font-style:italic}
@font-face{font-family:NC;src:url(${url(path.join(ROOT, 'fonts/NightcoalCode-BoldItalic.ttf'))});font-style:italic;font-weight:700}
@font-face{font-family:UI;src:url(${url(path.join(carbonDir, 'icons-carbon.woff'))})}
*{box-sizing:border-box;margin:0}body{font-family:NC;font-feature-settings:'cv11','cv03','cv04','cv09','calt' off,'liga' off;background:#07090d;color:#eef3fa;overflow:hidden;-webkit-font-smoothing:antialiased}
.ui{font:normal 16px UI;display:inline-block;line-height:1}.flakes{position:absolute;inset:0;pointer-events:none}
.win{position:relative;overflow:hidden;border-radius:12px;box-shadow:0 0 0 1px #ffffff1c,0 40px 90px #000c;display:flex;flex-direction:column;font-size:14px}
.bar{height:40px;display:flex;align-items:center;padding:0 14px 0 16px;gap:9px;flex:none}.bar img{width:20px}.bar b{font-weight:600;font-size:13.5px}.bar span{position:absolute;left:50%;transform:translateX(-50%);opacity:.6;font-size:13px}.bar em{margin-left:auto;display:flex;gap:22px;opacity:.65}
.main{display:flex;flex:1;min-height:0}nav{width:50px;display:flex;flex-direction:column;align-items:center;gap:26px;padding-top:16px}nav .ui{font-size:21px}
aside{width:212px;flex:none}aside h6{font-weight:500;font-size:13px;padding:11px 14px 12px;opacity:.75}.row{height:27px;display:flex;align-items:center;gap:8px;white-space:nowrap;border-radius:5px}.row img,.tabs img{width:17px}
section{flex:1;min-width:0;padding-left:8px}.tabs{display:flex;height:38px}.tabs div{display:flex;align-items:center;gap:8px;padding:0 16px}.tabs .ui{font-size:15px;margin-left:4px;opacity:.7}
pre{font:400 16px/1.6 NC;letter-spacing:.15px;padding-top:12px;font-feature-settings:inherit}pre div{white-space:pre}pre u{display:inline-block;width:38px;margin-right:24px;text-align:right;text-decoration:none}`;
// cube lattice: the icon's own shape as a pattern
const lattice = (s, color) => { const a = s * Math.sqrt(3) / 2, w = 2 * a, h = 3 * s, p = (x, y) => `${x.toFixed(2)} ${y.toFixed(2)}`, cube = (x, y) => `M${p(x, y)}L${p(x, y + s)}M${p(x, y)}L${p(x - a, y - s / 2)}M${p(x, y)}L${p(x + a, y - s / 2)}M${p(x, y - s)}L${p(x - a, y - s / 2)}L${p(x - a, y + s / 2)}L${p(x, y + s)}L${p(x + a, y + s / 2)}L${p(x + a, y - s / 2)}Z`;
  return `url('data:image/svg+xml;base64,${Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" fill="none" stroke="${color}"><path d="${cube(a, s)}${cube(0, 2.5 * s)}${cube(w, 2.5 * s)}${cube(0, -.5 * s)}${cube(w, -.5 * s)}"/></svg>`).toString('base64')}')`; };
const sky = (at, size = 46) => `<div style="position:absolute;inset:0;background:radial-gradient(70% 90% at ${at},#12326b 0,#0a1830 42%,transparent 78%)"></div><div style="position:absolute;inset:0;background:${lattice(size, '#8cc8ff')};opacity:.13;-webkit-mask:radial-gradient(75% 95% at ${at},#000,transparent 82%)"></div>`;

// ---- images: [width, height, html(t), seconds if it moves]
const IMAGES = {
  async hero() {
    const win = await ide({ w: 940, h: 660 });
    return [1280, 600, t => `${sky('18% 40%')}<div style="position:absolute;z-index:4;left:72px;top:118px;width:470px"><img src="${LOGO}" style="width:124px;margin-left:-6px;filter:drop-shadow(0 18px 40px #2b7cf088)"><h1 style="font-size:66px;font-weight:700;letter-spacing:-2px;margin-top:22px;line-height:1.05">SMOKiE iDE</h1><p style="font-size:29px;line-height:1.35;margin-top:14px;font-style:italic;color:#a9d4ff">A quiet, frosty look<br>for Antigravity IDE</p></div>
    <div style="position:absolute;z-index:2;left:560px;top:74px">${win}</div>${flakes(34, 1280, 600, 4242, [1.2, 4.6], t, 'z-index:1')}${flakes(26, 1280, 600, 777, [1.3, 2.9], t, 'z-index:3;clip-path:inset(0 0 0 562px);-webkit-mask:linear-gradient(transparent 66%,#000)')}`, 10];
  },
  async editor() {
    const win = await ide({ w: 1184, h: 690, split: 384, frost: flakes(22, 1184, 690, 90210, [1.4, 2.7], .3, '-webkit-mask:linear-gradient(transparent 78%,#000 97%);opacity:.9') });
    return [1280, 720, () => `${sky('50% 0%')}<div style="position:absolute;left:48px;top:56px">${win}</div>`];
  },
  async themes() {
    const code = '// first snow\nasync melt(ice) {\n  const n = 42\n  return `drop`\n}';
    const cards = await Promise.all(NAMES.map(n => n).reduce((p, n) => [...p, n], [])).then(async ns => { const out = []; for (const n of ns) { const c = theme(n).colors, l = await paint('class A {\n' + code + '\n}', n); out.push(`<div style="background:${c['editor.background']};border-radius:16px;box-shadow:0 0 0 1px #ffffff17;padding:24px 0 0 26px;height:244px;overflow:hidden;position:relative"><div style="display:flex;align-items:center;gap:10px;font-size:22px;font-weight:600;color:${c['tab.activeForeground']}"><s style="width:12px;height:12px;border-radius:4px;background:${c['tab.activeBorderTop']}"></s>${n}</div><pre style="font-size:20px;line-height:1.62;padding-top:16px">${l.slice(1, 6).map(x => `<div>${x || ' '}</div>`).join('')}</pre></div>`); } return out; });
    return [1280, 560, () => `<div style="display:grid;grid-template-columns:repeat(5,1fr);gap:16px;padding:28px">${cards.join('')}</div>`];
  },
  async icons() {
    const ids = ['folder-src-open', 'react_ts', 'python', 'folder-components-open', 'rust', 'docker', 'folder-test', 'go', 'vue', 'folder-github', 'svelte', 'java', 'folder-css', 'kotlin', 'git', 'folder-database', 'nodejs', 'swift', 'folder-hook', 'cpp', 'html', 'folder-images', 'css', 'json', 'folder-docs', 'markdown', 'yaml', 'folder-config', 'typescript', 'javascript', 'folder-api', 'php', 'ruby', 'folder-docker', 'csharp', 'lua', 'folder-server', 'graphql', 'prisma', 'folder-scripts', 'tailwindcss', 'vite', 'folder-app', 'database', 'lock', 'folder-utils', 'elixir', 'haskell', 'folder-public', 'zig', 'terraform', 'folder-lib', 'dart', 'sass', 'folder-node', 'figma', 'settings', 'folder-plugin', 'eslint', 'powershell'];
    const have = ids.filter(i => icons.iconDefinitions[i]); if (have.length < 56) throw Error('missing icons: ' + ids.filter(i => !have.includes(i)));
    return [1280, 420, () => `${sky('50% 120%', 40)}<div style="position:absolute;left:-30px;right:-30px;top:-26px;display:grid;grid-template-columns:repeat(14,1fr);gap:34px 30px;-webkit-mask:radial-gradient(70% 90% at 50% 50%,#000 45%,#0003)">${[...have, ...have].slice(0, 70).map(i => svgIcon(i).replace('<img', '<img style="width:100%"')).join('')}</div>`];
  },
  async font() {
    const lines = await paint('const frost = await melt(ice)\nif (cold) return snow', 'Coal');
    return [1280, 440, () => `${sky('88% 10%')}<div style="position:absolute;left:72px;top:58px"><div style="font-size:92px;font-weight:650;letter-spacing:-3px;line-height:1.08">Clean upright,</div><div style="font-size:100px;font-style:italic;line-height:1.08;color:#a9d4ff">fancy italics</div></div><pre style="position:absolute;left:74px;top:304px;font-size:32px;line-height:1.5;padding:0">${lines.map(l => `<div>${l}</div>`).join('')}</pre><div style="position:absolute;right:40px;top:18px;font-size:330px;line-height:1.2;letter-spacing:-14px;opacity:.95">a<em style="color:#6fb3ff">a</em></div>`];
  },
};

// ---- one headless Edge draws everything
(async () => {
  const edge = spawn('C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', ['--headless', '--disable-gpu', '--hide-scrollbars', '--allow-file-access-from-files', '--remote-debugging-port=0', '--user-data-dir=' + path.join(tmp, 'p'), 'about:blank'], { stdio: 'ignore' });
  const portFile = path.join(tmp, 'p/DevToolsActivePort'), nap = ms => new Promise(r => setTimeout(r, ms));
  for (let i = 0; !fs.existsSync(portFile); i++) { if (i > 100) throw Error('Edge did not start'); await nap(100); } await nap(200);
  const page = (await (await fetch(`http://127.0.0.1:${fs.readFileSync(portFile, 'utf8').split('\n')[0]}/json`)).json()).find(p => p.type === 'page'), ws = new WebSocket(page.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r);
  let id = 0; const wait = new Map(); ws.onmessage = e => { const m = JSON.parse(e.data); if (wait.has(m.id)) { wait.get(m.id)(m); wait.delete(m.id); } };
  const cdp = (method, params = {}) => new Promise((ok, no) => { wait.set(++id, m => m.error ? no(Error(method + ': ' + m.error.message)) : ok(m.result)); ws.send(JSON.stringify({ id, method, params })); });
  try {
    for (const name of process.argv[2] ? [process.argv[2]] : Object.keys(IMAGES)) {
      const [w, h, html, seconds] = await IMAGES[name](), FPS = 15, n = seconds ? seconds * FPS : 1, scale = seconds ? 1.25 : 1.5, frames = path.join(tmp, name); fs.mkdirSync(frames);
      await cdp('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: scale, mobile: false });
      const file = path.join(tmp, name + '.html'); fs.writeFileSync(file, `<!doctype html><meta charset=utf-8><style>${CSS}</style><body>${html(0)}`);
      await cdp('Page.navigate', { url: url(file) }); await nap(400);
      const bad = (await cdp('Runtime.evaluate', { awaitPromise: true, returnByValue: true, expression: `document.fonts.ready.then(() => Promise.all([...document.images].map(i => i.decode().then(() => 0, () => i.src)))).then(r => [...r.filter(Boolean), ...[...document.fonts].filter(f => f.status === 'error').map(f => f.family), ...(!document.body.innerText.trim() || [...document.fonts].some(f => f.family === 'NC' && f.status === 'loaded') ? [] : ['the code font'])])` })).result.value;
      if (bad.length) throw Error(name + ' could not load: ' + bad);
      for (let f = 0; f < n; f++) {
        if (f) { const svgs = html(f / n).match(/<svg class="flakes"[\s\S]*?<\/svg>/g); await cdp('Runtime.evaluate', { expression: `${JSON.stringify(svgs)}.forEach((s, i) => document.querySelectorAll('body>.flakes')[i].outerHTML = s)` }); }
        fs.writeFileSync(path.join(frames, `${String(f).padStart(4, '0')}.png`), Buffer.from((await cdp('Page.captureScreenshot', { format: 'png' })).data, 'base64'));
      }
      const out = path.join(__dirname, name + (seconds ? '.webp' : '.png'));
      if (seconds) execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', FPS, '-i', path.join(frames, '%04d.png'), '-c:v', 'libwebp_anim', '-quality', '82', '-compression_level', '5', '-loop', '0', out]); else fs.copyFileSync(path.join(frames, '0000.png'), out);
      console.log(path.basename(out), (fs.statSync(out).size / 1024).toFixed(0) + ' KB');
    }
  } finally { await cdp('Browser.close').catch(() => {}); await nap(500); fs.rmSync(tmp, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 }); }
  process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
