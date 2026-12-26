// Składa ikonę gry z tych samych rysunków co w grze: głowa kapibary w spinnerze. Wynik: src/static/icon.svg.
import { readFile, writeFile } from 'node:fs/promises';
const svg = await readFile(new URL('../src/svg/capybara.svg', import.meta.url), 'utf8');
const pick = (re) => svg.match(re)[0];
const colors = { f1: '#b9793f', f2: '#94572b', f3: '#6d3d22', f4: '#5f3519', f5: '#dba063', f6: '#8a5230' };
const seg = [...Array(9)]
  .map((_, i) => `<path d="M0-13L11-46Q0-57-11-46z" fill="#ffad33" stroke="#ffad33" stroke-width="5" stroke-linejoin="round" transform="rotate(${i * 40})"/>`)
  .join('');
const defs = [
  pick(/<radialGradient id="peel".*?<\/radialGradient>/),
  pick(/<linearGradient id="fur".*?<\/linearGradient>/),
  pick(/<g id="orange">.*?<\/g><circle.*?<\/g>/).replace('<g id="segs"></g>', seg),
  pick(/<path id="sil".*?\/>/),
  pick(/<clipPath id="silc">.*?<\/clipPath>/),
  pick(/<g id="head">[\s\S]*?\n<\/g>/),
  pick(/<g id="calm">.*?<\/g>/),
  pick(/<g id="shape">.*?<\/g>/),
].join('\n');
const out = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><defs><clipPath id="port"><circle r="150"/></clipPath>
${defs}
</defs><rect width="512" height="512" rx="112" fill="#1f948d"/><g transform="translate(256 268) scale(1)">
<g transform="rotate(14)"><use href="#shape" fill="#6b3d20" stroke="#6b3d20"/><g transform="scale(.965)"><use href="#shape" fill="#fff1d6" stroke="#fff1d6"/></g>
${[0, 120, 240].map((a) => `<g transform="rotate(${a}) translate(0 -172) scale(1.02)"><use href="#orange"/></g>`).join('')}</g>
<circle r="162" fill="#6b3d20"/><circle r="150" fill="#a8e6da"/>
<g clip-path="url(#port)"><path d="M-160 78Q0 62 160 78V160H-160z" fill="#6fae4f"/><g transform="translate(-92 46) scale(1.62)"><use href="#head"/><use href="#calm"/><g transform="translate(48 -84)"><circle r="19" fill="url(#peel)"/><path d="M2-20q11-12 23-3-11 11-23 3z" fill="#4c9a3f"/></g></g></g>
</g></svg>
`.replace(/var\(--furfill,url\(#fur\)\)/g, 'url(#fur)').replace(/var\(--(f\d)\)/g, (_, k) => colors[k]);
await writeFile(new URL('../src/static/icon.svg', import.meta.url), out);
console.log('Gotowe: src/static/icon.svg');
