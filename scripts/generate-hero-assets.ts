import sharp from 'sharp';
import fs from 'node:fs';

function generateOceanWaves(width: number, height: number, seedOffset = 0): string {
  const paths: string[] = [];
  // Subtle organic ocean swell highlights & shadow troughs
  for (let i = 0; i < 42; i++) {
    const y = Math.round((height / 42) * i + ((i * 17 + seedOffset) % 19) - 9);
    const amp = 8 + ((i * 7) % 14);
    const freq = 0.0055 + ((i % 5) * 0.0012);
    const phase = (i * 1.7 + seedOffset) % 6.28;
    let d = `M -40 ${y}`;
    for (let x = 0; x <= width + 60; x += 60) {
      const yy = Math.round(y + Math.sin(x * freq + phase) * amp + Math.cos(x * freq * 0.45 - phase) * (amp * 0.5));
      d += ` L ${x} ${yy}`;
    }
    const opacity = (0.04 + ((i * 13) % 7) * 0.014).toFixed(3);
    const stroke = i % 3 === 0 ? '#7ECAD4' : i % 2 === 0 ? '#0E5A78' : '#031A29';
    const sw = (1.1 + (i % 4) * 0.6).toFixed(1);
    paths.push(`<path d="${d}" fill="none" stroke="${stroke}" stroke-opacity="${opacity}" stroke-width="${sw}" />`);
  }
  // Nautical bathymetry fine contour arcs
  for (let j = 0; j < 8; j++) {
    const y0 = Math.round(height * (0.1 + j * 0.115));
    const d = `M -20 ${y0} C ${Math.round(width * 0.25)} ${y0 - 45}, ${Math.round(width * 0.55)} ${y0 + 55}, ${width + 30} ${y0 - 20}`;
    paths.push(`<path d="${d}" fill="none" stroke="#BCEDEA" stroke-opacity="0.075" stroke-width="1" stroke-dasharray="6 10" />`);
  }
  return paths.join('\n');
}

function buildSailboatGroup(cx: number, cy: number, scale: number): string {
  return `
  <g transform="translate(${cx}, ${cy}) scale(${scale})">
    <!-- Realistic trailing V-shaped wake foam fading to bottom-left -->
    <g opacity="0.92">
      <path d="M -20 35 C -95 95, -210 175, -390 290 C -360 305, -285 268, -160 175 C -85 118, -32 76, 8 44 Z" fill="url(#wakeGradMain)" />
      <path d="M -10 24 C -85 68, -195 128, -360 220 C -348 228, -260 185, -145 118 C -75 78, -22 48, 12 28 Z" fill="url(#wakeGradEdge)" />
      <path d="M 15 48 C -55 115, -155 205, -285 335 C -268 340, -188 265, -92 168 C -36 112, 5 76, 26 52 Z" fill="url(#wakeGradEdge)" />
      <!-- Foam ribbons -->
      <path d="M -16 32 Q -120 112, -260 212" fill="none" stroke="#FCFBF7" stroke-opacity="0.58" stroke-width="5" stroke-linecap="round"/>
      <path d="M -32 48 Q -150 135, -310 250" fill="none" stroke="#BCEDEA" stroke-opacity="0.45" stroke-width="3" stroke-linecap="round" stroke-dasharray="28 14 12 10"/>
      <path d="M 4 42 Q -95 128, -215 245" fill="none" stroke="#FCFBF7" stroke-opacity="0.42" stroke-width="3.5" stroke-linecap="round" stroke-dasharray="20 12 8 14"/>
      <path d="M -60 72 Q -180 160, -340 278" fill="none" stroke="#FFFFFF" stroke-opacity="0.28" stroke-width="2" stroke-linecap="round" stroke-dasharray="10 18"/>
    </g>

    <!-- Water shadow cast by yacht & tall spinnaker sail -->
    <path d="M -18 28 C 28 10, 105 -25, 162 -46 C 145 18, 92 64, 14 78 C -15 72, -28 52, -18 28 Z" fill="#021522" opacity="0.52" filter="url(#softBlur)"/>

    <!-- Sleek White Racing Yacht Hull (angled diagonally up-right ~ -32deg) -->
    <g transform="rotate(-32)">
      <!-- Hull deck & sheerline -->
      <path d="M -66 0 C -35 -18, 42 -20, 104 0 C 44 20, -35 18, -66 0 Z" fill="#FCFBF7" stroke="#D7E5EA" stroke-width="1.5"/>
      <!-- Cockpit recess -->
      <path d="M -46 0 C -32 -8, 12 -8, 28 0 C 12 8, -32 8, -46 0 Z" fill="#062F46" opacity="0.86"/>
      <path d="M -38 0 C -26 -5, 6 -5, 18 0 C 6 5, -26 5, -38 0 Z" fill="#087C83" opacity="0.55"/>
      <!-- Subtle deck trim line -->
      <path d="M 30 0 L 95 0" stroke="#087C83" stroke-width="2" stroke-linecap="round" opacity="0.7"/>
      <!-- Bow wave spray -->
      <path d="M 96 -2 C 110 -12, 118 -18, 126 -16 M 96 2 C 112 12, 120 18, 128 15" fill="none" stroke="#FFFFFF" stroke-width="2.5" stroke-opacity="0.75" stroke-linecap="round"/>
      <!-- Mast base -->
      <circle cx="24" cy="0" r="3.5" fill="#101C25"/>
    </g>

    <!-- Crisp White Foresail / Jib -->
    <path d="M 14 -14 C 52 -66, 92 -95, 118 -102 C 102 -66, 78 -34, 48 -18 Z" fill="url(#jibGrad)" stroke="#E3EFF2" stroke-width="1"/>

    <!-- Iconic Large Fluorescent Yellow-Green (#D7FB55) Triangular Racing Sail -->
    <path d="M -52 12 C -20 -66, 36 -142, 102 -184 C 114 -120, 96 -52, 46 -8 C 12 10, -24 18, -52 12 Z" fill="url(#sailGrad)" stroke="#EFFF9E" stroke-width="1.6"/>

    <!-- Sail panel batten seam lines & subtle wind-billow highlight -->
    <path d="M -30 -8 C 12 -32, 56 -56, 86 -72" fill="none" stroke="#062F46" stroke-opacity="0.22" stroke-width="1.3"/>
    <path d="M -6 -48 C 28 -74, 64 -100, 96 -122" fill="none" stroke="#062F46" stroke-opacity="0.20" stroke-width="1.3"/>
    <path d="M 28 -96 C 54 -116, 78 -134, 100 -150" fill="none" stroke="#062F46" stroke-opacity="0.18" stroke-width="1.2"/>
    <!-- Subtle compass north-tick mark near sail clew -->
    <path d="M 38 -62 L 46 -44 L 38 -32 L 30 -44 Z" fill="#062F46" opacity="0.18"/>
    <!-- Boom spar -->
    <line x1="-54" y1="12" x2="22" y2="-16" stroke="#101C25" stroke-width="3" stroke-linecap="round"/>
  </g>`;
}

