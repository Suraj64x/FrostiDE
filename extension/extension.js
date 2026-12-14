// Themes work on their own. "Apply full look" adds settings, font, frost, logo and taskbar icon, and puts them back after an IDE update.
const vscode = require('vscode'), fs = require('fs'), path = require('path'), { execFile } = require('child_process');
const { patch, undo, isCurrent, HOME, FLAG } = require('./patch-ide');
const LOOK = require('./look.json'), BEFORE = path.join(HOME, 'settings-before.json'), OLD_HOME = path.join(HOME, '../smokie'),   // the folder's name up to 2.1.0
  DONE = 'Close and reopen the IDE to see it.';
const supported = () => process.platform === 'win32' && /antigravity/i.test(vscode.env.appName);
const ps = (file, ...args) => new Promise((ok, fail) => execFile('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', path.join(__dirname, file), ...args], { windowsHide: true }, (e, out, err) => e ? fail(Error(err || e.message)) : ok(out)));
const setAll = async values => {   // one unknown setting must not stop the rest
  const failed = [];
  for (const [k, v] of Object.entries(values)) await vscode.workspace.getConfiguration().update(k, v ?? undefined, vscode.ConfigurationTarget.Global).then(() => {}, () => failed.push(k));
  return failed;
};
const guard = f => async () => {
  if (!supported()) return vscode.window.showWarningMessage('The full look is made for Antigravity IDE on Windows. The themes and icons work everywhere.');
  try { await f(); } catch (e) { vscode.window.showErrorMessage('FrostiDE: ' + e.message); }
};

async function apply() {
  const yes = await vscode.window.showWarningMessage('Apply the full FrostiDE look?', { modal: true, detail: 'This changes your look settings, installs a font for your Windows user, sets the shortcut icon and edits the style file and logo inside Antigravity IDE. The IDE may then warn that its installation looks corrupt. "FrostiDE: Undo full look" puts it all back, except the font.' }, 'Apply');
  if (yes !== 'Apply') return;
  fs.mkdirSync(HOME, { recursive: true });
  if (!fs.existsSync(BEFORE)) fs.writeFileSync(BEFORE, JSON.stringify(Object.fromEntries(Object.keys(LOOK).map(k => [k, vscode.workspace.getConfiguration().inspect(k)?.globalValue ?? null])), null, 2));
  patch(vscode.env.appRoot);
  await ps('install-font.ps1'); await ps('set-icon.ps1');
  await vscode.commands.executeCommand('workbench.extensions.installExtension', 'antfu.icons-carbon').then(() => {}, () => {});   // sidebar icons; the look works without them
  const failed = await setAll(LOOK);
  vscode.window.showInformationMessage(`FrostiDE look applied. ${DONE}${failed.length ? ' Skipped: ' + failed.join(', ') : ''}`);
}
async function remove() {
  undo(vscode.env.appRoot); await ps('set-icon.ps1', '-Undo');
  if (fs.existsSync(BEFORE)) { await setAll(JSON.parse(fs.readFileSync(BEFORE, 'utf8'))); fs.rmSync(BEFORE); }
  vscode.window.showInformationMessage(`FrostiDE look removed. ${DONE}`);
}
async function repair() {   // an IDE update brings back the original files; an update of this extension can change the look
  if (!supported()) return;
  if (!fs.existsSync(HOME) && fs.existsSync(OLD_HOME)) fs.renameSync(OLD_HOME, HOME);
  if (!fs.existsSync(FLAG) || isCurrent(vscode.env.appRoot)) return;
  patch(vscode.env.appRoot); await ps('set-icon.ps1');
  vscode.window.showInformationMessage(`FrostiDE was put back after an update. ${DONE}`);
}
exports.activate = ctx => {
  ctx.subscriptions.push(vscode.commands.registerCommand('frostide.apply', guard(apply)), vscode.commands.registerCommand('frostide.undo', guard(remove)));
  return repair().catch(e => { vscode.window.showWarningMessage('FrostiDE could not put the look back: ' + e.message); });
};
