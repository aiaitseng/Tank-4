// 各國國旗向量繪製模組（純 JavaScript + 內嵌 SVG，確保離線與 GitHub Pages 零破圖）

export const COUNTRY_FLAGS = {
  USA: `<svg viewBox="0 0 36 24" aria-hidden="true" class="flag-svg">
    <rect width="36" height="24" fill="#B22234"/>
    <g fill="#FFFFFF">
      <rect y="1.85" width="36" height="1.85"/>
      <rect y="5.54" width="36" height="1.85"/>
      <rect y="9.23" width="36" height="1.85"/>
      <rect y="12.92" width="36" height="1.85"/>
      <rect y="16.62" width="36" height="1.85"/>
      <rect y="20.31" width="36" height="1.85"/>
    </g>
    <rect width="15.5" height="12.92" fill="#3C3B6E"/>
    <g fill="#FFFFFF">
      <circle cx="2.5" cy="2.3" r="0.65"/><circle cx="5.5" cy="2.3" r="0.65"/><circle cx="8.5" cy="2.3" r="0.65"/><circle cx="11.5" cy="2.3" r="0.65"/>
      <circle cx="4" cy="4.4" r="0.65"/><circle cx="7" cy="4.4" r="0.65"/><circle cx="10" cy="4.4" r="0.65"/><circle cx="13" cy="4.4" r="0.65"/>
      <circle cx="2.5" cy="6.5" r="0.65"/><circle cx="5.5" cy="6.5" r="0.65"/><circle cx="8.5" cy="6.5" r="0.65"/><circle cx="11.5" cy="6.5" r="0.65"/>
      <circle cx="4" cy="8.6" r="0.65"/><circle cx="7" cy="8.6" r="0.65"/><circle cx="10" cy="8.6" r="0.65"/><circle cx="13" cy="8.6" r="0.65"/>
      <circle cx="2.5" cy="10.7" r="0.65"/><circle cx="5.5" cy="10.7" r="0.65"/><circle cx="8.5" cy="10.7" r="0.65"/><circle cx="11.5" cy="10.7" r="0.65"/>
    </g>
  </svg>`,

  DEU: `<svg viewBox="0 0 36 24" aria-hidden="true" class="flag-svg">
    <rect width="36" height="8" fill="#111111"/>
    <rect y="8" width="36" height="8" fill="#DD0000"/>
    <rect y="16" width="36" height="8" fill="#FFCE00"/>
  </svg>`,

  RUS: `<svg viewBox="0 0 36 24" aria-hidden="true" class="flag-svg">
    <rect width="36" height="8" fill="#FFFFFF"/>
    <rect y="8" width="36" height="8" fill="#0039A6"/>
    <rect y="16" width="36" height="8" fill="#D52B1E"/>
  </svg>`,

  KOR: `<svg viewBox="0 0 36 24" aria-hidden="true" class="flag-svg">
    <rect width="36" height="24" fill="#FFFFFF"/>
    <g transform="translate(18,12) rotate(-33.7)">
      <path d="M-5.2,0 A5.2,5.2 0 0,1 5.2,0 A2.6,2.6 0 0,1 0,0 A2.6,2.6 0 0,0 -5.2,0 Z" fill="#CD2E3A"/>
      <path d="M-5.2,0 A5.2,5.2 0 0,0 5.2,0 A2.6,2.6 0 0,0 0,0 A2.6,2.6 0 0,1 -5.2,0 Z" fill="#0047A0"/>
    </g>
    <g stroke="#111111" stroke-width="1.15">
      <line x1="6.5" y1="7.5" x2="10.2" y2="3.8"/>
      <line x1="8.0" y1="9.0" x2="11.7" y2="5.3"/>
      <line x1="9.5" y1="10.5" x2="13.2" y2="6.8"/>
      <line x1="22.8" y1="17.2" x2="26.5" y2="13.5"/>
      <line x1="24.3" y1="18.7" x2="28.0" y2="15.0"/>
      <line x1="25.8" y1="20.2" x2="29.5" y2="16.5"/>
      <line x1="22.8" y1="6.8" x2="26.5" y2="10.5"/>
      <line x1="24.3" y1="5.3" x2="28.0" y2="9.0"/>
      <line x1="6.5" y1="16.5" x2="10.2" y2="20.2"/>
      <line x1="8.0" y1="15.0" x2="11.7" y2="18.7"/>
    </g>
  </svg>`,

  CHN: `<svg viewBox="0 0 36 24" aria-hidden="true" class="flag-svg">
    <rect width="36" height="24" fill="#DE2910"/>
    <polygon points="6,2.8 6.8,5.3 9.4,5.3 7.3,6.8 8.1,9.3 6,7.8 3.9,9.3 4.7,6.8 2.6,5.3 5.2,5.3" fill="#FFDE00"/>
    <g fill="#FFDE00">
      <circle cx="11.5" cy="2.8" r="0.85"/>
      <circle cx="13.4" cy="4.8" r="0.85"/>
      <circle cx="13.4" cy="7.5" r="0.85"/>
      <circle cx="11.5" cy="9.6" r="0.85"/>
    </g>
  </svg>`,

  ISR: `<svg viewBox="0 0 36 24" aria-hidden="true" class="flag-svg">
    <rect width="36" height="24" fill="#FFFFFF"/>
    <rect y="2.6" width="36" height="3.2" fill="#0038B8"/>
    <rect y="18.2" width="36" height="3.2" fill="#0038B8"/>
    <polygon points="18,7.2 21.8,13.8 14.2,13.8" fill="none" stroke="#0038B8" stroke-width="1.2"/>
    <polygon points="18,16.8 21.8,10.2 14.2,10.2" fill="none" stroke="#0038B8" stroke-width="1.2"/>
  </svg>`,

  GBR: `<svg viewBox="0 0 36 24" aria-hidden="true" class="flag-svg">
    <rect width="36" height="24" fill="#012169"/>
    <path d="M0,0 L36,24 M36,0 L0,24" stroke="#FFFFFF" stroke-width="4"/>
    <path d="M0,0 L36,24 M36,0 L0,24" stroke="#C8102E" stroke-width="2"/>
    <path d="M18,0 V24 M0,12 H36" stroke="#FFFFFF" stroke-width="6"/>
    <path d="M18,0 V24 M0,12 H36" stroke="#C8102E" stroke-width="3.6"/>
  </svg>`,

  FRA: `<svg viewBox="0 0 36 24" aria-hidden="true" class="flag-svg">
    <rect width="12" height="24" fill="#002395"/>
    <rect x="12" width="12" height="24" fill="#FFFFFF"/>
    <rect x="24" width="12" height="24" fill="#ED2939"/>
  </svg>`,

  JPN: `<svg viewBox="0 0 36 24" aria-hidden="true" class="flag-svg">
    <rect width="36" height="24" fill="#FFFFFF"/>
    <circle cx="18" cy="12" r="6.4" fill="#BC002D"/>
  </svg>`,

  TWN: `<svg viewBox="0 0 36 24" aria-hidden="true" class="flag-svg">
    <rect width="36" height="24" fill="#FE0000"/>
    <rect width="18" height="12" fill="#000095"/>
    <circle cx="9" cy="6" r="3.1" fill="#FFFFFF"/>
    <circle cx="9" cy="6" r="2.3" fill="#000095"/>
    <circle cx="9" cy="6" r="1.9" fill="#FFFFFF"/>
  </svg>`,

  UKR: `<svg viewBox="0 0 36 24" aria-hidden="true" class="flag-svg">
    <rect width="36" height="12" fill="#0057B7"/>
    <rect y="12" width="36" height="12" fill="#FFD700"/>
  </svg>`,

  ITA: `<svg viewBox="0 0 36 24" aria-hidden="true" class="flag-svg">
    <rect width="12" height="24" fill="#009246"/>
    <rect x="12" width="12" height="24" fill="#FFFFFF"/>
    <rect x="24" width="12" height="24" fill="#CE2B37"/>
  </svg>`,

  TUR: `<svg viewBox="0 0 36 24" aria-hidden="true" class="flag-svg">
    <rect width="36" height="24" fill="#E30A17"/>
    <circle cx="13.5" cy="12" r="5.5" fill="#FFFFFF"/>
    <circle cx="15.0" cy="12" r="4.4" fill="#E30A17"/>
    <polygon points="19.8,12 22.8,11.0 21.8,13.6 21.8,10.4 22.8,13.0" fill="#FFFFFF"/>
  </svg>`,

  IND: `<svg viewBox="0 0 36 24" aria-hidden="true" class="flag-svg">
    <rect width="36" height="8" fill="#FF9933"/>
    <rect y="8" width="36" height="8" fill="#FFFFFF"/>
    <rect y="16" width="36" height="8" fill="#138808"/>
    <circle cx="18" cy="12" r="3.1" fill="none" stroke="#000080" stroke-width="0.9"/>
    <circle cx="18" cy="12" r="0.8" fill="#000080"/>
  </svg>`
};

export function renderFlag(countryCode, isLarge = false) {
  const svg = COUNTRY_FLAGS[countryCode] || "";
  if (!isLarge) {
    return svg;
  }
  return svg.replace('class="flag-svg"', 'class="flag-svg flag-svg-lg"');
}
