import { build } from 'esbuild';
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const distDir = path.join(root, 'dist');
const assetsDir = path.join(distDir, 'assets');

fs.rmSync(distDir, { recursive: true, force: true });
fs.mkdirSync(assetsDir, { recursive: true });

// 1. Copy public/ static assets (images + 3D PBR textures) into dist/
const publicDir = path.join(root, 'public');
if (fs.existsSync(publicDir)) {
  fs.cpSync(publicDir, distDir, { recursive: true });
}

// 2. Compile Tailwind CSS (cross-platform: works on both Windows and Linux CI / Cloudflare Pages)
console.log('Compiling Tailwind CSS...');
const twBin = process.platform === 'win32' ? 'tailwindcss.cmd' : 'tailwindcss';
execSync(
  `"${path.join(root, 'node_modules', '.bin', twBin)}" -i src/styles/index.css -o dist/assets/styles.css --minify`,
  { stdio: 'inherit' }
);

// 3. Bundle TypeScript + React + Three.js + GSAP + Lenis + Motion + Vaul + Sonner + self-hosted fonts
console.log('Bundling application with esbuild...');
const result = await build({
  entryPoints: ['src/main.tsx'],
  bundle: true,
  minify: true,
  sourcemap: false,
  format: 'esm',
  splitting: true,
  target: ['es2020'],
  outdir: assetsDir,
  publicPath: '/assets',
  loader: {
    '.woff2': 'file',
    '.woff': 'file',
    '.png': 'file',
    '.jpg': 'file',
    '.svg': 'file',
  },
  define: {
    'process.env.NODE_ENV': '"production"',
  },
  metafile: true,
});

// 4. Write dist/index.html linking compiled Tailwind CSS + bundled fonts CSS + app ESM entry
const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta
      name="description"
      content="JAGS & HARIS Haute Parfumerie. Discover Ayzor Turkish Oud, Qayra Adae Bloom, Rêve Blanc, Lueur Blanche, Secret d'Amour, and Velours Noir. Order now and get delivered today."
    />
    <title>JAGS &amp; HARIS | Haute Parfumerie</title>
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <link rel="stylesheet" href="/assets/styles.css" />
    <link rel="stylesheet" href="/assets/main.css" />
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/assets/main.js"></script>
  </body>
</html>
`;

fs.writeFileSync(path.join(distDir, 'index.html'), html, 'utf8');

// Print compact bundle report
for (const [file, info] of Object.entries(result.metafile.outputs)) {
  if (file.endsWith('.js') || file.endsWith('.css')) {
    console.log(`  ${file} — ${(info.bytes / 1024).toFixed(1)} KB`);
  }
}
console.log('Production build complete: dist/');
