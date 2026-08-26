import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const wallpapersDir = path.join(__dirname, '../public/wallpapers');
if (!fs.existsSync(wallpapersDir)) {
  fs.mkdirSync(wallpapersDir, { recursive: true });
}

// 10 Detailed SVG Wallpapers rendered at high quality
const wallpaperData = [
  {
    fileName: 'anime-electric.svg',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080" viewBox="0 0 1920 1080">
      <defs>
        <radialGradient id="bg" cx="50%" cy="40%" r="60%">
          <stop offset="0%" stop-color="#0F172A"/>
          <stop offset="60%" stop-color="#090D16"/>
          <stop offset="100%" stop-color="#020617"/>
        </radialGradient>
        <radialGradient id="glow" cx="40%" cy="35%" r="35%">
          <stop offset="0%" stop-color="#38BDF8" stop-opacity="0.8"/>
          <stop offset="50%" stop-color="#0284C7" stop-opacity="0.3"/>
          <stop offset="100%" stop-color="#000000" stop-opacity="0"/>
        </radialGradient>
        <filter id="blur">
          <feGaussianBlur stdDeviation="40" />
        </filter>
      </defs>
      <rect width="100%" height="100%" fill="url(#bg)"/>
      <circle cx="750" cy="400" r="450" fill="url(#glow)"/>
      <!-- Electric Sparks -->
      <path d="M700 100 L730 300 L680 320 L800 550 L750 580 L900 850" stroke="#7DD3FC" stroke-width="4" fill="none" opacity="0.8" filter="url(#blur)"/>
      <path d="M700 100 L730 300 L680 320 L800 550 L750 580 L900 850" stroke="#E0F2FE" stroke-width="2" fill="none"/>
      <path d="M1200 200 L1150 400 L1220 430 L1100 700" stroke="#38BDF8" stroke-width="3" fill="none" opacity="0.6"/>
      <!-- Anime Silhouette Silhouette -->
      <path d="M850 900 Q800 650 780 500 Q760 420 800 380 Q850 350 900 400 Q940 450 920 550 Q900 700 950 900 Z" fill="#030712" opacity="0.95"/>
      <!-- Glowing Eyes -->
      <circle cx="810" cy="410" r="4" fill="#38BDF8" filter="url(#blur)"/>
      <circle cx="810" cy="410" r="2" fill="#FFFFFF"/>
      <circle cx="840" cy="412" r="4" fill="#38BDF8" filter="url(#blur)"/>
      <circle cx="840" cy="412" r="2" fill="#FFFFFF"/>
    </svg>`
  },
  {
    fileName: 'anime-fire.svg',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080" viewBox="0 0 1920 1080">
      <defs>
        <radialGradient id="bg" cx="60%" cy="50%" r="70%">
          <stop offset="0%" stop-color="#451A03"/>
          <stop offset="40%" stop-color="#180500"/>
          <stop offset="100%" stop-color="#030712"/>
        </radialGradient>
        <radialGradient id="fireGlow" cx="65%" cy="45%" r="40%">
          <stop offset="0%" stop-color="#F97316" stop-opacity="0.9"/>
          <stop offset="60%" stop-color="#EF4444" stop-opacity="0.3"/>
          <stop offset="100%" stop-color="#000000" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <rect width="100%" height="100%" fill="url(#bg)"/>
      <circle cx="1250" cy="450" r="500" fill="url(#fireGlow)"/>
      <!-- Flame Swirls -->
      <path d="M1000 900 Q1200 600 1150 400 Q1100 250 1300 150 Q1250 400 1400 600 Z" fill="#F97316" opacity="0.4"/>
      <path d="M1100 900 Q1250 650 1200 480 Q1180 350 1320 280 Z" fill="#FBBF24" opacity="0.6"/>
      <!-- Ninja Silhouette -->
      <path d="M1200 900 Q1150 680 1130 520 Q1120 440 1160 400 Q1210 370 1250 420 Q1280 480 1260 580 Q1240 720 1280 900 Z" fill="#090503"/>
      <circle cx="1165" cy="425" r="3" fill="#FBBF24"/>
      <circle cx="1190" cy="427" r="3" fill="#FBBF24"/>
    </svg>`
  },
  {
    fileName: 'anime-neon-city.svg',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080" viewBox="0 0 1920 1080">
      <defs>
        <linearGradient id="sky" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#1E1B4B"/>
          <stop offset="40%" stop-color="#311042"/>
          <stop offset="80%" stop-color="#0F0919"/>
          <stop offset="100%" stop-color="#030712"/>
        </linearGradient>
      </defs>
      <rect width="100%" height="100%" fill="url(#sky)"/>
      <!-- Distant City Silhouette -->
      <rect x="200" y="450" width="120" height="630" fill="#0D0714"/>
      <rect x="350" y="380" width="160" height="700" fill="#120A1F"/>
      <rect x="530" y="520" width="90" height="560" fill="#0A0512"/>
      <rect x="640" y="300" width="180" height="780" fill="#150B24"/>
      <rect x="840" y="420" width="140" height="660" fill="#0D0714"/>
      <rect x="1000" y="350" width="200" height="730" fill="#180D2A"/>
      <!-- Neon Window Glows -->
      <rect x="660" y="340" width="20" height="40" fill="#EC4899" opacity="0.8"/>
      <rect x="700" y="400" width="20" height="80" fill="#06B6D4" opacity="0.8"/>
      <rect x="1030" y="380" width="30" height="30" fill="#A855F7" opacity="0.9"/>
      <rect x="1080" y="440" width="25" height="60" fill="#EC4899" opacity="0.7"/>
      <!-- Anime Rooftop Character Silhouette -->
      <path d="M400 480 L440 380 L460 480 Z" fill="#030712"/>
      <circle cx="440" cy="370" r="12" fill="#030712"/>
    </svg>`
  },
  {
    fileName: 'anime-crimson-moon.svg',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080" viewBox="0 0 1920 1080">
      <defs>
        <radialGradient id="bg" cx="50%" cy="40%" r="70%">
          <stop offset="0%" stop-color="#450A0A"/>
          <stop offset="50%" stop-color="#180202"/>
          <stop offset="100%" stop-color="#030712"/>
        </radialGradient>
      </defs>
      <rect width="100%" height="100%" fill="url(#bg)"/>
      <!-- Giant Crimson Blood Moon -->
      <circle cx="1300" cy="380" r="280" fill="#EF4444" opacity="0.85"/>
      <circle cx="1300" cy="380" r="275" fill="#DC2626"/>
      <!-- Torii Gate Silhouette -->
      <rect x="600" y="400" width="30" height="500" fill="#090101"/>
      <rect x="900" y="400" width="30" height="500" fill="#090101"/>
      <rect x="540" y="430" width="450" height="30" fill="#090101"/>
      <rect x="500" y="390" width="530" height="25" fill="#090101"/>
    </svg>`
  },
  {
    fileName: 'anime-cyber-samurai.svg',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080" viewBox="0 0 1920 1080">
      <defs>
        <radialGradient id="bg" cx="50%" cy="50%" r="65%">
          <stop offset="0%" stop-color="#1E1035"/>
          <stop offset="60%" stop-color="#0B0516"/>
          <stop offset="100%" stop-color="#020108"/>
        </radialGradient>
      </defs>
      <rect width="100%" height="100%" fill="url(#bg)"/>
      <!-- Cyan Katana Blade Line -->
      <line x1="300" y1="900" x2="1400" y2="200" stroke="#06B6D4" stroke-width="8" opacity="0.9"/>
      <line x1="300" y1="900" x2="1400" y2="200" stroke="#A5F3FC" stroke-width="3"/>
    </svg>`
  },
  {
    fileName: 'cyberpunk-skyline.svg',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080" viewBox="0 0 1920 1080">
      <defs>
        <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#090D16"/>
          <stop offset="50%" stop-color="#2E1065"/>
          <stop offset="100%" stop-color="#060913"/>
        </linearGradient>
      </defs>
      <rect width="100%" height="100%" fill="url(#bg)"/>
      <circle cx="960" cy="540" r="400" fill="#8B5CF6" opacity="0.15"/>
    </svg>`
  },
  {
    fileName: 'cyberpunk-rain.svg',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080" viewBox="0 0 1920 1080">
      <defs>
        <radialGradient id="bg" cx="40%" cy="60%" r="70%">
          <stop offset="0%" stop-color="#032D38"/>
          <stop offset="60%" stop-color="#06121E"/>
          <stop offset="100%" stop-color="#02060D"/>
        </radialGradient>
      </defs>
      <rect width="100%" height="100%" fill="url(#bg)"/>
      <line x1="400" y1="0" x2="350" y2="1080" stroke="#06B6D4" stroke-width="1.5" opacity="0.3"/>
      <line x1="800" y1="0" x2="750" y2="1080" stroke="#06B6D4" stroke-width="1" opacity="0.2"/>
      <line x1="1200" y1="0" x2="1150" y2="1080" stroke="#EC4899" stroke-width="1.5" opacity="0.3"/>
      <line x1="1600" y1="0" x2="1550" y2="1080" stroke="#38BDF8" stroke-width="1" opacity="0.2"/>
    </svg>`
  },
  {
    fileName: 'obsidian-abyss.svg',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080" viewBox="0 0 1920 1080">
      <defs>
        <radialGradient id="bg" cx="50%" cy="50%" r="70%">
          <stop offset="0%" stop-color="#111827"/>
          <stop offset="70%" stop-color="#080C14"/>
          <stop offset="100%" stop-color="#030712"/>
        </radialGradient>
      </defs>
      <rect width="100%" height="100%" fill="url(#bg)"/>
      <circle cx="500" cy="300" r="3" fill="#FFFFFF" opacity="0.6"/>
      <circle cx="1400" cy="200" r="2" fill="#FFFFFF" opacity="0.8"/>
      <circle cx="1100" cy="800" r="3" fill="#FFFFFF" opacity="0.5"/>
      <circle cx="300" cy="750" r="2" fill="#FFFFFF" opacity="0.7"/>
    </svg>`
  },
  {
    fileName: 'violet-nebula.svg',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080" viewBox="0 0 1920 1080">
      <defs>
        <radialGradient id="bg" cx="30%" cy="30%" r="75%">
          <stop offset="0%" stop-color="#4C1D95"/>
          <stop offset="40%" stop-color="#1E1B4B"/>
          <stop offset="100%" stop-color="#030712"/>
        </radialGradient>
      </defs>
      <rect width="100%" height="100%" fill="url(#bg)"/>
      <ellipse cx="600" cy="400" rx="400" ry="250" fill="#8B5CF6" opacity="0.25"/>
    </svg>`
  },
  {
    fileName: 'cinematic-night.svg',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080" viewBox="0 0 1920 1080">
      <defs>
        <linearGradient id="bg" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#0B132B"/>
          <stop offset="50%" stop-color="#1C2541"/>
          <stop offset="100%" stop-color="#0B132B"/>
        </linearGradient>
      </defs>
      <rect width="100%" height="100%" fill="url(#bg)"/>
      <circle cx="1500" cy="300" r="120" fill="#E2E8F0" opacity="0.9"/>
      <circle cx="1500" cy="300" r="160" fill="#38BDF8" opacity="0.15"/>
    </svg>`
  }
];

wallpaperData.forEach((wp) => {
  fs.writeFileSync(path.join(wallpapersDir, wp.fileName), wp.svg);
});

console.log('Successfully generated 10 local SVG wallpapers in public/wallpapers/!');
