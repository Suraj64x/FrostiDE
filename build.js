// Original theme pack. One row per theme; everything else is derived. Run: node build.js
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');

//            background  text       accent
const THEMES = {
  Coal:       ['#0c0c0d', '#c3c5ca', '#f2b05e'],
  Graphite:   ['#1f2123', '#c8ccd0', '#f2c14e'],
  Gunmetal:   ['#1b1e24', '#c3c9d4', '#6cb6ff'],
  Abyss:      ['#0d1220', '#b9c4dc', '#7c9cff'],
  Lagoon:     ['#16262b', '#c2d3d6', '#4fd1c0'],
  Pine:       ['#121c18', '#bfcfc5', '#6fcf97'],
  Dusk:       ['#23223a', '#c6c8e6', '#c49bff'],
  Alpine:     ['#18222c', '#c4d0da', '#8fd3f4'],
  Dune:       ['#24201a', '#d8cfbf', '#e9b872'],
  Terracotta: ['#241b19', '#dccbc4', '#ee8a6b'],
};
const S = { white: '#f1f4f9', red: '#ec8d96', orange: '#f0ac6c', yellow: '#ebcf94', green: '#a9d69a',
            cyan: '#82d2e6', blue: '#86aff8', purple: '#b7a0f2', pink: '#dba3d6' };

const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => '#' + rgb(a).map((v, i) => Math.round(v + (rgb(b)[i] - v) * t).toString(16).padStart(2, '0')).join('');
const lum = h => rgb(h).map(v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4)
  .reduce((s, v, i) => s + v * [.2126, .7152, .0722][i], 0);
const contrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
const each = (keys, v) => Object.fromEntries(keys.split(' ').map(k => [k, v]));

