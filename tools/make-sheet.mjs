// Gera a folha de QR para imprimir (sem texto visível) e a lista de etiquetas só para ti.
// Uso: node tools/make-sheet.mjs <urlBaseDoSite>
// Saída: tools/private/qr-sheet.html  (A4, QR de 7 cm)  e  tools/private/etiquetas.md
import QRCode from 'qrcode';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = join(dirname(fileURLToPath(import.meta.url)), 'private');
const secrets = JSON.parse(readFileSync(join(dir, 'secrets.json'), 'utf8'));
const base = (process.argv[2] || 'https://diogoafd.github.io/xmas-2026-7k2q/').replace(/\/?$/, '/');
const where = {
  qr0: 'Porta de entrada', qr1: 'Dentro da porta do frigorífico', qr2: 'Embrulho na máquina de lavar roupa (bolsa da máquina fotográfica)',
  qr3: 'Debaixo da almofada do sofá', qr4: 'Embrulho da caixa, atrás da porta do roupeiro', qr5: 'Embrulho da massage gun, debaixo do edredão (cama)',
};
let cells = '', labels = '# Etiquetas dos QR (só para ti)\n\nURL base: ' + base + '\n\n';
let n = 1;
for (const [k, code] of Object.entries(secrets.codes)) {
  const url = `${base}?k=${code}`;
  const svg = await QRCode.toString(url, { type: 'svg', margin: 1, errorCorrectionLevel: 'M' });
  cells += `<div class="cell">${svg}</div>\n`;
  labels += `${n}. **${k.toUpperCase()}** → ${where[k]}\n   - posição na folha: ${n}\n   - ${url}\n`;
  n++;
}
const html = `<!DOCTYPE html><html lang="pt-PT"><meta charset="utf-8"><title>QR</title>
<style>
@page { size: A4; margin: 10mm; }
body { margin: 0; }
.sheet { display: grid; grid-template-columns: repeat(2, 7.6cm); gap: 0.6cm 1cm; justify-content: center; }
.cell { width: 7.6cm; height: 7.6cm; border: 1px dashed #bbb; display: flex; align-items: center; justify-content: center; }
.cell svg { width: 7cm; height: 7cm; }
</style><div class="sheet">\n${cells}</div>`;
writeFileSync(join(dir, 'qr-sheet.html'), html);
writeFileSync(join(dir, 'etiquetas.md'), labels);
console.log('OK: tools/private/qr-sheet.html e tools/private/etiquetas.md');
