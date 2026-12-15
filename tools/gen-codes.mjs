// Gera (uma vez) os códigos dos QR e o sal, guarda-os em tools/private/ (ignorado pelo git)
// e imprime o bloco de hashes para colar no config.js.
// Uso: node tools/gen-codes.mjs [codigoSecreto]
import { createHash, randomBytes } from 'node:crypto';
import { mkdirSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = join(dirname(fileURLToPath(import.meta.url)), 'private');
const file = join(dir, 'secrets.json');
mkdirSync(dir, { recursive: true });

export const normalize = (s) =>
  String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
export const hash = (salt, s) =>
  createHash('sha256').update(salt + ':' + normalize(s)).digest('hex');

const ALPHA = 'abcdefghjkmnpqrstuvwxyz23456789';
const rnd = (n) => Array.from(randomBytes(n), (b) => ALPHA[b % ALPHA.length]).join('');

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  let s;
  if (existsSync(file)) s = JSON.parse(readFileSync(file, 'utf8'));
  else {
    s = { salt: randomBytes(8).toString('hex'), codes: {}, bypass: 'xmas2026' };
    for (const k of ['qr0', 'qr1', 'qr2', 'qr3', 'qr4', 'qr5']) s.codes[k] = rnd(14);
    writeFileSync(file, JSON.stringify(s, null, 2));
  }
  if (process.argv[2]) { s.bypass = process.argv[2]; writeFileSync(file, JSON.stringify(s, null, 2)); }
  const out = { salt: s.salt, bypass: hash(s.salt, s.bypass), codes: {} };
  for (const [k, v] of Object.entries(s.codes)) out.codes[k] = hash(s.salt, v);
  console.log(JSON.stringify(out, null, 2));
}
