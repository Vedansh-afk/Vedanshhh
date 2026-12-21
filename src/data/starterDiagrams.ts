import type { StudyDiagram } from '../types';

const PLANT_CELL_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500" width="800" height="500">
  <g id="layer-backdrop" data-layer-name="Background Mat">
    <rect x="0" y="0" width="800" height="500" fill="#F8FAFC" />
    <text x="40" y="42" font-family="Plus Jakarta Sans, sans-serif" font-size="20" font-weight="700" fill="#0F172A">Plant Cell Cross-Section</text>
  </g>
  <g id="layer-cell-wall" data-layer-name="Cell Wall &amp; Membrane">
    <rect x="190" y="88" width="420" height="330" rx="48" fill="#BBF7D0" stroke="#15803D" stroke-width="10" />
    <rect x="210" y="108" width="380" height="290" rx="36" fill="#ECFDF5" stroke="#059669" stroke-width="3" />
  </g>
  <g id="layer-organelles" data-layer-name="Organelles &amp; Vacuole">
    <path d="M 330 175 C 330 135, 535 135, 540 245 C 545 345, 365 360, 340 290 C 325 250, 330 215, 330 175 Z" fill="#BAE6FD" stroke="#0284C7" stroke-width="3" />
    <circle cx="285" cy="220" r="46" fill="#C7D2FE" stroke="#4338CA" stroke-width="3" />
    <circle cx="285" cy="220" r="18" fill="#6366F1" stroke="#312E81" stroke-width="2" />
    <ellipse cx="275" cy="145" rx="28" ry="14" transform="rotate(-14 275 145)" fill="#22C55E" stroke="#166534" stroke-width="2" />
    <ellipse cx="275" cy="340" rx="30" ry="14" transform="rotate(12 275 340)" fill="#22C55E" stroke="#166534" stroke-width="2" />
    <ellipse cx="520" cy="355" rx="26" ry="13" transform="rotate(-22 520 355)" fill="#22C55E" stroke="#166534" stroke-width="2" />
    <ellipse cx="385" cy="360" rx="22" ry="10" transform="rotate(8 385 360)" fill="#FDBA74" stroke="#C2410C" stroke-width="2" />
  </g>
  <g id="layer-connectors" data-layer-name="Pointer Lines">
    <line x1="125" y1="126" x2="205" y2="126" stroke="#475569" stroke-width="1.8" stroke-dasharray="4 3" />
    <line x1="115" y1="220" x2="239" y2="220" stroke="#475569" stroke-width="1.8" stroke-dasharray="4 3" />
    <line x1="125" y1="340" x2="245" y2="340" stroke="#475569" stroke-width="1.8" stroke-dasharray="4 3" />
    <line x1="650" y1="210" x2="520" y2="210" stroke="#475569" stroke-width="1.8" stroke-dasharray="4 3" />
    <line x1="650" y1="295" x2="575" y2="295" stroke="#475569" stroke-width="1.8" stroke-dasharray="4 3" />
    <line x1="645" y1="382" x2="405" y2="365" stroke="#475569" stroke-width="1.8" stroke-dasharray="4 3" />
  </g>
  <g id="layer-labels" data-layer-name="Part Labels">
    <text x="38" y="131" font-family="DM Sans, sans-serif" font-size="14" font-weight="600" fill="#0F172A">Cell Wall</text>
    <text x="38" y="225" font-family="DM Sans, sans-serif" font-size="14" font-weight="600" fill="#0F172A">Nucleus</text>
    <text x="38" y="345" font-family="DM Sans, sans-serif" font-size="14" font-weight="600" fill="#0F172A">Chloroplast</text>
    <text x="658" y="215" font-family="DM Sans, sans-serif" font-size="14" font-weight="600" fill="#0F172A">Central Vacuole</text>
    <text x="658" y="300" font-family="DM Sans, sans-serif" font-size="14" font-weight="600" fill="#0F172A">Cytoplasm</text>
    <text x="652" y="387" font-family="DM Sans, sans-serif" font-size="14" font-weight="600" fill="#0F172A">Mitochondria</text>
  </g>
