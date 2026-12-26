// Składa src/ w gotową stronę w dist/. Nie wymaga żadnych zależności.
import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const src = path.join(root, 'src');
const dist = path.join(root, 'dist');

async function replaceAsync(text, pattern, fn) {
  const parts = await Promise.all([...text.matchAll(pattern)].map((m) => fn(...m)));
  return text.replace(pattern, () => parts.shift());
}

export async function build() {
  const read = (file) => readFile(path.join(src, file), 'utf8');
  let html = await read('index.html');
  // <!-- defs plik.svg --> wstawia zawartość <defs>, <!-- include plik.svg --> cały plik.
  html = await replaceAsync(html, /<!-- defs (\S+) -->/g, async (_, file) => {
    const svg = await read(file);
    return svg.slice(svg.indexOf('<defs>') + 6, svg.lastIndexOf('</defs>')).trim();
  });
  html = await replaceAsync(html, /<!-- include (\S+) -->/g, async (_, file) => (await read(file)).trim());

  await rm(dist, { recursive: true, force: true });
  await mkdir(dist, { recursive: true });
  await writeFile(path.join(dist, 'index.html'), html);
  await cp(path.join(src, 'static'), dist, { recursive: true });
  await cp(path.join(src, 'styles'), path.join(dist, 'styles'), { recursive: true });
  await cp(path.join(src, 'scripts'), path.join(dist, 'scripts'), { recursive: true });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await build();
  console.log('Gotowe: dist/index.html');
}
