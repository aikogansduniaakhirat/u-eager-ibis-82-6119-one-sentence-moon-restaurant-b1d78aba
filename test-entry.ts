import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const result = spawnSync(process.execPath, ['main.ts'], {
  env: { ...process.env, MAKEFUN_OUTPUT_DIR: 'out' },
  encoding: 'utf8',
});
assert.equal(result.status, 0, `generator failed: ${result.stderr}`);
const bytes = readFileSync('out/entry.txt');
const text = bytes.toString('utf8');
assert.equal(text, 'One star for the Moon: I finished the regolith tasting menu with grit in my teeth, and the chef treated my complaint as praise for his local sourcing.');
assert.ok([...text].length >= 1 && [...text].length <= 240);
assert.equal(/[\r\n]/u.test(text), false);
assert.deepEqual(bytes, Buffer.from(text, 'utf8'));
assert.ok(result.stdout.includes(`Characters: ${[...text].length}`));
assert.ok(result.stdout.includes(`Bytes: ${bytes.length}`));
console.log('PASS: exact review, UTF-8 bytes, length, single line, and printed counts');