</svg>`;

const WATER_CYCLE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500" width="800" height="500">
  <g id="layer-backdrop" data-layer-name="Sky &amp; Horizon">
    <rect x="0" y="0" width="800" height="500" fill="#F0F9FF" />
    <circle cx="115" cy="110" r="46" fill="#FDE047" stroke="#EAB308" stroke-width="3" />
    <text x="40" y="42" font-family="Plus Jakarta Sans, sans-serif" font-size="20" font-weight="700" fill="#0F172A">The Water Cycle</text>
  </g>
  <g id="layer-terrain" data-layer-name="Mountains &amp; Ocean">
    <polygon points="430,390 545,190 660,390" fill="#CBD5E1" stroke="#64748B" stroke-width="2" />
    <polygon points="565,390 675,215 795,390" fill="#94A3B8" stroke="#475569" stroke-width="2" />
    <polygon points="517,240 545,190 573,240 555,228 545,242 532,228" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="1" />
    <rect x="0" y="370" width="800" height="130" fill="#38BDF8" stroke="#0284C7" stroke-width="2" />
    <path d="M 355 370 Q 430 330, 500 370 L 800 370 L 800 415 L 400 415 Z" fill="#86EFAC" stroke="#16A34A" stroke-width="2" />
  </g>
  <g id="layer-clouds" data-layer-name="Clouds &amp; Rain">
    <path d="M 300 135 C 280 135, 270 110, 295 100 C 305 75, 345 70, 365 92 C 395 78, 430 98, 425 122 C 445 128, 438 152, 412 152 L 300 152 Z" fill="#FFFFFF" stroke="#64748B" stroke-width="2.5" />
    <path d="M 520 130 C 500 130, 492 108, 515 98 C 525 76, 565 72, 582 94 C 608 82, 642 98, 636 122 C 654 128, 648 148, 622 148 L 520 148 Z" fill="#E2E8F0" stroke="#475569" stroke-width="2.5" />
    <line x1="540" y1="162" x2="528" y2="195" stroke="#0284C7" stroke-width="3" stroke-linecap="round" />
    <line x1="572" y1="162" x2="560" y2="195" stroke="#0284C7" stroke-width="3" stroke-linecap="round" />
    <line x1="604" y1="162" x2="592" y2="195" stroke="#0284C7" stroke-width="3" stroke-linecap="round" />
  </g>
  <g id="layer-arrows" data-layer-name="Cycle Arrows">
    <path d="M 165 345 Q 150 250, 235 160" fill="none" stroke="#EA580C" stroke-width="4" stroke-dasharray="7 5" />
    <polygon points="242,152 224,157 235,169" fill="#EA580C" />
    <path d="M 442 120 L 490 120" fill="none" stroke="#2563EB" stroke-width="4" />
    <polygon points="498,120 482,112 482,128" fill="#2563EB" />
    <path d="M 520 265 Q 485 335, 360 390" fill="none" stroke="#0284C7" stroke-width="4" />
    <polygon points="350,394 368,395 362,380" fill="#0284C7" />
  </g>
  <g id="layer-labels" data-layer-name="Stage Labels">
    <text x="68" y="190" font-family="DM Sans, sans-serif" font-size="14" font-weight="600" fill="#9A3412">Solar Energy</text>
    <text x="80" y="290" font-family="DM Sans, sans-serif" font-size="15" font-weight="700" fill="#C2410C">Evaporation</text>
    <text x="310" y="64" font-family="DM Sans, sans-serif" font-size="15" font-weight="700" fill="#1D4ED8">Condensation</text>
    <text x="646" y="114" font-family="DM Sans, sans-serif" font-size="15" font-weight="700" fill="#0369A1">Precipitation</text>
    <text x="415" y="328" font-family="DM Sans, sans-serif" font-size="14" font-weight="700" fill="#0F172A">Surface Runoff</text>
    <text x="140" y="445" font-family="DM Sans, sans-serif" font-size="15" font-weight="700" fill="#FFFFFF">Collection (Ocean)</text>
  </g>
</svg>`;

