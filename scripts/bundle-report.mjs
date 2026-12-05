import { readdir, readFile } from 'node:fs/promises';
import { gzipSync } from 'node:zlib';
const dir = new URL('../dist/assets/', import.meta.url);
const files = (await readdir(dir)).filter(name => /\.(js|css)$/.test(name)).sort();
const rows = await Promise.all(files.map(async file => {
  const data = await readFile(new URL(file, dir));
  return { file, bytes: data.length, gzipBytes: gzipSync(data).length };
}));
console.table(rows);
for (const ext of ['js', 'css']) {
  const selected = rows.filter(row => row.file.endsWith('.' + ext));
  console.log(`${ext}: ${selected.reduce((sum, row) => sum + row.bytes, 0)} bytes; gzip ${selected.reduce((sum, row) => sum + row.gzipBytes, 0)} bytes`);
}