function theme(name, [bg, fg, accent]) {
  const low = mix(bg, fg, .035), up = mix(bg, fg, .07), up2 = mix(bg, fg, .13);
  const dim = mix(bg, fg, .58), comment = mix(bg, fg, .5), bright = mix(fg, S.white, .8), text = mix(fg, S.white, .4), none = '#00000000';
  for (const [k, c, min] of [['text', fg, 7], ['muted', dim, 3.5], ['comment', comment, 3], ['accent', accent, 4.5],
    ...Object.entries(S).map(([k, c]) => [k, c, 4.5])])
    if (contrast(c, bg) < min) throw Error(`${name}: ${k} contrast ${contrast(c, bg).toFixed(2)} < ${min}`);

  const rule = (scope, foreground, fontStyle) => ({ scope: scope.split(', '), settings: { foreground, ...(fontStyle !== undefined && { fontStyle }) } });
  return {
    $schema: 'vscode://schemas/color-theme', name: `Nightcoal ${name}`, type: 'dark', semanticHighlighting: true,
    colors: {
      // flat surfaces, no borders
      ...each('editor.background editorGutter.background sideBar.background activityBar.background titleBar.activeBackground titleBar.inactiveBackground statusBar.background statusBar.noFolderBackground statusBar.debuggingBackground tab.activeBackground tab.inactiveBackground tab.unfocusedActiveBackground editorGroupHeader.tabsBackground editorGroupHeader.noTabsBackground panel.background terminal.background breadcrumb.background sideBarSectionHeader.background sideBarTitle.background editorPane.background editorStickyScroll.background minimap.background', bg),
      ...each('panel.border sideBar.border activityBar.border titleBar.border statusBar.border statusBar.debuggingBorder tab.border editorGroupHeader.tabsBorder editorGroupHeader.border sideBarSectionHeader.border contrastBorder focusBorder editorOverviewRuler.border activityBar.activeBackground editor.lineHighlightBorder', none),
      ...each('editorGroup.border menu.border widget.border editorWidget.border editorHoverWidget.border editorSuggestWidget.border notifications.border dropdown.border input.border quickInput.border commandCenter.border tree.indentGuidesStroke editorIndentGuide.background1 editorRuler.foreground', up2),
      ...each('editorWidget.background editorHoverWidget.background editorSuggestWidget.background quickInput.background menu.background notifications.background notificationCenterHeader.background dropdown.background dropdown.listBackground peekViewEditor.background peekViewResult.background debugToolBar.background', low),
      ...each('input.background commandCenter.background textBlockQuote.background textCodeBlock.background editor.lineHighlightBackground list.hoverBackground tab.hoverBackground keybindingLabel.background toolbar.hoverBackground statusBarItem.hoverBackground peekViewTitle.background editorStickyScrollHover.background chat.requestBackground', up),
      ...each('list.activeSelectionBackground list.inactiveSelectionBackground list.focusBackground menu.selectionBackground editorSuggestWidget.selectedBackground quickInputList.focusBackground button.secondaryBackground checkbox.background commandCenter.activeBackground', up2),
      // text
      ...each('foreground sideBar.foreground input.foreground dropdown.foreground menu.foreground quickInput.foreground editorWidget.foreground terminal.foreground notifications.foreground button.secondaryForeground checkbox.foreground icon.foreground breadcrumb.focusForeground', fg),
      ...each('tab.activeForeground list.activeSelectionForeground list.focusForeground list.inactiveSelectionForeground menu.selectionForeground editorSuggestWidget.selectedForeground quickInputList.focusForeground sideBarSectionHeader.foreground commandCenter.activeForeground statusBarItem.hoverForeground', bright),
      ...each('descriptionForeground tab.inactiveForeground titleBar.activeForeground titleBar.inactiveForeground statusBar.foreground statusBar.debuggingForeground statusBar.noFolderForeground activityBar.inactiveForeground breadcrumb.foreground input.placeholderForeground panelTitle.inactiveForeground sideBarTitle.foreground editorCodeLens.foreground commandCenter.foreground keybindingLabel.foreground editorInlayHint.foreground', dim),
      ...each('editorLineNumber.foreground disabledForeground editorGhostText.foreground gitDecoration.ignoredResourceForeground editorUnnecessaryCode.border', comment),
      // accent
      ...each('activityBar.foreground panelTitle.activeForeground editorLineNumber.activeForeground', S.white), 'editor.foreground': text,
      ...each('tab.activeBorder panelTitle.activeBorder activityBarBadge.background badge.background editorCursor.foreground terminalCursor.foreground button.background progressBar.background textLink.foreground textLink.activeForeground list.highlightForeground editorSuggestWidget.highlightForeground pickerGroup.foreground breadcrumb.activeSelectionForeground notificationLink.foreground inputOption.activeForeground editorBracketMatch.border statusBarItem.remoteForeground sash.hoverBorder peekView.border', accent),
      ...each('activityBarBadge.foreground badge.foreground button.foreground', mix(bg, '#000000', .4)),
      'activityBar.activeBorder': accent, 'button.hoverBackground': mix(accent, '#ffffff', .15), 'statusBarItem.remoteBackground': bg,
      'inputOption.activeBackground': accent + '30', 'inputOption.activeBorder': accent + '60', 'editorBracketMatch.background': accent + '20',
      'editorIndentGuide.activeBackground1': dim, 'widget.shadow': '#00000050', 'scrollbar.shadow': none,
      ...each('scrollbarSlider.background minimapSlider.background', fg + '18'),
      ...each('scrollbarSlider.hoverBackground minimapSlider.hoverBackground', fg + '28'),
      ...each('scrollbarSlider.activeBackground minimapSlider.activeBackground', accent + '50'),
      // keep status bar alerts quiet: colored text, no filled block
      ...each('statusBarItem.warningBackground statusBarItem.errorBackground statusBarItem.prominentBackground statusBarItem.offlineBackground', bg),
      'statusBarItem.warningForeground': S.yellow, 'statusBarItem.errorForeground': S.red,
      'sideBar.foreground': mix(bg, fg, .72), 'tab.activeBorder': none, 'tab.activeBorderTop': accent,
      'editor.lineHighlightBackground': none, 'editor.lineHighlightBorder': up2,
      // selection and search
      ...each('editor.selectionBackground terminal.selectionBackground', accent + '38'), 'selection.background': accent + '50',
      ...each('editor.inactiveSelectionBackground editor.selectionHighlightBackground editor.wordHighlightBackground', accent + '1c'),
      'editor.wordHighlightStrongBackground': accent + '2c', 'editor.findMatchBackground': S.yellow + '55',
      ...each('editor.findMatchHighlightBackground peekViewEditor.matchHighlightBackground peekViewResult.matchHighlightBackground', S.yellow + '28'),
      // diagnostics, git, diff
      ...each('errorForeground editorError.foreground list.errorForeground gitDecoration.deletedResourceForeground gitDecoration.stageDeletedResourceForeground gitDecoration.conflictingResourceForeground editorGutter.deletedBackground notificationsErrorIcon.foreground', S.red),
      ...each('editorWarning.foreground list.warningForeground notificationsWarningIcon.foreground', S.yellow),
      ...each('editorInfo.foreground notificationsInfoIcon.foreground gitDecoration.modifiedResourceForeground gitDecoration.stageModifiedResourceForeground editorGutter.modifiedBackground', S.blue),
      ...each('gitDecoration.untrackedResourceForeground gitDecoration.addedResourceForeground gitDecoration.renamedResourceForeground editorGutter.addedBackground', S.green),
      'diffEditor.insertedTextBackground': S.green + '22', 'diffEditor.removedTextBackground': S.red + '22',
      'diffEditor.insertedLineBackground': S.green + '12', 'diffEditor.removedLineBackground': S.red + '12',
      ...Object.fromEntries([S.yellow, S.purple, S.cyan, S.blue, S.orange, S.white].map((c, i) => [`editorBracketHighlight.foreground${i + 1}`, c])),
      ...Object.fromEntries(Object.entries({ Black: up2, Red: S.red, Green: S.green, Yellow: S.yellow, Blue: S.blue, Magenta: S.purple, Cyan: S.cyan, White: S.white })
        .flatMap(([k, c]) => [[`terminal.ansi${k}`, c], [`terminal.ansiBright${k}`, k === 'Black' ? comment : mix(c, '#ffffff', .25)]])),
    },
    // cool and calm: white names, ice blue and violet structure, green text, amber values. Italics use the fancy face.
    tokenColors: [
      rule('comment, punctuation.definition.comment, string.quoted.docstring, string.quoted.docstring punctuation.definition.string', comment, 'italic'),
      rule('string, punctuation.definition.string, markup.inline.raw, markup.fenced_code.block', S.green),
      rule('constant.numeric, constant.language, constant.character, support.constant, constant.other.color, constant.other.symbol, constant.language.symbol, keyword.other.unit', S.orange),
      rule('constant.character.escape, constant.character.format.placeholder, constant.other.placeholder, punctuation.definition.template-expression, punctuation.section.embedded, string.regexp, constant.other.character-class.regexp, keyword.operator.quantifier.regexp', S.cyan),
      rule('keyword.operator, punctuation.accessor', S.cyan), rule('punctuation.separator, punctuation.terminator', mix(bg, S.cyan, .7)),
      rule('keyword, storage, storage.type, storage.modifier', S.purple),
      rule('keyword.control, keyword.operator.new, keyword.operator.expression, keyword.operator.logical.python, keyword.operator.wordlike', S.cyan, 'italic'),
      rule('support.type.primitive, support.type.builtin, keyword.type, storage.type.built-in.primitive, storage.type.numeric.go, storage.type.string', S.yellow, 'italic'),
      rule('variable.language', S.red, 'italic'),
      rule('entity.name.function, support.function, meta.function-call.generic, variable.function, entity.name.command', S.blue),
      rule('entity.name.type, entity.name.class, entity.other.inherited-class, support.type, support.class, storage.type.java, storage.type.generic.java, storage.type.object.array.java', S.yellow, ''),
      rule('entity.name.namespace, entity.name.type.namespace, entity.name.type.module, entity.name.package, storage.modifier.import, storage.modifier.package', S.white, ''),
      rule('variable, variable.other, variable.other.object, meta.embedded, source.groovy.embedded', text), rule('variable.other.property, variable.other.object.property, variable.other.member, meta.attribute.python', S.white),
      rule('variable.parameter, entity.name.variable.parameter', S.white, 'italic'), rule('variable.other.constant.property, variable.other.enummember, constant.other.caps', S.orange),
      rule('entity.name.function.decorator, meta.decorator, punctuation.decorator, punctuation.definition.decorator, storage.type.annotation, punctuation.definition.annotation, meta.attribute.rust', S.pink, 'italic'),
      rule('entity.name.function.macro, support.macro, entity.name.function.preprocessor', S.pink),
      rule('entity.name.type.lifetime, punctuation.definition.lifetime', S.red, 'italic'),
      rule('keyword.control.directive, punctuation.definition.directive, meta.preprocessor', S.cyan, ''),
      // html, jsx, vue, xml
      rule('entity.name.tag', S.red), rule('support.class.component', S.yellow), rule('punctuation.definition.tag', mix(bg, S.cyan, .7)),
      rule('entity.other.attribute-name', S.purple, 'italic'),
      // css, scss, less
      rule('support.type.property-name.css, support.type.vendored.property-name, meta.property-name', S.white), rule('support.constant.property-value, support.constant.font-name', S.orange),
      rule('entity.other.attribute-name.class.css, entity.other.attribute-name.parent-selector', S.yellow, ''), rule('entity.other.attribute-name.id.css', S.blue, ''),
      rule('entity.other.attribute-name.pseudo-class, entity.other.attribute-name.pseudo-element', S.purple, 'italic'), rule('variable.css, variable.scss, variable.argument.css, variable.other.less', S.red),
      // json, yaml, toml, ini, env
      rule('support.type.property-name, entity.name.tag.yaml, keyword.other.definition.ini, variable.key.table', S.cyan, ''), rule('meta.object-literal.key', S.white, ''),
      rule('entity.name.section.group-title, support.type.property-name.table, entity.other.attribute-name.table, entity.name.type.anchor, variable.other.alias', S.yellow, ''),
      // shell, powershell, batch, docker, ruby
      rule('variable.other.normal.shell, variable.other.special.shell, variable.other.bracket.shell, variable.other.readwrite.powershell, variable.other.readwrite.instance, variable.parameter.batchfile', S.white, ''), rule('punctuation.definition.variable', S.cyan, ''),
      rule('constant.other.option, string.unquoted.argument constant.other.option', S.orange), rule('keyword.command.batchfile, support.function.builtin', S.blue, ''),
      rule('keyword.other.special-method.dockerfile', S.purple, ''),
      // markdown, diff, logs
      rule('markup.heading, entity.name.section.markdown', S.white, 'bold'), rule('punctuation.definition.heading', accent, 'bold'), rule('markup.bold', S.white, 'bold'), rule('markup.italic', S.purple, 'italic'),
      rule('punctuation.definition.list.begin.markdown', S.cyan), rule('markup.underline.link, string.other.link', S.blue), rule('markup.quote', dim, 'italic'),
      rule('markup.inserted, log.info', S.green), rule('markup.deleted, log.error, invalid', S.red), rule('markup.changed', S.blue), rule('log.warning', S.yellow),
    ],
    semanticTokenColors: { function: S.blue, method: S.blue, macro: S.pink, class: S.yellow, struct: S.yellow, interface: S.yellow, enum: S.yellow, type: S.yellow,
      typeParameter: { foreground: S.yellow, italic: true }, builtinType: { foreground: S.yellow, italic: true }, lifetime: { foreground: S.red, italic: true },
      namespace: S.white, module: S.white, parameter: { foreground: S.white, italic: true }, selfParameter: { foreground: S.red, italic: true }, clsParameter: { foreground: S.red, italic: true },
      property: S.white, enumMember: S.orange, decorator: { foreground: S.pink, italic: true }, 'variable.readonly': text, 'variable.readonly:python': S.orange, variable: text },
  };
}