const ANGLES_TRANSVERSAL_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500" width="800" height="500">
  <g id="layer-backdrop" data-layer-name="Grid Background">
    <rect x="0" y="0" width="800" height="500" fill="#F8FAFC" />
    <text x="40" y="42" font-family="Plus Jakarta Sans, sans-serif" font-size="20" font-weight="700" fill="#0F172A">Parallel Lines &amp; Transversal Angles</text>
  </g>
  <g id="layer-parallel-lines" data-layer-name="Parallel Lines">
    <line x1="110" y1="185" x2="690" y2="185" stroke="#1E293B" stroke-width="4" stroke-linecap="round" />
    <line x1="110" y1="335" x2="690" y2="335" stroke="#1E293B" stroke-width="4" stroke-linecap="round" />
    <polyline points="200,175 215,185 200,195" fill="none" stroke="#4F46E5" stroke-width="3" />
    <polyline points="200,325 215,335 200,345" fill="none" stroke="#4F46E5" stroke-width="3" />
  </g>
  <g id="layer-transversal" data-layer-name="Transversal Line">
    <line x1="280" y1="450" x2="540" y2="75" stroke="#2563EB" stroke-width="4" stroke-linecap="round" />
  </g>
  <g id="layer-angle-arcs" data-layer-name="Angle Highlights">
    <path d="M 464 185 L 504 185 A 40 40 0 0 0 487 152 Z" fill="#C7D2FE" stroke="#4F46E5" stroke-width="2" />
    <path d="M 360 335 L 400 335 A 40 40 0 0 0 383 302 Z" fill="#C7D2FE" stroke="#4F46E5" stroke-width="2" />
    <path d="M 464 185 L 424 185 A 40 40 0 0 0 441 218 Z" fill="#FDE68A" stroke="#D97706" stroke-width="2" />
    <path d="M 360 335 L 320 335 A 40 40 0 0 1 337 302 Z" fill="#BBF7D0" stroke="#059669" stroke-width="2" />
  </g>
  <g id="layer-labels" data-layer-name="Angle Labels">
    <text x="515" y="162" font-family="DM Sans, sans-serif" font-size="14" font-weight="700" fill="#3730A3">Angle 1 (Corresponding)</text>
    <text x="415" y="318" font-family="DM Sans, sans-serif" font-size="14" font-weight="700" fill="#3730A3">Angle 2 (Corresponding)</text>
    <text x="295" y="226" font-family="DM Sans, sans-serif" font-size="14" font-weight="700" fill="#B45309">Alternate Interior</text>
    <text x="550" y="96" font-family="DM Sans, sans-serif" font-size="14" font-weight="700" fill="#1D4ED8">Transversal (t)</text>
    <text x="698" y="190" font-family="DM Sans, sans-serif" font-size="14" font-weight="600" fill="#0F172A">Line l</text>
    <text x="698" y="340" font-family="DM Sans, sans-serif" font-size="14" font-weight="600" fill="#0F172A">Line m</text>
  </g>
