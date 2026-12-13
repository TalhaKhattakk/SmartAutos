// Locally bundled, crisp SVG automotive spare parts artwork (zero broken external URLs)
// Covers all 12 marketplace categories and multiple viewing angles per product.

function encodeSvg(svg) {
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg.trim())}`;
}

export const PART_ARTWORK = {
  brakes: (variant = 0) =>
    encodeSvg(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" fill="none">
        <rect width="400" height="300" fill="#F3F7FB"/>
        <circle cx="200" cy="150" r="102" fill="#E2E8F0" stroke="#94A3B8" stroke-width="3"/>
        <circle cx="200" cy="150" r="88" fill="#CBD5E1" stroke="#64748B" stroke-width="2" stroke-dasharray="10 6"/>
        <circle cx="200" cy="150" r="46" fill="#475569" stroke="#334155" stroke-width="3"/>
        <circle cx="200" cy="150" r="18" fill="#F3F7FB" stroke="#64748B" stroke-width="2"/>
        <circle cx="174" cy="132" r="5" fill="#1E293B"/>
        <circle cx="226" cy="132" r="5" fill="#1E293B"/>
        <circle cx="174" cy="168" r="5" fill="#1E293B"/>
        <circle cx="226" cy="168" r="5" fill="#1E293B"/>
        <path d="M248 64 C298 86 318 140 296 198 L254 182 C268 144 256 112 230 98 Z" fill="${variant === 1 ? '#28566A' : '#B91C1C'}" stroke="#1E293B" stroke-width="2.5"/>
        <rect x="262" y="114" width="28" height="44" rx="5" fill="#334155"/>
        <text x="20" y="278" font-family="Inter, sans-serif" font-size="13" font-weight="600" fill="#475569">BRAKE ROTOR &amp; CERAMIC PADS</text>
      </svg>
    `),

  lighting: (variant = 0) =>
    encodeSvg(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" fill="none">
        <rect width="400" height="300" fill="#F3F7FB"/>
        <path d="M68 112 C95 76 190 70 296 92 C332 100 344 142 326 184 C308 214 226 226 116 210 C72 204 54 150 68 112 Z" fill="#1E293B" stroke="#0F172A" stroke-width="3"/>
        <path d="M84 120 C108 90 192 84 282 104 C312 110 322 142 308 174 C292 198 220 208 126 196 C88 190 74 150 84 120 Z" fill="#E8F1FA" stroke="#94A3B8" stroke-width="2"/>
        <circle cx="152" cy="148" r="32" fill="#FFFFFF" stroke="#28566A" stroke-width="4"/>
        <circle cx="152" cy="148" r="18" fill="${variant === 1 ? '#F59E0B' : '#38BDF8'}" opacity="0.85"/>
        <circle cx="242" cy="144" r="26" fill="#FFFFFF" stroke="#28566A" stroke-width="4"/>
        <circle cx="242" cy="144" r="13" fill="#BAE6FD"/>
        <path d="M98 184 L286 178" stroke="#38BDF8" stroke-width="5" stroke-linecap="round"/>
        <text x="20" y="278" font-family="Inter, sans-serif" font-size="13" font-weight="600" fill="#475569">LED HEADLIGHT ASSEMBLY</text>
      </svg>
    `),

  batteries: () =>
    encodeSvg(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" fill="none">
        <rect width="400" height="300" fill="#F3F7FB"/>
        <rect x="86" y="88" width="228" height="148" rx="10" fill="#1E293B" stroke="#0F172A" stroke-width="3"/>
        <rect x="78" y="76" width="244" height="24" rx="6" fill="#28566A" stroke="#1E4354" stroke-width="2"/>
        <rect x="112" y="56" width="24" height="20" rx="3" fill="#CBD5E1" stroke="#475569" stroke-width="2"/>
        <rect x="264" y="56" width="24" height="20" rx="3" fill="#CBD5E1" stroke="#475569" stroke-width="2"/>
        <circle cx="124" cy="56" r="10" fill="#DC2626"/>
        <circle cx="276" cy="56" r="10" fill="#334155"/>
        <rect x="112" y="122" width="176" height="82" rx="6" fill="#FFFFFF"/>
        <text x="132" y="152" font-family="Inter, sans-serif" font-size="18" font-weight="800" fill="#243447">12V 55Ah</text>
        <text x="132" y="176" font-family="Inter, sans-serif" font-size="12" font-weight="600" fill="#64748B">MAINTENANCE FREE</text>
        <path d="M254 140 L242 162 H256 L248 184 L268 158 H254 Z" fill="#D97706"/>
        <text x="20" y="278" font-family="Inter, sans-serif" font-size="13" font-weight="600" fill="#475569">AUTOMOTIVE AGM / MF BATTERY</text>
      </svg>
    `),

  filters: (variant = 0) =>
    encodeSvg(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" fill="none">
        <rect width="400" height="300" fill="#F3F7FB"/>
        ${
          variant === 1
            ? `<rect x="85" y="78" width="230" height="145" rx="8" fill="#1E293B" stroke="#0F172A" stroke-width="3"/>
               <rect x="98" y="92" width="204" height="117" rx="4" fill="#FEF3C7"/>
               <path d="M115 92 V209 M135 92 V209 M155 92 V209 M175 92 V209 M195 92 V209 M215 92 V209 M235 92 V209 M255 92 V209 M275 92 V209" stroke="#D97706" stroke-width="4"/>`
            : `<rect x="136" y="64" width="128" height="164" rx="14" fill="#28566A" stroke="#1E293B" stroke-width="3"/>
               <ellipse cx="200" cy="68" rx="64" ry="18" fill="#CBD5E1" stroke="#475569" stroke-width="2.5"/>
               <ellipse cx="200" cy="68" rx="22" ry="7" fill="#334155"/>
               <rect x="148" y="114" width="104" height="62" rx="4" fill="#FFFFFF"/>
               <text x="160" y="143" font-family="Inter, sans-serif" font-size="14" font-weight="700" fill="#243447">OEM FILTER</text>
               <text x="166" y="162" font-family="Inter, sans-serif" font-size="11" fill="#64748B">HIGH FLOW</text>`
        }
        <text x="20" y="278" font-family="Inter, sans-serif" font-size="13" font-weight="600" fill="#475569">OIL &amp; ENGINE AIR FILTRATION</text>
      </svg>
    `),

  cooling: () =>
    encodeSvg(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" fill="none">
        <rect width="400" height="300" fill="#F3F7FB"/>
        <rect x="74" y="64" width="252" height="168" rx="8" fill="#CBD5E1" stroke="#475569" stroke-width="3"/>
        <rect x="74" y="64" width="26" height="168" rx="4" fill="#1E293B"/>
        <rect x="300" y="64" width="26" height="168" rx="4" fill="#1E293B"/>
        <rect x="292" y="46" width="28" height="18" rx="3" fill="#94A3B8" stroke="#334155" stroke-width="2"/>
        <rect x="48" y="92" width="26" height="22" rx="4" fill="#334155"/>
        <rect x="326" y="182" width="26" height="22" rx="4" fill="#334155"/>
        <path d="M108 82 H292 M108 98 H292 M108 114 H292 M108 130 H292 M108 146 H292 M108 162 H292 M108 178 H292 M108 194 H292 M108 210 H292" stroke="#64748B" stroke-width="4"/>
        <text x="20" y="278" font-family="Inter, sans-serif" font-size="13" font-weight="600" fill="#475569">ALUMINUM CORE RADIATOR</text>
      </svg>
    `),

  electrical: (variant = 0) =>
    encodeSvg(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" fill="none">
        <rect width="400" height="300" fill="#F3F7FB"/>
        ${
          variant === 1
            ? `<rect x="184" y="48" width="32" height="58" rx="4" fill="#FFFFFF" stroke="#94A3B8" stroke-width="2.5"/>
               <rect x="174" y="106" width="52" height="36" rx="4" fill="#CBD5E1" stroke="#475569" stroke-width="2.5"/>
               <rect x="182" y="142" width="36" height="66" fill="#94A3B8" stroke="#334155" stroke-width="2"/>
               <path d="M182 156 H218 M182 170 H218 M182 184 H218 M182 198 H218" stroke="#334155" stroke-width="3"/>
               <path d="M196 208 V224 H214" stroke="#1E293B" stroke-width="5" stroke-linecap="round"/>
               <rect x="195" y="34" width="10" height="14" fill="#64748B"/>`
            : `<circle cx="196" cy="148" r="76" fill="#CBD5E1" stroke="#475569" stroke-width="3"/>
               <circle cx="196" cy="148" r="54" fill="#94A3B8" stroke="#334155" stroke-width="2"/>
               <circle cx="196" cy="148" r="24" fill="#1E293B"/>
               <circle cx="196" cy="148" r="10" fill="#E2E8F0"/>
               <rect x="268" y="116" width="44" height="64" rx="6" fill="#475569" stroke="#1E293B" stroke-width="2.5"/>
               <path d="M150 112 L176 132 M242 112 L216 132 M150 184 L176 164 M242 184 L216 164" stroke="#334155" stroke-width="6" stroke-linecap="round"/>`
        }
        <text x="20" y="278" font-family="Inter, sans-serif" font-size="13" font-weight="600" fill="#475569">${variant === 1 ? 'IRIDIUM SPARK PLUGS' : '90A OEM ALTERNATOR &amp; STATOR'}</text>
      </svg>
    `),

  suspension: () =>
    encodeSvg(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" fill="none">
        <rect width="400" height="300" fill="#F3F7FB"/>
        <rect x="172" y="42" width="56" height="16" rx="4" fill="#1E293B"/>
        <rect x="190" y="58" width="20" height="142" fill="#94A3B8" stroke="#475569" stroke-width="2"/>
        <rect x="182" y="138" width="36" height="84" rx="6" fill="#28566A" stroke="#1E293B" stroke-width="2.5"/>
        <circle cx="200" cy="236" r="16" fill="#334155" stroke="#1E293B" stroke-width="3"/>
        <circle cx="200" cy="236" r="6" fill="#F3F7FB"/>
        <path d="M162 72 L238 86 L162 100 L238 114 L162 128 L238 142 L162 156" stroke="#1E293B" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>
        <text x="20" y="278" font-family="Inter, sans-serif" font-size="13" font-weight="600" fill="#475569">GAS SHOCK ABSORBER &amp; STRUT</text>
      </svg>
    `),

  engine: () =>
    encodeSvg(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" fill="none">
        <rect width="400" height="300" fill="#F3F7FB"/>
        <rect x="136" y="64" width="128" height="106" rx="10" fill="#CBD5E1" stroke="#475569" stroke-width="3"/>
        <path d="M136 86 H264 M136 100 H264 M136 114 H264" stroke="#475569" stroke-width="4"/>
        <circle cx="200" cy="144" r="22" fill="#475569" stroke="#1E293B" stroke-width="3"/>
        <rect x="188" y="166" width="24" height="60" rx="4" fill="#94A3B8" stroke="#334155" stroke-width="2.5"/>
        <circle cx="200" cy="232" r="20" fill="#64748B" stroke="#1E293B" stroke-width="3"/>
        <circle cx="200" cy="232" r="9" fill="#F3F7FB"/>
        <text x="20" y="278" font-family="Inter, sans-serif" font-size="13" font-weight="600" fill="#475569">ENGINE PISTON &amp; TIMING ASSEMBLY</text>
      </svg>
    `),

  transmission: () =>
    encodeSvg(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" fill="none">
        <rect width="400" height="300" fill="#F3F7FB"/>
        <circle cx="200" cy="146" r="88" fill="#94A3B8" stroke="#334155" stroke-width="4" stroke-dasharray="14 8"/>
        <circle cx="200" cy="146" r="64" fill="#CBD5E1" stroke="#475569" stroke-width="3"/>
        <circle cx="200" cy="146" r="32" fill="#28566A" stroke="#1E293B" stroke-width="3"/>
        <circle cx="200" cy="146" r="14" fill="#F3F7FB" stroke="#1E293B" stroke-width="2"/>
        <text x="20" y="278" font-family="Inter, sans-serif" font-size="13" font-weight="600" fill="#475569">CLUTCH PLATE &amp; TRANSMISSION KIT</text>
      </svg>
    `),

  body: () =>
    encodeSvg(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" fill="none">
        <rect width="400" height="300" fill="#F3F7FB"/>
        <path d="M96 154 C96 102 152 72 246 72 C282 72 302 92 302 134 C302 178 274 202 222 202 H126 C106 202 96 182 96 154 Z" fill="#28566A" stroke="#1E293B" stroke-width="3"/>
        <path d="M114 152 C114 114 158 92 238 92 C268 92 284 106 284 134 C284 166 262 184 218 184 H134 C120 184 114 170 114 152 Z" fill="#BAE6FD" stroke="#64748B" stroke-width="2"/>
        <rect x="86" y="182" width="44" height="38" rx="6" fill="#334155" stroke="#1E293B" stroke-width="2"/>
        <text x="20" y="278" font-family="Inter, sans-serif" font-size="13" font-weight="600" fill="#475569">POWER SIDE MIRROR &amp; BODY TRIM</text>
      </svg>
    `),

  interior: () =>
    encodeSvg(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" fill="none">
        <rect width="400" height="300" fill="#F3F7FB"/>
        <circle cx="200" cy="148" r="88" fill="none" stroke="#1E293B" stroke-width="20"/>
        <circle cx="200" cy="148" r="88" fill="none" stroke="#334155" stroke-width="6"/>
        <circle cx="200" cy="148" r="28" fill="#28566A" stroke="#1E293B" stroke-width="3"/>
        <path d="M116 144 H172 M228 144 H284 M200 176 V232" stroke="#1E293B" stroke-width="14" stroke-linecap="round"/>
        <text x="20" y="278" font-family="Inter, sans-serif" font-size="13" font-weight="600" fill="#475569">CABIN &amp; STEERING CONTROLS</text>
      </svg>
    `),

  wheels: () =>
    encodeSvg(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" fill="none">
        <rect width="400" height="300" fill="#F3F7FB"/>
        <circle cx="200" cy="148" r="96" fill="#1E293B" stroke="#0F172A" stroke-width="4"/>
        <circle cx="200" cy="148" r="66" fill="#E2E8F0" stroke="#64748B" stroke-width="3"/>
        <circle cx="200" cy="148" r="20" fill="#28566A" stroke="#1E293B" stroke-width="3"/>
        <path d="M200 84 V128 M200 168 V212 M136 148 H180 M220 148 H264 M154 102 L185 133 M215 163 L246 194 M246 102 L215 133 M185 163 L154 194" stroke="#475569" stroke-width="8" stroke-linecap="round"/>
        <text x="20" y="278" font-family="Inter, sans-serif" font-size="13" font-weight="600" fill="#475569">ALLOY RIM &amp; PERFORMANCE TYRE</text>
      </svg>
    `),
};

export function getPartImageSet(categorySlug, count = 3) {
  const fn = PART_ARTWORK[categorySlug] || PART_ARTWORK.engine;
  return Array.from({ length: count }, (_, idx) => fn(idx));
}
