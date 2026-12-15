// Calcula o hash (com o sal do projeto) de uma ou mais respostas, para colar no config.js.
// Uso: node tools/hash.mjs "resposta 1" "resposta 2" ...
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { hash } from './gen-codes.mjs';

const salt = JSON.parse(readFileSync(join(dirname(fileURLToPath(import.meta.url)), 'private', 'secrets.json'), 'utf8')).salt;
for (const a of process.argv.slice(2)) console.log(hash(salt, a) + '  ' + a);
