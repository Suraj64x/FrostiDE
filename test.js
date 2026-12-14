// Runs the real extension against a fake IDE folder: apply, IDE update, undo. Touches nothing outside a temp folder.
const fs = require('fs'), os = require('os'), path = require('path'), crypto = require('crypto'), assert = require('assert'), cp = require('child_process'), Module = require('module');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'frostide-')), app = path.join(tmp, 'app'); process.env.FROSTIDE_HOME = path.join(tmp, 'home');
const css = path.join(app, 'out/vs/workbench/workbench.desktop.main.css'), logo = path.join(app, 'out/media/code-icon.svg'), read = f => fs.readFileSync(f, 'utf8');
const installIde = v => {   // what an update does: fresh files, new checksums
  fs.rmSync(app, { recursive: true, force: true }); fs.mkdirSync(path.dirname(css), { recursive: true }); fs.mkdirSync(path.dirname(logo), { recursive: true });
  fs.writeFileSync(css, `.v${v}{color:red}`); fs.writeFileSync(logo, `<svg id="ide-${v}"/>`);
  fs.writeFileSync(path.join(app, 'product.json'), JSON.stringify({ checksums: { 'vs/workbench/workbench.desktop.main.css': crypto.createHash('sha256').update(read(css)).digest('base64').replace(/=+$/, '') } }));
};
let answer = 'Apply'; const settings = { 'editor.fontSize': 12 }, said = [], commands = {}, scripts = [], say = async (...a) => { said.push(a[0]); return a.at(-1) === 'Apply' ? answer : undefined; };
const vscode = { env: { appName: 'Antigravity IDE', appRoot: app }, ConfigurationTarget: { Global: 1 },
  window: { showWarningMessage: say, showErrorMessage: say, showInformationMessage: say },
  commands: { registerCommand: (id, f) => (commands[id] = f), executeCommand: async () => {} },
  workspace: { getConfiguration: () => ({ inspect: k => ({ globalValue: settings[k] }), update: async (k, v) => { if (v === undefined) delete settings[k]; else settings[k] = v; } }) } };
const load = Module._load; Module._load = (id, ...r) => id === 'vscode' ? vscode : load(id, ...r);
cp.execFile = (exe, args, o, done) => { scripts.push(path.basename(args[4]) + (args[5] || '')); done(null, ''); };
const ext = require(process.argv[2] ? path.resolve(process.argv[2], 'extension.js') : './extension/extension.js'), start = () => ext.activate({ subscriptions: [] });
(async () => {
  installIde(1); await start(); assert(!read(css).includes('nightcoal-patch') && !said.length, 'a plain install must change nothing');
  answer = undefined; await commands['frostide.apply'](); assert(!read(css).includes('nightcoal-patch') && settings['editor.fontSize'] === 12, 'saying no must change nothing');
  answer = 'Apply'; await commands['frostide.apply'](); assert(read(css).startsWith('.v1') && read(css).includes('FrostiDE') && settings['editor.fontSize'] === 16); assert(!read(logo).includes('ide-1'));
  const once = read(css); await commands['frostide.apply'](); assert.equal(read(css), once, 'applying twice must not stack');
  said.length = 0; await start(); assert(!said.length, 'quiet when nothing was updated');
  installIde(2); scripts.length = 0; await start(); assert(read(css).startsWith('.v2') && read(css).includes('nightcoal-patch') && !read(logo).includes('ide-2'), 'look must return after an update'); assert(said[0].includes('after an update') && scripts.includes('set-icon.ps1'));
  await commands['frostide.undo'](); assert.equal(read(css), '.v2{color:red}'); assert(read(logo).includes('ide-2')); assert.deepEqual(settings, { 'editor.fontSize': 12 }); assert(scripts.includes('set-icon.ps1-Undo'));
  await commands['frostide.apply'](); fs.writeFileSync(css, read(css).replaceAll('FrostiDE', 'Old name')); fs.renameSync(process.env.FROSTIDE_HOME, path.join(tmp, 'smokie')); said.length = 0; await start(); assert(read(css) === once.replace('.v1', '.v2') && said.length === 1 && !fs.existsSync(path.join(tmp, 'smokie')), 'an older version of the look must be replaced'); await commands['frostide.undo'](); assert.equal(read(css), '.v2{color:red}'); assert(read(logo).includes('ide-2'));
  installIde(3); await start(); assert(!read(css).includes('nightcoal-patch'), 'no repair after undo');
  await commands['frostide.apply'](); installIde(4); fs.appendFileSync(css, '/* other tool */'); said.length = 0; await start(); assert(!read(css).includes('nightcoal-patch') && said[0].includes('already changed'), 'must not touch a file someone else changed');
  fs.rmSync(tmp, { recursive: true, force: true }); console.log('ok: apply, repeat, update, old version, undo and foreign-change checks passed');
})().catch(e => { console.error(e); process.exit(1); });