// Icons: Material Icon Theme (MIT, license shipped alongside), recolored so folders are dark and the badge carries the color.
// ponytail: reads the copy installed in the IDE; vendor the svgs if this must build on another machine.
function buildIcons(ext) {
  const root = path.join(require('os').homedir(), '.antigravity-ide/extensions');
  const dir = path.join(root, fs.readdirSync(root).filter(d => d.startsWith('pkief.material-icon-theme-')).sort().pop());
  const src = JSON.parse(fs.readFileSync(path.join(dir, 'dist/material-icons.json'), 'utf8')), BASE = '#484d54', OPEN = '#626871';
  const { light, highContrast, ...icons } = src;   // dark themes only
  fs.mkdirSync(path.join(ext, 'icons'), { recursive: true });
  let badges = 0;
  for (const [id, def] of Object.entries(icons.iconDefinitions)) {
    if (!def.iconPath) continue;
    let svg = fs.readFileSync(path.join(dir, 'dist', def.iconPath), 'utf8').replace(/ filter="url\(#saturation\)"/, '').replace(/<filter id="saturation">.*?<\/filter>/s, '');
    if (/^folder/.test(id)) {
      const base = /open$/.test(id) ? OPEN : BASE, tag = k => (svg.match(new RegExp(`<[^>]*id="${k}"[^>]*>`)) || [])[0];
      const fill = t => t && (t.match(/fill="(#[0-9a-f]{3,6})"/i) || [])[1], long = h => h.length === 4 ? '#' + [...h.slice(1)].map(c => c + c).join('') : h;
      const folder = tag('folder'), f = fill(folder);
      if (f) {   // one-color badges take the folder's old color; multi-color badges keep theirs
        const rest = svg.replace(folder, '@folder'), own = c => long(c) === long(f), hex = /fill="(#[0-9a-f]{3,6})"/gi;
        const mono = new Set([...rest.matchAll(hex)].map(m => long(m[1])).filter(c => !own(c))).size === 1;
        const lift = c => { c = long(c); while (contrast(c, BASE) < 2.6) c = mix(c, '#ffffff', .12); return c; };
        svg = rest.replace(hex, (_, c) => `fill="${own(c) ? base : lift(mono ? f : c)}"`).replace('@folder', () => folder.replace(`"${f}"`, `"${base}"`)); badges++;
      } else if (id === 'folder' || id === 'folder-open' || /^folder-root/.test(id)) svg = svg.replace(/fill="#[0-9a-f]{3,6}"/gi, `fill="${base}"`);
    }
    fs.writeFileSync(path.join(ext, 'icons', id + '.svg'), svg);
    def.iconPath = `./icons/${id}.svg`;
  }
  if (badges < 560) throw Error(`only ${badges} folder badges recolored: Material Icon Theme changed its svg layout`);
  fs.writeFileSync(path.join(ext, 'nightcoal-icons.json'), JSON.stringify({ ...icons, hidesExplorerArrows: true }));
  fs.copyFileSync(path.join(dir, 'LICENSE.txt'), path.join(ext, 'icons', 'LICENSE.txt'));
  return `${Object.keys(icons.iconDefinitions).length} icons, ${badges} folder badges`;
}