async function generateHero(width: number, height: number, outFile: string, boatX: number, boatY: number, boatScale: number, seed: number) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">
    <defs>
      <radialGradient id="oceanBg" cx="76%" cy="32%" r="78%">
        <stop offset="0%" stop-color="#0C5D76"/>
        <stop offset="38%" stop-color="#073A54"/>
        <stop offset="76%" stop-color="#05283C"/>
        <stop offset="100%" stop-color="#031A29"/>
      </radialGradient>
      <linearGradient id="leftScrim" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#031927" stop-opacity="0.72"/>
        <stop offset="48%" stop-color="#042132" stop-opacity="0.48"/>
        <stop offset="75%" stop-color="#062F46" stop-opacity="0.06"/>
        <stop offset="100%" stop-color="#062F46" stop-opacity="0"/>
      </linearGradient>
      <linearGradient id="sailGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#EEFF8A"/>
        <stop offset="42%" stop-color="#D7FB55"/>
        <stop offset="82%" stop-color="#B8E032"/>
        <stop offset="100%" stop-color="#8EB41E"/>
      </linearGradient>
      <linearGradient id="jibGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#FFFFFF"/>
        <stop offset="70%" stop-color="#E4F2F5"/>
        <stop offset="100%" stop-color="#B8D4DC"/>
      </linearGradient>
      <linearGradient id="wakeGradMain" x1="100%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.88"/>
        <stop offset="35%" stop-color="#D5F3F5" stop-opacity="0.46"/>
        <stop offset="75%" stop-color="#79BFC9" stop-opacity="0.16"/>
        <stop offset="100%" stop-color="#062F46" stop-opacity="0"/>
      </linearGradient>
      <linearGradient id="wakeGradEdge" x1="100%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#FCFBF7" stop-opacity="0.65"/>
        <stop offset="50%" stop-color="#BCEDEA" stop-opacity="0.22"/>
        <stop offset="100%" stop-color="#062F46" stop-opacity="0"/>
      </linearGradient>
      <filter id="softBlur" x="-30%" y="-30%" width="160%" height="160%">
        <feGaussianBlur stdDeviation="10"/>
      </filter>
    </defs>
    <rect width="${width}" height="${height}" fill="url(#oceanBg)"/>
    ${generateOceanWaves(width, height, seed)}
    ${buildSailboatGroup(boatX, boatY, boatScale)}
    <rect width="${width}" height="${height}" fill="url(#leftScrim)"/>
  </svg>`;

  await sharp(Buffer.from(svg)).webp({ quality: 90 }).toFile(outFile);
  console.log(`Generated ${outFile} (${width}x${height})`);
}

async function main() {
  fs.mkdirSync('public/images', { recursive: true });
  await generateHero(1600, 900, 'public/images/hero-sailboat-desktop.webp', 1175, 455, 1.52, 3);
  await generateHero(780, 1040, 'public/images/hero-sailboat-mobile.webp', 525, 765, 1.05, 11);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
