/**
 * The Content-Security-Policy in vercel.json allows the inline theme script in
 * src/index.html only by its sha256 hash. This checks that the hash still matches.
 *
 *   node tools/csp-hash.js          # check (exit code 1 if outdated)
 *   node tools/csp-hash.js --fix    # write the current hash into vercel.json
 */
const fs = require('fs');
const crypto = require('crypto');
const path = require('path');

const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'src/index.html'), 'utf8');
const vercelPath = path.join(root, 'vercel.json');
const vercel = fs.readFileSync(vercelPath, 'utf8');

// the only inline executable script: a bare <script> tag (JSON-LD has a type attribute)
const scripts = [...html.matchAll(/^\s*<script>(.*)<\/script>\s*$/gm)].map((m) => m[1]);
if (scripts.length !== 1) {
  console.error(`Expected exactly one single-line inline <script> in src/index.html, found ${scripts.length}.`);
  process.exit(1);
}
const hash = 'sha256-' + crypto.createHash('sha256').update(scripts[0], 'utf8').digest('base64');

if (vercel.includes(`'${hash}'`)) {
  console.log(`OK: vercel.json allows the theme script (${hash}).`);
  process.exit(0);
}
if (process.argv.includes('--fix')) {
  // the theme-script hash is the first one after script-src 'self'
  const updated = vercel.replace(/(script-src 'self' )'sha256-[^']+'/, `$1'${hash}'`);
  fs.writeFileSync(vercelPath, updated);
  console.log(`Updated vercel.json with ${hash}.`);
} else {
  console.error(`OUTDATED: vercel.json does not contain ${hash}. Run: node tools/csp-hash.js --fix`);
  process.exit(1);
}
