// Gera um PNG de teste com o QR de um código, para apontares o telemóvel ao ecrã do computador.
// Uso: node tools/qr-test.mjs <urlBase> [qr0|qr1|...]
import QRCode from 'qrcode';
import { readFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = join(dirname(fileURLToPath(import.meta.url)), 'private');
const secrets = JSON.parse(readFileSync(join(dir, 'secrets.json'), 'utf8'));
const base = (process.argv[2] || '').replace(/\/?$/, '/');
const name = process.argv[3] || 'qr0';
if (!process.argv[2] || !secrets.codes[name]) { console.error('Uso: node tools/qr-test.mjs <urlBase> [qr0..qr5]'); process.exit(1); }
mkdirSync(dir, { recursive: true });
const url = `${base}?k=${secrets.codes[name]}`;
const out = join(dir, `teste-${name}.png`);
await QRCode.toFile(out, url, { width: 520, margin: 2 });
console.log(out); console.log(url);
