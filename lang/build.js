#!/usr/bin/env node
/* Une lang/*.json en el bloque «var T = {...}» de los dos scripts del carrusel.
   Uso (desde la raíz del repo):  node lang/build.js */
const fs = require('fs'), path = require('path');
const dir = __dirname, root = path.join(dir, '..');
const objetivos = ['nebula-home.js', 'emby/nebula-emby-home.js'];
const idiomas = fs.readdirSync(dir).filter(f => f.endsWith('.json'))
  .sort((a, b) => a === 'en.json' ? -1 : b === 'en.json' ? 1 : a.localeCompare(b));
const lineas = idiomas.map(f => {
  const cod = f.replace(/\.json$/, '').toLowerCase();
  const datos = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
  return '    ' + JSON.stringify(cod) + ': ' + JSON.stringify(datos);
});
const bloque = '/* LANG:BEGIN (generado por lang/build.js, no editar a mano) */\n  var T = {\n' + lineas.join(',\n') + '\n  };\n  /* LANG:END */';
// CSS: html:lang(xx) { --nb-t-*: … } con los textos del tema (base antes que variante: pt, luego pt-BR)
const VARS = { tags: 'tags', links: 'links', watched: 'watched', no_favs: 'nofavs' };
const ALIAS = { 'zh-tw': ['zh-hk', 'zh-mo'], 'zh-cn': ['zh-sg'], nb: ['nn', 'no'] };
const cssTxt = v => '"' + String(v).replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\n/g, '\\A ') + '"';
// variantes (pt-BR) después de su base (pt): :lang(pt) también casa con pt-BR y la última regla gana
const reglas = idiomas.filter(f => f !== 'en.json').sort((a, b) => a.split(/[-.]/)[0].localeCompare(b.split(/[-.]/)[0]) || a.length - b.length).map(f => {
  const cod = f.replace(/\.json$/, ''), datos = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
  const props = Object.keys(VARS).filter(k => datos[k]).map(k => '--nb-t-' + VARS[k] + ': ' + cssTxt(datos[k]) + ';');
  if (!props.length) return null;
  const sel = [cod].concat(ALIAS[cod.toLowerCase()] || []).map(x => 'html:lang(' + x + ')').join(', ');
  return sel + ' { ' + props.join(' ') + ' }';
}).filter(Boolean);
const bloqueCss = '/* LANG:BEGIN (generado por lang/build.js, no editar a mano) */\n' + reglas.join('\n') + '\n/* LANG:END */';
for (const rel of objetivos.concat(['nebula.css'])) {
  const p = path.join(root, rel);
  let s = fs.readFileSync(p, 'utf8');
  const crlf = s.includes('\r\n');
  if (crlf) s = s.replace(/\r\n/g, '\n');
  const re = /\/\* LANG:BEGIN[\s\S]*?\/\* LANG:END \*\//;
  if (!re.test(s)) { console.error('Faltan las marcas LANG:BEGIN/END en ' + rel); process.exit(1); }
  s = s.replace(re, () => rel.endsWith('.css') ? bloqueCss : bloque);
  fs.writeFileSync(p, crlf ? s.replace(/\n/g, '\r\n') : s);
  console.log('OK ' + rel + ' (' + idiomas.length + ' idiomas)');
}
