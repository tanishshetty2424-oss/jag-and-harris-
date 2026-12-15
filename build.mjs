import { build } from 'esbuild';
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const distDir = path.join(root, 'dist');
const assetsDir = path.join(distDir, 'assets');
const buildTag = Date.now().toString(36);

// Clean contents inside dist/ without deleting the dist/ directory handle itself
// so any running localhost server serving dist/ continues serving fresh hashed builds seamlessly.
if (fs.existsSync(distDir)) {
  for (const entry of fs.readdirSync(distDir)) {
    fs.rmSync(path.join(distDir, entry), { recursive: true, force: true });
  }
}
fs.mkdirSync(assetsDir, { recursive: true });

// 1. Copy public/ static assets (images + 3D PBR textures + Cloudflare headers/redirects) into dist/
const publicDir = path.join(root, 'public');
if (fs.existsSync(publicDir)) {
  fs.cpSync(publicDir, distDir, { recursive: true });
}

// 2. Compile Tailwind CSS with unique build-tagged filename (safe for immutable CDN & local browser cache)
console.log('Compiling Tailwind CSS...');
const twBin = process.platform === 'win32' ? 'tailwindcss.cmd' : 'tailwindcss';
const twCssFilename = `styles-${buildTag}.css`;
execSync(
  `"${path.join(root, 'node_modules', '.bin', twBin)}" -i src/styles/index.css -o "dist/assets/${twCssFilename}" --minify`,
  { stdio: 'inherit' }
);

// 3. Bundle TypeScript + React + Three.js + GSAP + Lenis + Motion + Vaul + Sonner + self-hosted fonts
console.log('Bundling application with esbuild...');
const result = await build({
  entryPoints: ['src/main.tsx'],
  entryNames: '[name]-[hash]',
  bundle: true,
  minify: true,
  sourcemap: false,
  format: 'esm',
  splitting: true,
  target: ['es2020'],
  outdir: assetsDir,
  publicPath: './',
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

// Resolve exact content-hashed entry JS & CSS filenames from esbuild metafile
let entryJs = '';
let entryCss = '';
for (const [file, info] of Object.entries(result.metafile.outputs)) {
  const norm = file.replace(/\\/g, '/');
  if (info.entryPoint === 'src/main.tsx' && norm.endsWith('.js')) {
    entryJs = './' + norm.replace(/^dist\//, '');
  }
  if (norm.startsWith('dist/assets/main-') && norm.endsWith('.css')) {
    entryCss = './' + norm.replace(/^dist\//, '');
  }
}

// 4. Write dist/index.html referencing relative content-hashed assets (works on root / AND GitHub Pages /jag-and-harris-/!)
const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta
      name="description"
      content="JAG &amp; HARRY'S Haute Parfumerie. Discover Ayzor Turkish Oud, Qayra Adae Bloom, R&ecirc;ve Blanc, Lueur Blanche, Secret d'Amour, and Velours Noir. Order now and get delivered today."
    />
    <title>JAG &amp; HARRY'S | Haute Parfumerie</title>
    <link rel="icon" type="image/svg+xml" href="./favicon.svg" />
    <link rel="stylesheet" href="./assets/${twCssFilename}" />
    ${entryCss ? `<link rel="stylesheet" href="${entryCss}" />` : ''}
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="${entryJs}"></script>
  </body>
</html>
`;

fs.writeFileSync(path.join(distDir, 'index.html'), html, 'utf8');
// Ensure GitHub Pages serves static assets directly without Jekyll processing
fs.writeFileSync(path.join(distDir, '.nojekyll'), '', 'utf8');

// Print compact bundle report
for (const [file, info] of Object.entries(result.metafile.outputs)) {
  if (file.endsWith('.js') || file.endsWith('.css')) {
    console.log(`  ${file} — ${(info.bytes / 1024).toFixed(1)} KB`);
  }
}
console.log(`Production build complete: dist/ (entry: ${entryJs})`);