</svg>`;

const FLOWER_PARTS_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500" width="800" height="500">
  <g id="layer-backdrop" data-layer-name="Background">
    <rect x="0" y="0" width="800" height="500" fill="#FFFBEB" />
    <text x="40" y="42" font-family="Plus Jakarta Sans, sans-serif" font-size="20" font-weight="700" fill="#0F172A">Parts of a Complete Flower</text>
  </g>
  <g id="layer-stem-sepals" data-layer-name="Stem &amp; Sepals">
    <rect x="388" y="310" width="24" height="150" rx="8" fill="#16A34A" stroke="#14532D" stroke-width="2" />
    <path d="M 388 330 C 315 310, 290 355, 325 365 C 355 370, 385 348, 392 335 Z" fill="#22C55E" stroke="#15803D" stroke-width="2.5" />
    <path d="M 412 330 C 485 310, 510 355, 475 365 C 445 370, 415 348, 408 335 Z" fill="#22C55E" stroke="#15803D" stroke-width="2.5" />
  </g>
  <g id="layer-petals" data-layer-name="Petals">
    <ellipse cx="305" cy="215" rx="82" ry="44" transform="rotate(-24 305 215)" fill="#FDA4AF" stroke="#E11D48" stroke-width="2.5" />
    <ellipse cx="495" cy="215" rx="82" ry="44" transform="rotate(24 495 215)" fill="#FDA4AF" stroke="#E11D48" stroke-width="2.5" />
    <ellipse cx="345" cy="145" rx="46" ry="72" transform="rotate(-18 345 145)" fill="#FECDD3" stroke="#E11D48" stroke-width="2.5" />
    <ellipse cx="455" cy="145" rx="46" ry="72" transform="rotate(18 455 145)" fill="#FECDD3" stroke="#E11D48" stroke-width="2.5" />
  </g>
  <g id="layer-reproductive" data-layer-name="Pistil &amp; Stamen">
    <path d="M 378 308 Q 375 245, 392 225 L 392 140 L 408 140 L 408 225 Q 425 245, 422 308 Q 400 325, 378 308 Z" fill="#86EFAC" stroke="#15803D" stroke-width="2.5" />
    <ellipse cx="400" cy="132" rx="22" ry="12" fill="#4ADE80" stroke="#15803D" stroke-width="2.5" />
    <circle cx="400" cy="280" r="14" fill="#FEF08A" stroke="#CA8A04" stroke-width="2" />
    <line x1="365" y1="265" x2="320" y2="165" stroke="#B45309" stroke-width="3" />
    <ellipse cx="318" cy="160" rx="14" ry="8" transform="rotate(-25 318 160)" fill="#F59E0B" stroke="#92400E" stroke-width="2" />
    <line x1="435" y1="265" x2="480" y2="165" stroke="#B45309" stroke-width="3" />
    <ellipse cx="482" cy="160" rx="14" ry="8" transform="rotate(25 482 160)" fill="#F59E0B" stroke="#92400E" stroke-width="2" />
  </g>
  <g id="layer-labels" data-layer-name="Flower Labels">
    <line x1="150" y1="155" x2="305" y2="155" stroke="#475569" stroke-width="1.6" stroke-dasharray="4 3" />
    <line x1="150" y1="215" x2="255" y2="215" stroke="#475569" stroke-width="1.6" stroke-dasharray="4 3" />
    <line x1="150" y1="350" x2="320" y2="350" stroke="#475569" stroke-width="1.6" stroke-dasharray="4 3" />
    <line x1="620" y1="132" x2="422" y2="132" stroke="#475569" stroke-width="1.6" stroke-dasharray="4 3" />
    <line x1="620" y1="205" x2="408" y2="205" stroke="#475569" stroke-width="1.6" stroke-dasharray="4 3" />
    <line x1="620" y1="280" x2="414" y2="280" stroke="#475569" stroke-width="1.6" stroke-dasharray="4 3" />
    <text x="68" y="160" font-family="DM Sans, sans-serif" font-size="14" font-weight="600" fill="#92400E">Anther</text>
    <text x="68" y="220" font-family="DM Sans, sans-serif" font-size="14" font-weight="600" fill="#BE123C">Petal</text>
    <text x="68" y="355" font-family="DM Sans, sans-serif" font-size="14" font-weight="600" fill="#15803D">Sepal</text>
    <text x="628" y="137" font-family="DM Sans, sans-serif" font-size="14" font-weight="600" fill="#0F172A">Stigma</text>
    <text x="628" y="210" font-family="DM Sans, sans-serif" font-size="14" font-weight="600" fill="#0F172A">Style</text>
    <text x="628" y="285" font-family="DM Sans, sans-serif" font-size="14" font-weight="600" fill="#0F172A">Ovary &amp; Ovule</text>
  </g>
</svg>`;

