// Combines two OFL fonts into one family the editor can use: Inter upright + Fantasque Sans Mono for italics.
// Usage: node build-font.js <Inter variable ttf> <folder with FantasqueSansMono-*.ttf> <output folder>
const fs = require('fs'), path = require('path');
const [interFile, fantasqueDir, out] = process.argv.slice(2), FAMILY = 'Nightcoal Code';

const read = f => {
  const b = fs.readFileSync(f), t = new Map();
  for (let i = 0, n = b.readUInt16BE(4); i < n; i++) { const r = 12 + i * 16, o = b.readUInt32BE(r + 8); t.set(b.toString('latin1', r, r + 4), Buffer.from(b.subarray(o, o + b.readUInt32BE(r + 12)))); }
  return { version: b.readUInt32BE(0), t };
};
const names = buf => {
  const base = buf.readUInt16BE(4), list = [];
  for (let i = 0, n = buf.readUInt16BE(2); i < n; i++) {
    const [p, e, l, id, len, off] = [0, 2, 4, 6, 8, 10].map(k => buf.readUInt16BE(6 + i * 12 + k));
    const raw = Buffer.from(buf.subarray(base + off, base + off + len));
    list.push({ p, e, l, id, raw });
  }
  return list;
};
const text = r => r.p === 1 ? r.raw.toString('latin1') : Buffer.from(r.raw).swap16().toString('utf16le');
const encode = (p, s) => p === 1 ? Buffer.from(s, 'latin1') : Buffer.from(s, 'utf16le').swap16();
function rename(t, style) {
  const ps = FAMILY.replace(/ /g, '') + '-' + style.replace(/ /g, ''), set = { 1: FAMILY, 2: style, 3: ps + ';local', 4: style === 'Regular' ? FAMILY : `${FAMILY} ${style}`, 6: ps, 25: 'NightcoalCode' };
  const drop = new Set([7, 16, 17, 18, 21, 22]);   // old trademark and typographic family names
  const list = names(t.get('name')).filter(r => !drop.has(r.id)).map(r => set[r.id] ? { ...r, raw: encode(r.p, set[r.id]) } : r);
  const head = Buffer.alloc(6 + list.length * 12); head.writeUInt16BE(list.length, 2); head.writeUInt16BE(head.length, 4);
  let off = 0; list.forEach((r, i) => { [r.p, r.e, r.l, r.id, r.raw.length, off].forEach((v, k) => head.writeUInt16BE(v, 6 + i * 12 + k * 2)); off += r.raw.length; });
  t.set('name', Buffer.concat([head, ...list.map(r => r.raw)]));
}
const sum = b => { let s = 0; const p = Buffer.concat([b, Buffer.alloc((4 - b.length % 4) % 4)]); for (let i = 0; i < p.length; i += 4) s = (s + p.readUInt32BE(i)) >>> 0; return s; };
function write(f, { version, t }) {
  t.delete('DSIG'); t.get('head').writeUInt32BE(0, 8);
  const tags = [...t.keys()].sort(), n = tags.length, pow = 2 ** Math.floor(Math.log2(n)), dir = Buffer.alloc(12 + n * 16);
  dir.writeUInt32BE(version, 0); [n, pow * 16, Math.log2(pow), n * 16 - pow * 16].forEach((v, i) => dir.writeUInt16BE(v, 4 + i * 2));
  let off = dir.length; const parts = [dir];
  tags.forEach((g, i) => { const b = t.get(g), r = 12 + i * 16; dir.write(g, r, 'latin1'); dir.writeUInt32BE(sum(b), r + 4); dir.writeUInt32BE(off, r + 8); dir.writeUInt32BE(b.length, r + 12);
    const pad = Buffer.alloc((4 - b.length % 4) % 4); parts.push(b, pad); off += b.length + pad.length; });
  const all = Buffer.concat(parts), h = dir.readUInt32BE(12 + tags.indexOf('head') * 16 + 8);
  all.writeUInt32BE((0xB1B0AFBA - sum(all)) >>> 0, h + 8); fs.writeFileSync(f, all);
  if (sum(fs.readFileSync(f)) !== 0xB1B0AFBA) throw Error('checksum failed: ' + f);
}
const upm = t => t.get('head').readUInt16BE(18), xh = t => t.get('OS/2').readInt16BE(86) / upm(t);

function glyph(t, cp) {   // cmap format 4 lookup
  const c = t.get('cmap');
  for (let i = 0, n = c.readUInt16BE(2); i < n; i++) {
    const o = c.readUInt32BE(4 + i * 8 + 4); if (c.readUInt16BE(o) !== 4) continue;
    const x2 = c.readUInt16BE(o + 6), end = o + 14, start = end + x2 + 2, delta = start + x2, range = delta + x2;
    for (let k = 0; k < x2; k += 2) if (cp <= c.readUInt16BE(end + k)) {
      const st = c.readUInt16BE(start + k), ro = c.readUInt16BE(range + k); if (cp < st) break;
      const g = ro ? c.readUInt16BE(range + k + ro + (cp - st) * 2) : cp; return g ? (g + c.readInt16BE(delta + k)) & 0xffff : 0;
    }
  }
  throw Error('no glyph for U+' + cp.toString(16));
}
// Inter's word space is narrow, which squeezes indentation. SPACE is the knob: width in em.
const SPACE = 0.37;
function widenSpaces(t) {
  for (const cp of [0x20, 0xA0]) { const g = glyph(t, cp), h = t.get('hmtx'); if (!g || g >= t.get('hhea').readUInt16BE(34)) throw Error('space metrics');
    console.log('space U+' + cp.toString(16), (h.readUInt16BE(g * 4) / upm(t)).toFixed(3), '->', SPACE); h.writeUInt16BE(Math.round(SPACE * upm(t)), g * 4); }
}

fs.mkdirSync(out, { recursive: true });
const inter = read(interFile), target = xh(inter.t);
for (const [src, style] of [['Italic', 'Italic'], ['BoldItalic', 'Bold Italic']]) {
  const f = read(path.join(fantasqueDir, `FantasqueSansMono-${src}.ttf`)), lic = names(f.t.get('name')).filter(r => r.p === 3 && [0, 13].includes(r.id)).map(text).join(' | ');
  if (/reserved font name/i.test(lic) && lic.includes(`"${FAMILY}"`)) throw Error('reserved name');
  const scale = target / xh(f.t) * .96;   // match Inter's letter height, a hair smaller so italics stay quiet
  f.t.get('head').writeUInt16BE(Math.round(upm(f.t) / scale), 18);
  rename(f.t, style); write(path.join(out, `NightcoalCode-${src}.ttf`), f); console.log(style, 'scaled', scale.toFixed(2), '|', lic.slice(0, 150));
}
widenSpaces(inter.t); rename(inter.t, 'Regular'); write(path.join(out, 'NightcoalCode-Regular.ttf'), inter); console.log('Regular from Inter, x-height', target.toFixed(3));
