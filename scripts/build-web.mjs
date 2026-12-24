import { mkdirSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const output = join(root, 'www');

// Load all required sources before removing the previous generated bundle.
const assets = [
  ['jogo-corrida.html', 'index.html'],
  ['game.js', 'game.js'],
  ['styles.css', 'styles.css']
].map(([source, destination]) => [destination, readFileSync(join(root, source))]);

rmSync(output, { recursive: true, force: true });
mkdirSync(output, { recursive: true });
for (const [destination, contents] of assets) {
  writeFileSync(join(output, destination), contents);
}
console.log('Versão web pronta em www/ para o Capacitor.');
