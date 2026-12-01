#!/usr/bin/env node
/**
 * Genera styles.css a partir de:
 *   1) Tailwind escanejant index.html  (generat: NO editar a mà)
 *   2) src-custom.css                  (escrit a mà: sí editar-hi)
 *
 * Ús:  npm run build:css
 *
 * Per què existeix: styles.css va quedar-se com un fòssil editat a mà perquè
 * el projecte Vite que el generava es va esborrar. Això va fer que faltessin
 * utilitats que el HTML sí usava (text-[12px], absolute, w-52...) i que el
 * menú de mesos es pintés com a bloc estàtic. Amb aquest script, afegir una
 * classe al HTML i executar-ho n'hi ha prou.
 */
const { execFileSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

const root = path.resolve(__dirname, '..');
const OUT = path.join(root, 'styles.css');
const CUSTOM = path.join(root, 'src-custom.css');
const INPUT = path.join(root, 'src-tailwind.css');
const CONFIG = path.join(root, 'tailwind.config.js');

const SEPARADOR = `
/* ---------------------------------------------------------------------------
   CSS propi del projecte (no generat per Tailwind). Editar a ma.
   A partir d'aqui NO toca regenerar: son regles escrites a mà.
--------------------------------------------------------------------------- */
`;

function main() {
  // 1) Tailwind -> fitxer temporal.
  //    OJO: '-o -' NO escriu a stdout en aquesta versió, crea un fitxer
  //    anomenat '-' al cwd (i deixa styles.css sense Tailwind).
  const tailwind = require.resolve('tailwindcss/lib/cli.js');
  const tmp = path.join(os.tmpdir(), 'tw-' + process.pid + '.css');
  let gen;
  try {
    execFileSync(
      process.execPath,
      [tailwind, '-c', CONFIG, '-i', INPUT, '-o', tmp, '--minify'],
      { cwd: root, stdio: ['ignore', 'pipe', 'pipe'] }
    );
    gen = fs.readFileSync(tmp, 'utf8');
  } catch (e) {
    console.error('ERROR executant Tailwind:');
    console.error(e.stderr ? e.stderr.toString() : e.message);
    process.exit(1);
  } finally {
    try { fs.unlinkSync(tmp); } catch (_) {}
  }

  if (gen.trim().length < 1000) {
    console.error('Tailwind ha generat ' + gen.length + ' bytes. Massa poc: no sobreescric res.');
    process.exit(1);
  }

  // 2) CSS propi
  if (!fs.existsSync(CUSTOM)) {
    console.error('Falta ' + CUSTOM);
    process.exit(1);
  }
  const custom = fs.readFileSync(CUSTOM, 'utf8');

  // 3) Compondre
  const out = gen.trimEnd() + '\n' + SEPARADOR + custom.trim() + '\n';
  fs.writeFileSync(OUT, out);

  const kb = (n) => (n / 1024).toFixed(1) + ' KB';
  console.log('styles.css generat');
  console.log('  tailwind: ' + kb(Buffer.byteLength(gen)));
  console.log('  custom:   ' + kb(Buffer.byteLength(custom)));
  console.log('  total:    ' + kb(Buffer.byteLength(out)));
}

main();