const VERSION = '2.1.0', out = path.join(__dirname, 'dist'), ext = path.join(out, 'extension');
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(path.join(ext, 'themes'), { recursive: true });
const write = (dir, f, d) => fs.writeFileSync(path.join(dir, f), typeof d === 'string' ? d : JSON.stringify(d, null, 2));
for (const [n, p] of Object.entries(THEMES)) write(ext, `themes/${n}.json`, theme(n, p));
const iconInfo = buildIcons(ext);
for (const d of ['extension', 'fonts', 'licenses']) fs.cpSync(path.join(__dirname, d), path.join(ext, d === 'extension' ? '.' : d), { recursive: true });
for (const f of ['smokie-ide.ico', 'smokie-ide.svg', 'smokie-ide.png']) fs.copyFileSync(path.join(__dirname, 'icon', f), path.join(ext, f));
fs.copyFileSync(path.join(__dirname, 'LICENSE'), path.join(ext, 'LICENSE'));
write(ext, 'README.md', fs.readFileSync(path.join(__dirname, 'README.md'), 'utf8').replace(/(src="|href="|\]\()(?=images\/|extension\/|licenses\/|LICENSE)/g, '$1https://github.com/Suraj64x/smokie-ide/raw/main/'));   // the IDE shows it too, where relative links lead nowhere
// Visual Studio .sln files have no language in the IDE, so no theme could color them.
const GUID = '\\{[0-9A-Fa-f]{8}(?:-[0-9A-Fa-f]{4}){3}-[0-9A-Fa-f]{12}\\}', sln = (match, ...names) => names.length === 1 ? { match, name: names[0] } : { match, captures: Object.fromEntries(names.map((name, i) => [i + 1, { name }])) };
write(ext, 'sln.tmLanguage.json', { scopeName: 'source.sln', patterns: [
  sln('^(?:\\s*#.*|\\s*Microsoft Visual Studio Solution File.*)$', 'comment.line.sln'),
  { begin: '"', end: '"', name: 'string.quoted.double.sln', patterns: [sln(GUID, 'constant.other.symbol.guid.sln')] },
  sln(GUID, 'constant.other.symbol.guid.sln'),
  sln('\\b((?:Global|Project)Section)\\((\\w+)\\)', 'keyword.control.sln', 'entity.name.type.sln'),
  sln('\\b(?:End)?(?:Global|Project)(?:Section)?\\b(?=\\s*(?:$|\\())', 'keyword.control.sln'),
  sln('\\b(?:pre|post)(?:Solution|Project)\\b', 'storage.type.sln'),
  sln('^\\s*([A-Za-z]\\w*)(?=\\s*=)', 'support.type.property-name.sln', ''),
  sln('\\b(?:ActiveCfg|Build\\.0|Deploy\\.0)\\b', 'support.type.property-name.sln'),
  sln('(\\|)([^|.=]+?)(?=\\s*=|\\.(?:ActiveCfg|Build|Deploy)|\\s*$)', 'keyword.operator.sln', 'entity.name.type.platform.sln'),
  sln('\\w[\\w ]*(?=\\|)', 'entity.name.function.configuration.sln'),
  sln('\\b(?:TRUE|FALSE)\\b', 'constant.language.sln'), sln('\\b\\d+(?:\\.\\d+)*\\b', 'constant.numeric.sln'), sln('=', 'keyword.operator.sln'),
] });
write(ext, 'package.json', { name: 'nightcoal-themes', displayName: 'SMOKiE iDE (Nightcoal themes)', description: 'Flat dark themes, colored icons and a one-command full look for Antigravity IDE.', version: VERSION,
  publisher: 'local', license: 'MIT', engines: { vscode: '^1.70.0' }, categories: ['Themes'], icon: 'smokie-ide.png', repository: 'https://github.com/Suraj64x/smokie-ide',
  main: './extension.js', activationEvents: ['onStartupFinished'], extensionKind: ['ui'], capabilities: { untrustedWorkspaces: { supported: true }, virtualWorkspaces: true },
  contributes: { commands: [{ command: 'smokie.apply', title: 'SMOKiE iDE: Apply full look' }, { command: 'smokie.undo', title: 'SMOKiE iDE: Undo full look' }], languages: [{ id: 'sln', aliases: ['Visual Studio Solution'], extensions: ['.sln'] }], grammars: [{ language: 'sln', scopeName: 'source.sln', path: './sln.tmLanguage.json' }],
    iconThemes: [{ id: 'nightcoal-icons', label: 'Nightcoal Icons', path: './nightcoal-icons.json' }], themes: Object.keys(THEMES).map(n => ({ label: `Nightcoal ${n}`, uiTheme: 'vs-dark', path: `./themes/${n}.json` })) } });
