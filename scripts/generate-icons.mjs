import fs from 'node:fs';
import path from 'node:path';
import { Resvg } from '@resvg/resvg-js';

const root = process.cwd();
const iconsDir = path.join(root, 'public', 'icons');
const svgPath = path.join(iconsDir, 'icon.svg');
const svgContent = fs.readFileSync(svgPath, 'utf8');

// Also generate a maskable version with safe inner padding
const maskableSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <rect width="512" height="512" fill="#0b2545" />
  <g transform="translate(51.2, 51.2) scale(0.8)">
    ${svgContent.replace(/<svg[^>]*>/, '').replace(/<\/svg>/, '')}
  </g>
</svg>`;

const targets = [
  { file: 'apple-touch-icon.png', size: 180, svg: svgContent },
  { file: 'icon-192.png', size: 192, svg: svgContent },
  { file: 'icon-512.png', size: 512, svg: svgContent },
  { file: 'icon-maskable-512.png', size: 512, svg: maskableSvg },
];

for (const target of targets) {
  const resvg = new Resvg(target.svg, {
    fitTo: { mode: 'width', value: target.size },
  });
  const pngData = resvg.render();
  const pngBuffer = pngData.asPng();
  fs.writeFileSync(path.join(iconsDir, target.file), pngBuffer);
  console.log(`Generado ${target.file} (${target.size}x${target.size})`);
}
