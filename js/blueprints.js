// 戰車側面技術藍圖 SVG 繪製模組（純 JavaScript）
// 為所有機體提供軍事工業級別之側面幾何線圖，無任何外部圖床依賴

const SILHOUETTE_PATHS = {
  abrams: {
    turret: "M 135 128 L 165 92 L 265 92 L 285 112 L 285 128 Z",
    gun: "M 278 106 L 446 106 L 446 112 L 278 112 Z M 345 104 L 385 104 L 385 114 L 345 114 Z",
    optics: "M 192 84 H 215 V 92 H 192 Z M 228 82 H 242 V 92 H 228 Z",
    hull: "M 68 128 H 322 L 352 146 L 340 156 H 68 Z"
  },
  leopard: {
    turret: "M 122 128 L 122 95 L 252 95 L 298 116 L 268 128 Z",
    gun: "M 288 107 L 456 107 L 456 113 L 288 113 Z M 355 105 L 392 105 L 392 115 L 355 115 Z",
    optics: "M 198 85 H 222 V 95 H 198 Z M 234 88 H 248 V 95 H 234 Z",
    hull: "M 64 128 H 330 L 354 148 L 342 157 H 64 Z"
  },
  eastern: {
    turret: "M 150 128 L 172 99 L 268 99 L 292 116 L 280 128 Z",
    gun: "M 286 108 L 454 108 L 454 114 L 286 114 Z M 350 106 L 388 106 L 388 116 L 350 116 Z",
    optics: "M 188 86 H 212 V 99 H 188 Z M 225 89 H 242 V 99 H 225 Z",
    hull: "M 74 128 H 325 L 348 148 L 336 157 H 74 Z"
  },
  merkava: {
    turret: "M 102 128 L 124 94 L 236 94 L 284 114 L 246 128 Z",
    gun: "M 272 106 L 444 106 L 444 112 L 272 112 Z M 338 104 L 376 104 L 376 114 L 338 114 Z",
    optics: "M 155 84 H 186 V 94 H 155 Z M 196 86 H 214 V 94 H 196 Z",
    hull: "M 64 128 H 334 L 356 149 L 342 158 H 64 Z"
  },
  challenger: {
    turret: "M 124 128 L 136 92 L 260 92 L 296 113 L 276 128 Z",
    gun: "M 284 106 L 452 106 L 452 112 L 284 112 Z M 354 104 L 388 104 L 388 114 L 354 114 Z",
    optics: "M 192 82 H 216 V 92 H 192 Z M 230 85 H 245 V 92 H 230 Z",
    hull: "M 66 128 H 328 L 350 148 L 338 158 H 66 Z"
  },
  compact: {
    turret: "M 134 128 L 146 96 L 264 96 L 296 114 L 278 128 Z",
    gun: "M 285 107 L 442 107 L 442 113 L 285 113 Z M 346 105 L 378 105 L 378 115 L 346 115 Z",
    optics: "M 188 85 H 212 V 96 H 188 Z M 228 87 H 244 V 96 H 228 Z",
    hull: "M 76 128 H 318 L 340 147 L 328 156 H 76 Z"
  }
};

export function renderTankBlueprint(tank) {
  const shape = SILHOUETTE_PATHS[tank.silhouetteType] || SILHOUETTE_PATHS.leopard;
  const wheelCount = tank.roadWheels || 7;
  const startX = 95;
  const endX = 315;
  const step = (endX - startX) / (wheelCount - 1);

  let wheelsSvg = "";
  for (let i = 0; i < wheelCount; i++) {
    const cx = Math.round(startX + i * step);
    wheelsSvg += `<circle cx="${cx}" cy="166" r="13" fill="none" stroke="currentColor" stroke-width="1.5"/>`;
    wheelsSvg += `<circle cx="${cx}" cy="166" r="4" fill="none" stroke="currentColor" stroke-width="1.2"/>`;
  }

  return `
    <div class="blueprint-frame" role="img" aria-label="${tank.name} 側面技術藍圖">
      <div class="blueprint-meta-row">
        <span>PLATE · ${tank.code}</span>
        <span>${tank.gunCaliber} · ${tank.weightTons} t</span>
      </div>
      <svg viewBox="0 0 480 215" xmlns="http://www.w3.org/2000/svg" style="color: var(--blueprint-stroke);">
        <!-- 參考基準線與比例尺 -->
        <line x1="36" y1="184" x2="452" y2="184" stroke="currentColor" stroke-opacity="0.35" stroke-width="1" stroke-dasharray="4 4"/>
        <line x1="64" y1="196" x2="352" y2="196" stroke="currentColor" stroke-opacity="0.5" stroke-width="1"/>
        <line x1="64" y1="192" x2="64" y2="200" stroke="currentColor" stroke-opacity="0.5" stroke-width="1"/>
        <line x1="352" y1="192" x2="352" y2="200" stroke="currentColor" stroke-opacity="0.5" stroke-width="1"/>
        <text x="208" y="209" text-anchor="middle" fill="currentColor" fill-opacity="0.7" font-family="JetBrains Mono, monospace" font-size="9">CHASSIS PROFILE // ${tank.lengthMeters} m</text>

        <!-- 砲塔與主砲 -->
        <path d="${shape.turret}" fill="currentColor" fill-opacity="0.08" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round"/>
        <path d="${shape.gun}" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>
        <path d="${shape.optics}" fill="none" stroke="currentColor" stroke-width="1.4"/>

        <!-- 車體與側裙甲 -->
        <path d="${shape.hull}" fill="currentColor" fill-opacity="0.08" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round"/>
        <line x1="78" y1="142" x2="326" y2="142" stroke="currentColor" stroke-opacity="0.45" stroke-width="1.1"/>

        <!-- 履帶外框與負重輪 -->
        <rect x="74" y="151" width="262" height="31" rx="14" fill="none" stroke="currentColor" stroke-width="1.6"/>
        <circle cx="83" cy="158" r="7" fill="none" stroke="currentColor" stroke-width="1.3"/>
        <circle cx="327" cy="158" r="8" fill="none" stroke="currentColor" stroke-width="1.3"/>
        ${wheelsSvg}
      </svg>
      <div class="blueprint-meta-row">
        <span>CREW: ${tank.crew}</span>
        <span>MAX SPEED: ${tank.speedKmh} km/h</span>
      </div>
    </div>
  `;
}