write(out, '[Content_Types].xml', '<?xml version="1.0" encoding="utf-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="json" ContentType="application/json"/><Default Extension="svg" ContentType="image/svg+xml"/><Default Extension="txt" ContentType="text/plain"/><Default Extension="md" ContentType="text/markdown"/><Default Extension="js" ContentType="application/javascript"/><Default Extension="ps1" ContentType="text/plain"/><Default Extension="png" ContentType="image/png"/><Default Extension="ico" ContentType="image/x-icon"/><Default Extension="ttf" ContentType="font/ttf"/><Override PartName="/extension/LICENSE" ContentType="text/plain"/><Default Extension="vsixmanifest" ContentType="text/xml"/></Types>');
write(out, 'extension.vsixmanifest', `<?xml version="1.0" encoding="utf-8"?><PackageManifest Version="2.0.0" xmlns="http://schemas.microsoft.com/developer/vsx-schema/2011"><Metadata><Identity Language="en-US" Id="nightcoal-themes" Version="${VERSION}" Publisher="local"/><DisplayName>SMOKiE iDE (Nightcoal themes)</DisplayName><Description>Flat dark themes, colored icons and a one-command full look for Antigravity IDE.</Description><Categories>Themes</Categories></Metadata><Installation><InstallationTarget Id="Microsoft.VisualStudio.Code"/></Installation><Dependencies/><Assets><Asset Type="Microsoft.VisualStudio.Code.Manifest" Path="extension/package.json" Addressable="true"/></Assets></PackageManifest>`);
// Windows' built-in bsdtar writes zip; a .vsix is just a zip.
execFileSync('C:/Windows/System32/tar.exe', ['-a', '-cf', 'nightcoal.zip', '?Content_Types?.xml', 'extension.vsixmanifest', 'extension'], { cwd: out, stdio: 'inherit' });
fs.renameSync(path.join(out, 'nightcoal.zip'), path.join(__dirname, 'nightcoal-themes.vsix'));
fs.rmSync(out, { recursive: true });
console.log(`ok: ${Object.keys(THEMES).length} themes, contrast checks passed; ${iconInfo}`);