const FRACTIONS_BAR_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500" width="800" height="500">
  <g id="layer-backdrop" data-layer-name="Canvas">
    <rect x="0" y="0" width="800" height="500" fill="#F8FAFC" />
    <text x="40" y="42" font-family="Plus Jakarta Sans, sans-serif" font-size="20" font-weight="700" fill="#0F172A">Comparing Quantities: Fractions &amp; Percentages</text>
  </g>
  <g id="layer-whole-bar" data-layer-name="100% Whole Bar">
    <rect x="110" y="100" width="580" height="60" rx="10" fill="#E0E7FF" stroke="#4F46E5" stroke-width="2.5" />
  </g>
  <g id="layer-halves" data-layer-name="Halves (50%)">
    <rect x="110" y="190" width="290" height="60" rx="8" fill="#BFDBFE" stroke="#2563EB" stroke-width="2.5" />
    <rect x="400" y="190" width="290" height="60" rx="8" fill="#DBEAFE" stroke="#2563EB" stroke-width="2.5" />
  </g>
  <g id="layer-quarters" data-layer-name="Quarters (25%)">
    <rect x="110" y="280" width="145" height="60" rx="8" fill="#A7F3D0" stroke="#059669" stroke-width="2.5" />
    <rect x="255" y="280" width="145" height="60" rx="8" fill="#D1FAE5" stroke="#059669" stroke-width="2.5" />
    <rect x="400" y="280" width="145" height="60" rx="8" fill="#A7F3D0" stroke="#059669" stroke-width="2.5" />
    <rect x="545" y="280" width="145" height="60" rx="8" fill="#D1FAE5" stroke="#059669" stroke-width="2.5" />
  </g>
  <g id="layer-fifths" data-layer-name="Fifths (20%)">
    <rect x="110" y="370" width="116" height="60" rx="8" fill="#FDE68A" stroke="#D97706" stroke-width="2.5" />
    <rect x="226" y="370" width="116" height="60" rx="8" fill="#FEF3C7" stroke="#D97706" stroke-width="2.5" />
    <rect x="342" y="370" width="116" height="60" rx="8" fill="#FDE68A" stroke="#D97706" stroke-width="2.5" />
    <rect x="458" y="370" width="116" height="60" rx="8" fill="#FEF3C7" stroke="#D97706" stroke-width="2.5" />
    <rect x="574" y="370" width="116" height="60" rx="8" fill="#FDE68A" stroke="#D97706" stroke-width="2.5" />
  </g>
  <g id="layer-labels" data-layer-name="Value Labels">
    <text x="360" y="136" font-family="IBM Plex Mono, monospace" font-size="16" font-weight="600" fill="#312E81">1 = 100%</text>
    <text x="218" y="226" font-family="IBM Plex Mono, monospace" font-size="15" font-weight="600" fill="#1E40AF">1/2 = 50%</text>
    <text x="508" y="226" font-family="IBM Plex Mono, monospace" font-size="15" font-weight="600" fill="#1E40AF">1/2 = 50%</text>
    <text x="148" y="316" font-family="IBM Plex Mono, monospace" font-size="14" font-weight="600" fill="#065F46">1/4 (25%)</text>
    <text x="293" y="316" font-family="IBM Plex Mono, monospace" font-size="14" font-weight="600" fill="#065F46">1/4 (25%)</text>
    <text x="438" y="316" font-family="IBM Plex Mono, monospace" font-size="14" font-weight="600" fill="#065F46">1/4 (25%)</text>
    <text x="583" y="316" font-family="IBM Plex Mono, monospace" font-size="14" font-weight="600" fill="#065F46">1/4 (25%)</text>
    <text x="134" y="406" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="600" fill="#92400E">1/5 = 20%</text>
    <text x="250" y="406" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="600" fill="#92400E">1/5 = 20%</text>
    <text x="366" y="406" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="600" fill="#92400E">1/5 = 20%</text>
    <text x="482" y="406" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="600" fill="#92400E">1/5 = 20%</text>
    <text x="598" y="406" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="600" fill="#92400E">1/5 = 20%</text>
  </g>
</svg>`;

const STATE_GOVT_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500" width="800" height="500">
  <g id="layer-backdrop" data-layer-name="Background">
    <rect x="0" y="0" width="800" height="500" fill="#F0FDFA" />
    <text x="40" y="42" font-family="Plus Jakarta Sans, sans-serif" font-size="20" font-weight="700" fill="#0F172A">How a State Government Works</text>
  </g>
  <g id="layer-branches" data-layer-name="Three Branch Boxes">
    <rect x="70" y="185" width="195" height="165" rx="16" fill="#CCFBF1" stroke="#0D9488" stroke-width="2.5" />
    <rect x="302" y="185" width="195" height="165" rx="16" fill="#DBEAFE" stroke="#2563EB" stroke-width="2.5" />
    <rect x="535" y="185" width="195" height="165" rx="16" fill="#FDE68A" stroke="#D97706" stroke-width="2.5" />
    <rect x="260" y="80" width="280" height="58" rx="14" fill="#FFFFFF" stroke="#0F172A" stroke-width="2.5" />
  </g>
  <g id="layer-arrows" data-layer-name="Relationship Arrows">
    <line x1="335" y1="138" x2="175" y2="185" stroke="#475569" stroke-width="2.5" />
    <line x1="400" y1="138" x2="400" y2="185" stroke="#475569" stroke-width="2.5" />
    <line x1="465" y1="138" x2="625" y2="185" stroke="#475569" stroke-width="2.5" />
    <rect x="195" y="395" width="410" height="56" rx="12" fill="#FFFFFF" stroke="#64748B" stroke-width="2" />
    <line x1="168" y1="350" x2="290" y2="395" stroke="#64748B" stroke-width="2" stroke-dasharray="5 4" />
    <line x1="400" y1="350" x2="400" y2="395" stroke="#64748B" stroke-width="2" stroke-dasharray="5 4" />
    <line x1="632" y1="350" x2="510" y2="395" stroke="#64748B" stroke-width="2" stroke-dasharray="5 4" />
  </g>
  <g id="layer-labels" data-layer-name="Branch Labels">
    <text x="315" y="115" font-family="Plus Jakarta Sans, sans-serif" font-size="16" font-weight="700" fill="#0F172A">State Constitution</text>
    <text x="115" y="232" font-family="Plus Jakarta Sans, sans-serif" font-size="16" font-weight="700" fill="#115E59">Legislature</text>
    <text x="95" y="268" font-family="DM Sans, sans-serif" font-size="13" fill="#0F172A">MLAs make &amp; debate laws</text>
    <text x="358" y="232" font-family="Plus Jakarta Sans, sans-serif" font-size="16" font-weight="700" fill="#1E40AF">Executive</text>
    <text x="322" y="268" font-family="DM Sans, sans-serif" font-size="13" fill="#0F172A">CM &amp; Ministers run depts</text>
    <text x="588" y="232" font-family="Plus Jakarta Sans, sans-serif" font-size="16" font-weight="700" fill="#92400E">Judiciary</text>
    <text x="556" y="268" font-family="DM Sans, sans-serif" font-size="13" fill="#0F172A">Courts protect citizen rights</text>
    <text x="275" y="429" font-family="DM Sans, sans-serif" font-size="14" font-weight="600" fill="#0F172A">Accountable to Citizens (Elections)</text>
  </g>
</svg>`;

