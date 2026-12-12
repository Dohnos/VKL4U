// Vygeneruje OG obrázek, apple-touch-icon a logo.png do /public. Spuštění: node scripts/make-images.mjs
import sharp from 'sharp';
const og = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
  <rect width="1200" height="630" fill="#0a0a0a"/>
  <g fill="none" stroke="#2a2a2a" stroke-width="2">${Array.from({ length: 30 }, (_, i) => `<line x1="${i * 42}" y1="0" x2="${i * 42 - 300}" y2="630"/>`).join('')}</g>
  <text x="80" y="150" font-family="Arial, Helvetica, sans-serif" font-size="34" font-weight="700" fill="#8a8a86" letter-spacing="6">VYKLIZENI4U.CZ</text>
  <text x="80" y="285" font-family="Arial, Helvetica, sans-serif" font-size="86" font-weight="800" fill="#fff">Vyklízení bytů a domů.</text>
  <text x="80" y="385" font-family="Arial, Helvetica, sans-serif" font-size="86" font-weight="800" fill="#8a8a86">Věcem dáme druhý život.</text>
  <text x="80" y="520" font-family="Arial, Helvetica, sans-serif" font-size="32" fill="#fff">Starožitnosti · knihy · retro · staré krámy — Olomouc a celá Morava</text>
</svg>`;
const icon = (s) => `<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#0a0a0a"/><text x="32" y="43" font-family="Arial, Helvetica, sans-serif" font-size="30" font-weight="800" text-anchor="middle" fill="#fff">4U</text></svg>`;
await sharp(Buffer.from(og)).png().toFile('public/og-default.png');
await sharp(Buffer.from(icon(180))).png().toFile('public/apple-touch-icon.png');
await sharp(Buffer.from(icon(512))).png().toFile('public/logo.png');
console.log('ok');
