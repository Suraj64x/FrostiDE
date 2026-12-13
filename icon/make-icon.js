// Taskbar icon: ice-blue snowflake on black. node make-icon.js writes smokie-ide.ico/.svg/.png (needs Microsoft Edge to rasterise)
const W = '#f6fffb', line = (d, w, c = W) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const bg = (a, b) => `<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient><clipPath id="r"><rect width="128" height="128" rx="30"/></clipPath></defs><rect width="128" height="128" rx="30" fill="url(#g)"/>`;
const flake = (x, y, r, w, tips = true, c = W) => [0, 60, 120, 180, 240, 300].map(a => `<g transform="translate(${x} ${y}) rotate(${a})">${line(`M0 0V${-r}`, w, c)}${tips ? line(`M${-r * .3} ${-r * .92} 0 ${-r * .6} ${r * .3} ${-r * .92}`, w * .85, c) : ''}</g>`).join('');
const ice = `<g clip-path="url(#r)"><path d="M0 0H128V20L118 38 108 22 97 46 86 24 75 34 64 18 52 40 41 22 30 32 20 16 9 28 0 18Z" fill="#fff" opacity=".2"/></g>`;
const svg = b => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128">${b}</svg>`;
const ICE = '#8fd0ff', base = bg('#15191e', '#050607') + '<rect x="1.5" y="1.5" width="125" height="125" rx="28.5" fill="none" stroke="#2f3942" stroke-width="3"/>';
const V = {
  big: svg(base + flake(64, 64, 47, 7.5, true, ICE)),
  small: svg(base + [0, 60, 120, 180, 240, 300].map(a => `<g transform="translate(64 64) rotate(${a})">${line('M0 0V-48', 11, ICE)}${line('M-15 -43 0 -28 15 -43', 9, ICE)}</g>`).join('')),   // 32px and under: thicker arms
};
module.exports = V;
if (require.main === module) {
  const fs = require('fs'), path = require('path'), os = require('os'), { execFileSync } = require('child_process');
  const sizes = [16, 20, 24, 32, 40, 48, 64, 128, 256], tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ico-')), pngs = sizes.map(z => path.join(tmp, z + '.png'));
  const edge = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe'].find(f => fs.existsSync(f));
  let x = 0; const spots = sizes.map(z => { const at = x; x += z + 8; return at; });
  fs.writeFileSync(path.join(tmp, 'sheet.html'), '<!doctype html><body style="margin:0">' + sizes.map((z, k) => `<img style="position:absolute;top:0;left:${spots[k]}px" width="${z}" height="${z}" src="data:image/svg+xml;base64,${Buffer.from(z <= 32 ? V.small : V.big).toString('base64')}">`).join(''));
  execFileSync(edge, ['--headless', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1', '--default-background-color=00000000', '--user-data-dir=' + path.join(tmp, 'p'), `--window-size=${x},256`, '--screenshot=' + path.join(tmp, 'sheet.png'), 'file:///' + path.join(tmp, 'sheet.html').replace(/\\/g, '/')], { stdio: 'ignore' });
  const ps = 'Add-Type -AssemblyName System.Drawing;$b=New-Object Drawing.Bitmap "' + path.join(tmp, 'sheet.png') + '";' + sizes.map((z, k) => `$c=$b.Clone((New-Object Drawing.Rectangle ${spots[k]},0,${z},${z}),$b.PixelFormat);$c.Save("${pngs[k]}");$c.Dispose();`).join('') + '$b.Dispose()';
  execFileSync('powershell', ['-NoProfile', '-Command', ps]);
  const data = pngs.map(f => fs.readFileSync(f)), head = Buffer.alloc(6 + 16 * sizes.length); head.writeUInt16LE(1, 2); head.writeUInt16LE(sizes.length, 4);
  let off = head.length; sizes.forEach((z, k) => { const r = 6 + k * 16; head[r] = head[r + 1] = z & 255; head.writeUInt16LE(1, r + 4); head.writeUInt16LE(32, r + 6); head.writeUInt32LE(data[k].length, r + 8); head.writeUInt32LE(off, r + 12); off += data[k].length; });
  fs.writeFileSync(path.join(__dirname, 'smokie-ide.ico'), Buffer.concat([head, ...data])); fs.writeFileSync(path.join(__dirname, 'smokie-ide.svg'), V.big); fs.copyFileSync(pngs.at(-1), path.join(__dirname, 'smokie-ide.png'));
  fs.rmSync(tmp, { recursive: true, force: true }); console.log('ico', off, 'bytes,', sizes.length, 'sizes');
}
