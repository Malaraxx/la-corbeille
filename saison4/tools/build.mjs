// Construit saison4/index.html (GitHub Pages, un seul fichier publié) à partir des morceaux de saison4/src/ (cahier unique, §9).
// L'ordre des morceaux est dans saison4/src/ORDRE.txt ; le build ajoute <style>…</style> autour du CSS et <script>…</script> autour du JS.
// La source assemblée est au format « artifact » Claude (commence par <title>, sans squelette) ; le build l'enveloppe dans un squelette complet.
// Usage : node saison4/tools/build.mjs          → écrit saison4/index.html
//         node saison4/tools/build.mjs --check  → échoue si saison4/index.html n'est pas à jour
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = join(root, 'src');
const OUT = join(root, 'index.html');
const MARK = '<main class="app" id="app">';

// Liste des morceaux, dans l'ordre (lignes vides et commentaires « # » ignorés).
export function parts() { return readFileSync(join(SRC, 'ORDRE.txt'), 'utf8').split('\n').map(l => l.trim()).filter(l => l && !l.startsWith('#')); }

// La source complète, au format artifact : les morceaux mis bout à bout.
export function assemble() {
  let out = '', kind = '';
  for (const p of parts()) {
    const k = p.endsWith('.css') ? 'css' : p.endsWith('.js') ? 'js' : 'html';
    if (k !== kind) { if (kind === 'css') out += '</style>\n'; if (kind === 'js') out += '</script>\n'; if (k === 'css') out += '<style>\n'; if (k === 'js') out += '<script>\n'; kind = k; }
    out += readFileSync(join(SRC, p), 'utf8');
  }
  if (kind === 'css') out += '</style>\n'; if (kind === 'js') out += '</script>\n';
  return out;
}

export function build(src) {
  const i = src.indexOf(MARK);
  if (i < 0) throw new Error(`Marqueur introuvable dans la source : ${MARK}`);
  const head = src.slice(0, i).trim();
  const body = src.slice(i).trim();
  return `<!doctype html>
<!-- Fichier GÉNÉRÉ par saison4/tools/build.mjs depuis les morceaux de saison4/src/ (ordre : saison4/src/ORDRE.txt). Ne pas modifier à la main. -->
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="description" content="La Corbeille, Saison 4 : crée ta marque à 22 ans et gère-la trimestre après trimestre, stock, trésorerie, équipe, avec ta vie autour.">
<meta property="og:title" content="La Corbeille · Saison 4">
<meta property="og:description" content="Tu as 22 ans et une idée de marque. Fais-la grandir sans rater ta vie.">
<meta property="og:type" content="website">
${head}
</head>
<body>
${body}
</body>
</html>
`;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const out = build(assemble());
  if (process.argv.includes('--check')) {
    const cur = existsSync(OUT) ? readFileSync(OUT, 'utf8') : '';
    if (cur !== out) { console.error('✗ saison4/index.html n’est pas à jour : lance « npm run build:s4 ».'); process.exit(1); }
    console.log('✓ saison4/index.html est à jour.');
  } else {
    writeFileSync(OUT, out);
    console.log(`✓ saison4/index.html généré (${(out.length / 1024).toFixed(0)} Ko, ${parts().length} morceaux).`);
  }
}
