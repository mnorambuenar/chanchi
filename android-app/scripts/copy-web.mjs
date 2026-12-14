// Copia la web (../maqueta) a www/ para que Capacitor la empaquete. Sin sw.js: la app nativa no lo necesita.
import { cpSync, rmSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
rmSync(resolve(root, 'www'), { recursive: true, force: true });
mkdirSync(resolve(root, 'www'), { recursive: true });
cpSync(resolve(root, '../maqueta'), resolve(root, 'www'), { recursive: true, filter: s => !/[\\/]sw\.js$/.test(s) });
console.log('web copiada a www/');
