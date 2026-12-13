// Taskbar icon: an ice cube with a code prompt on it. node make-icon.js writes smokie-ide.ico/.svg/.png (needs Microsoft Edge to rasterise)
const line = (d, w, c) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const grad = (id, a, b, [x1, y1, x2, y2]) => `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
const face = (d, id) => `<path d="${d}" fill="url(#${id})" stroke="url(#${id})" stroke-width="8" stroke-linejoin="round"/>`;
const cube = marks => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="4 4 120 120"><defs>${grad('top', '#e6fbff', '#9fe0ff', [30, 12, 98, 60])}${grad('left', '#59b6ff', '#2b7cf0', [16, 38, 64, 116])}${grad('right', '#2a62dc', '#1a3fae', [64, 64, 112, 100])}</defs>`
  + face('M64 14 108 38 64 62 20 38Z', 'top') + face('M18 46 60 69V115L18 91Z', 'left') + face('M110 46 68 69V115L110 91Z', 'right') + marks + '</svg>';
const V = {
  big: cube(line('M29 65 45 86 29 92', 8, '#fff') + line('M82 95 98 86.5', 8, '#bfe6ff')),
  small: cube(line('M28 63 47 86 28 93', 11, '#fff') + line('M82 94 98 85', 11, '#d6f0ff')),   // 32px and under: bolder marks
};
module.exports = V;
if (require.main === module) {
  const fs = require('fs'), path = require('path'), os = require('os'), { execFileSync } = require('child_process');
  const sizes = [16, 20, 24, 32, 40, 48, 64, 128, 256], tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ico-')), pngs = sizes.map(z => path.join(tmp, z + '.png'));
  const edge = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe'].find(f => fs.existsSync(f));
  let x = 0; const spots = sizes.map(z => { const at = x; x += z + 8; return at; });
  fs.writeFileSync(path.join(tmp, 'sheet.html'), '<!doctype html><body style="margin:0">' + sizes.map((z, k) => `<img style="position:absolute;top:0;left:${spots[k]}px" width="${z}" height="${z}" src="data:image/svg+xml;base64,${Buffer.from(z <= 32 ? V.small : V.big).toString('base64')}">`).join(''));
  execFileSync(edge, ['--headless', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1', '--default-background-color=00000000', '--user-data-dir=' + path.join(tmp, 'p'), `--window-size=${x},256`, '--screenshot=' + path.join(tmp, 'sheet.png'), 'file:///' + path.join(tmp, 'sheet.html').replace(/\\/g, '/')], { stdio: 'ignore' });
  const ps = 'Add-Type -AssemblyName System.Drawing;$b=New-Object Drawing.Bitmap "' + path.join(tmp, 'sheet.png') + '";' + sizes.map((z, k) => `$c=$b.Clone((New-Object Drawing.Rectangle ${spots[k]},0,${z},${z}),$b.PixelFormat);$c.Save("${pngs[k]}");$l=$c.LockBits((New-Object Drawing.Rectangle 0,0,${z},${z}),'ReadOnly','Format32bppArgb');$a=New-Object byte[] ${z * z * 4};[Runtime.InteropServices.Marshal]::Copy($l.Scan0,$a,0,$a.Length);[IO.File]::WriteAllBytes("${pngs[k]}.raw",$a);$c.UnlockBits($l);$c.Dispose();`).join('') + '$b.Dispose()';
  execFileSync('powershell', ['-NoProfile', '-Command', ps]);
  const bmp = (raw, z) => {   // classic icon frame: header, pixels bottom-up, empty mask. Parts of Windows can't read small PNG frames
    const h = Buffer.alloc(40), mask = Buffer.alloc(Math.ceil(z / 32) * 4 * z); h.writeUInt32LE(40, 0); h.writeInt32LE(z, 4); h.writeInt32LE(z * 2, 8); h.writeUInt16LE(1, 12); h.writeUInt16LE(32, 14);
    return Buffer.concat([h, ...Array.from({ length: z }, (_, y) => raw.subarray((z - 1 - y) * z * 4, (z - y) * z * 4)), mask]);
  };
  const data = pngs.map((f, k) => sizes[k] === 256 ? fs.readFileSync(f) : bmp(fs.readFileSync(f + '.raw'), sizes[k])), head = Buffer.alloc(6 + 16 * sizes.length); head.writeUInt16LE(1, 2); head.writeUInt16LE(sizes.length, 4);
  let off = head.length; sizes.forEach((z, k) => { const r = 6 + k * 16; head[r] = head[r + 1] = z & 255; head.writeUInt16LE(1, r + 4); head.writeUInt16LE(32, r + 6); head.writeUInt32LE(data[k].length, r + 8); head.writeUInt32LE(off, r + 12); off += data[k].length; });
  fs.writeFileSync(path.join(__dirname, 'smokie-ide.ico'), Buffer.concat([head, ...data])); fs.writeFileSync(path.join(__dirname, 'smokie-ide.svg'), V.big); fs.copyFileSync(pngs.at(-1), path.join(__dirname, 'smokie-ide.png'));
  fs.rmSync(tmp, { recursive: true, force: true }); console.log('ico', off, 'bytes,', sizes.length, 'sizes');
}