export const STARTER_DIAGRAMS: StudyDiagram[] = [
  {
    id: 'diag-plant-cell',
    title: 'Plant Cell Cross-Section',
    subject: 'science',
    topic: 'Cell Structure',
    description: 'Toggle the cell wall, organelles, pointer lines, and labels to revise plant cell parts.',
    svg: PLANT_CELL_SVG,
    originalSvg: PLANT_CELL_SVG,
    createdAt: '2026-12-01T09:00:00.000Z',
    isBuiltIn: true,
  },
  {
    id: 'diag-water-cycle',
    title: 'The Water Cycle',
    subject: 'geography',
    topic: 'Water Cycle & Oceans',
    description: 'Explore evaporation, condensation, precipitation, and surface runoff across editable layers.',
    svg: WATER_CYCLE_SVG,
    originalSvg: WATER_CYCLE_SVG,
    createdAt: '2026-12-01T09:10:00.000Z',
    isBuiltIn: true,
  },
  {
    id: 'diag-angles-transversal',
    title: 'Parallel Lines & Transversal',
    subject: 'mathematics',
    topic: 'Lines and Angles',
    description: 'Visualize corresponding and alternate interior angles formed when a transversal cuts parallel lines.',
    svg: ANGLES_TRANSVERSAL_SVG,
    originalSvg: ANGLES_TRANSVERSAL_SVG,
    createdAt: '2026-12-01T09:20:00.000Z',
    isBuiltIn: true,
  },
  {
    id: 'diag-flower-parts',
    title: 'Parts of a Complete Flower',
    subject: 'science',
    topic: 'Reproduction in Plants',
    description: 'Study sepal, petal, anther, stigma, style, and ovary layers, then test yourself in Label Quiz mode.',
    svg: FLOWER_PARTS_SVG,
    originalSvg: FLOWER_PARTS_SVG,
    createdAt: '2026-12-01T09:30:00.000Z',
    isBuiltIn: true,
  },
  {
    id: 'diag-fractions-bar',
    title: 'Fractions & Percentage Bars',
    subject: 'mathematics',
    topic: 'Comparing Quantities',
    description: 'Layer halves, quarters, and fifths directly beneath 100% to compare equivalent percentages.',
    svg: FRACTIONS_BAR_SVG,
    originalSvg: FRACTIONS_BAR_SVG,
    createdAt: '2026-12-01T09:40:00.000Z',
    isBuiltIn: true,
  },
  {
    id: 'diag-state-govt',
    title: 'How a State Government Works',
    subject: 'civics',
    topic: 'State Government',
    description: 'Compare the Legislature, Executive, and Judiciary branches under the State Constitution.',
    svg: STATE_GOVT_SVG,
    originalSvg: STATE_GOVT_SVG,
    createdAt: '2026-12-01T09:50:00.000Z',
    isBuiltIn: true,
  },
];
