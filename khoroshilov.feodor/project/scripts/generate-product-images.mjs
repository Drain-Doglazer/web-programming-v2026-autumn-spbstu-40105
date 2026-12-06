// Генерирует локальные SVG-иллюстрации товаров в client/public/images/products/.
// Запуск: npm run generate:images (из корня gadget-hub).
import {mkdir, readFile, writeFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const productsPath = path.join(root, 'server/data/products.json');
const outDir = path.join(root, 'client/public/images/products');

const COLORS = {
  Чёрный: '#2A3040',
  Белый: '#E9EDF4',
  Синий: '#3157D5',
  Серебристый: '#C3CAD6',
  Серый: '#8A94A6',
  Графит: '#454D5E',
  Голубой: '#58A6E8',
  Зелёный: '#2E9E6B',
  Красный: '#D95043',
  Розовый: '#E87AA2',
};

const SCREEN = '#101828';

function clamp(v) {
  return Math.max(0, Math.min(255, Math.round(v)));
}

function shade(hex, factor) {
  const n = hex.replace('#', '');
  const num = parseInt(n, 16);
  const r = clamp((num >> 16) * factor);
  const g = clamp(((num >> 8) & 0xff) * factor);
  const b = clamp((num & 0xff) * factor);
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0')}`;
}

const dark = (hex) => shade(hex, 0.72);
const darker = (hex) => shade(hex, 0.5);
const light = (hex) => shade(hex, 1.25);

function svgWrap(inner) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 450" role="img">
  <rect width="600" height="450" fill="#EDF1F9"/>
  <circle cx="300" cy="215" r="150" fill="#E2E8F6"/>
  <ellipse cx="300" cy="382" rx="140" ry="14" fill="#17203314"/>
${inner}
</svg>
`;
}

function phone(c) {
  return `  <rect x="228" y="66" width="144" height="304" rx="26" fill="${c}" stroke="${dark(c)}" stroke-width="3"/>
  <rect x="240" y="80" width="120" height="252" rx="14" fill="${SCREEN}"/>
  <circle cx="300" cy="92" r="4" fill="#344054"/>
  <rect x="258" y="120" width="84" height="10" rx="5" fill="#3157D5"/>
  <rect x="258" y="140" width="60" height="8" rx="4" fill="#475467"/>
  <rect x="258" y="156" width="70" height="8" rx="4" fill="#475467"/>
  <rect x="258" y="190" width="36" height="36" rx="9" fill="#3157D5"/>
  <rect x="302" y="190" width="36" height="36" rx="9" fill="#16855B"/>
  <rect x="258" y="234" width="36" height="36" rx="9" fill="#D95043"/>
  <rect x="302" y="234" width="36" height="36" rx="9" fill="#E8B23F"/>
  <rect x="272" y="352" width="56" height="5" rx="2.5" fill="${darker(c)}"/>`;
}

function laptop(c) {
  return `  <rect x="172" y="96" width="256" height="172" rx="12" fill="${c}" stroke="${dark(c)}" stroke-width="3"/>
  <rect x="184" y="108" width="232" height="148" rx="5" fill="${SCREEN}"/>
  <rect x="198" y="124" width="90" height="9" rx="4.5" fill="#3157D5"/>
  <rect x="198" y="143" width="140" height="7" rx="3.5" fill="#475467"/>
  <rect x="198" y="158" width="110" height="7" rx="3.5" fill="#475467"/>
  <rect x="198" y="173" width="126" height="7" rx="3.5" fill="#475467"/>
  <rect x="198" y="196" width="60" height="24" rx="6" fill="#16855B"/>
  <path d="M150 278 h300 l16 26 a9 9 0 0 1 -8 13 H142 a9 9 0 0 1 -8 -13 z" fill="${dark(c)}"/>
  <rect x="272" y="282" width="56" height="7" rx="3.5" fill="${darker(c)}"/>`;
}

function headphones(c) {
  return `  <path d="M212 268 a88 88 0 0 1 176 0" fill="none" stroke="${c}" stroke-width="22" stroke-linecap="round"/>
  <rect x="192" y="252" width="48" height="88" rx="22" fill="${c}" stroke="${dark(c)}" stroke-width="3"/>
  <rect x="360" y="252" width="48" height="88" rx="22" fill="${c}" stroke="${dark(c)}" stroke-width="3"/>
  <rect x="204" y="266" width="24" height="60" rx="12" fill="${dark(c)}"/>
  <rect x="372" y="266" width="24" height="60" rx="12" fill="${dark(c)}"/>`;
}

function buds(c) {
  return `  <circle cx="252" cy="196" r="26" fill="${c}" stroke="${dark(c)}" stroke-width="3"/>
  <rect x="244" y="212" width="18" height="52" rx="9" fill="${c}" stroke="${dark(c)}" stroke-width="3"/>
  <circle cx="348" cy="196" r="26" fill="${c}" stroke="${dark(c)}" stroke-width="3"/>
  <rect x="338" y="212" width="18" height="52" rx="9" fill="${c}" stroke="${dark(c)}" stroke-width="3"/>
  <rect x="232" y="300" width="136" height="62" rx="18" fill="${light(c)}" stroke="${dark(c)}" stroke-width="3"/>
  <circle cx="300" cy="331" r="6" fill="#16855B"/>`;
}

function watch(c) {
  return `  <rect x="272" y="52" width="56" height="100" rx="14" fill="${dark(c)}"/>
  <rect x="272" y="298" width="56" height="100" rx="14" fill="${dark(c)}"/>
  <rect x="244" y="138" width="112" height="134" rx="32" fill="${c}" stroke="${darker(c)}" stroke-width="3"/>
  <rect x="256" y="150" width="88" height="110" rx="22" fill="${SCREEN}"/>
  <rect x="272" y="176" width="56" height="9" rx="4.5" fill="#98A2B3"/>
  <polyline points="270,222 284,222 290,206 298,238 306,214 312,222 330,222" fill="none" stroke="#16855B" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
  <rect x="356" y="188" width="8" height="26" rx="4" fill="${darker(c)}"/>`;
}

function band(c) {
  return `  <rect x="276" y="52" width="48" height="316" rx="16" fill="${c}" stroke="${dark(c)}" stroke-width="3"/>
  <rect x="268" y="168" width="64" height="116" rx="20" fill="${SCREEN}" stroke="${darker(c)}" stroke-width="3"/>
  <polyline points="278,226 288,226 293,212 300,240 307,218 312,226 322,226" fill="none" stroke="#16855B" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
  <rect x="284" y="196" width="32" height="7" rx="3.5" fill="#98A2B3"/>`;
}

function tablet(c) {
  return `  <rect x="192" y="66" width="216" height="308" rx="22" fill="${c}" stroke="${dark(c)}" stroke-width="3"/>
  <rect x="206" y="82" width="188" height="260" rx="10" fill="${SCREEN}"/>
  <rect x="224" y="108" width="100" height="11" rx="5.5" fill="#3157D5"/>
  <rect x="224" y="130" width="150" height="8" rx="4" fill="#475467"/>
  <rect x="224" y="146" width="128" height="8" rx="4" fill="#475467"/>
  <rect x="224" y="176" width="70" height="52" rx="8" fill="#3157D5"/>
  <rect x="304" y="176" width="70" height="52" rx="8" fill="#16855B"/>
  <rect x="224" y="240" width="150" height="8" rx="4" fill="#475467"/>
  <rect x="224" y="256" width="110" height="8" rx="4" fill="#475467"/>
  <circle cx="300" cy="360" r="5" fill="${darker(c)}"/>`;
}

function gamepad(c) {
  return `  <circle cx="212" cy="268" r="40" fill="${c}" stroke="${dark(c)}" stroke-width="3"/>
  <circle cx="388" cy="268" r="40" fill="${c}" stroke="${dark(c)}" stroke-width="3"/>
  <rect x="190" y="160" width="220" height="112" rx="56" fill="${c}" stroke="${dark(c)}" stroke-width="3"/>
  <circle cx="252" cy="200" r="16" fill="${SCREEN}"/>
  <circle cx="252" cy="200" r="8" fill="#475467"/>
  <circle cx="330" cy="238" r="16" fill="${SCREEN}"/>
  <circle cx="330" cy="238" r="8" fill="#475467"/>
  <path d="M232 232 h10 v10 h10 v10 h-10 v10 h-10 v-10 h-10 v-10 h10 z" fill="${darker(c)}"/>
  <circle cx="366" cy="188" r="8" fill="#58A6E8"/>
  <circle cx="382" cy="204" r="8" fill="#D95043"/>
  <circle cx="350" cy="204" r="8" fill="#2E9E6B"/>
  <circle cx="366" cy="220" r="8" fill="#E8B23F"/>
  <rect x="284" y="182" width="14" height="6" rx="3" fill="${darker(c)}"/>
  <rect x="304" y="182" width="14" height="6" rx="3" fill="${darker(c)}"/>`;
}

function mouse(c) {
  return `  <path d="M300 122 c52 0 76 44 76 100 c0 60 -28 96 -76 96 c-48 0 -76 -36 -76 -96 c0 -56 24 -100 76 -100 z" fill="${c}" stroke="${dark(c)}" stroke-width="3"/>
  <path d="M300 122 v78" stroke="${dark(c)}" stroke-width="3"/>
  <path d="M224 200 h152" stroke="${dark(c)}" stroke-width="3"/>
  <rect x="292" y="152" width="16" height="34" rx="8" fill="${SCREEN}"/>
  <rect x="214" y="226" width="10" height="34" rx="5" fill="${dark(c)}"/>`;
}

function keyboard(c) {
  const keys = [];
  for (let row = 0; row < 3; row += 1) {
    for (let i = 0; i < 12; i += 1) {
      const accent = (row === 0 && i === 11) || (row === 2 && i === 0);
      keys.push(
        `  <rect x="${154 + i * 25}" y="${186 + row * 30}" width="21" height="22" rx="4" fill="${accent ? '#3157D5' : '#EDF0F6'}"/>`,
      );
    }
  }
  keys.push(
    '  <rect x="216" y="276" width="168" height="20" rx="4" fill="#EDF0F6"/>',
  );
  keys.push(
    '  <rect x="154" y="276" width="52" height="20" rx="4" fill="#EDF0F6"/>',
  );
  keys.push(
    '  <rect x="394" y="276" width="52" height="20" rx="4" fill="#EDF0F6"/>',
  );
  return `  <rect x="140" y="168" width="320" height="140" rx="14" fill="${c}" stroke="${dark(c)}" stroke-width="3"/>
${keys.join('\n')}`;
}

function wheel(c) {
  return `  <rect x="262" y="300" width="76" height="52" rx="10" fill="${dark(c)}"/>
  <rect x="286" y="252" width="28" height="60" fill="${dark(c)}"/>
  <circle cx="300" cy="200" r="88" fill="none" stroke="${c}" stroke-width="24"/>
  <circle cx="300" cy="200" r="88" fill="none" stroke="${darker(c)}" stroke-width="24" stroke-dasharray="4 132" stroke-linecap="round"/>
  <path d="M300 200 L300 122 M300 200 L232 238 M300 200 L368 238" stroke="${c}" stroke-width="18" stroke-linecap="round"/>
  <circle cx="300" cy="200" r="26" fill="${c}" stroke="${darker(c)}" stroke-width="3"/>
  <circle cx="286" cy="196" r="5" fill="#D95043"/>
  <circle cx="314" cy="196" r="5" fill="#58A6E8"/>`;
}

function fan(c) {
  const blades = [0, 120, 240]
    .map(
      (deg) =>
        `    <ellipse cx="0" cy="-20" rx="10" ry="22" fill="#475467" transform="rotate(${deg})"/>`,
    )
    .join('\n');
  const unit = (cx) => `  <g transform="translate(${cx} 268)">
    <circle r="44" fill="${SCREEN}" stroke="${darker(c)}" stroke-width="4"/>
${blades}
    <circle r="10" fill="#98A2B3"/>
  </g>`;
  return `  <path d="M170 320 h260 l-24 -36 H194 z" fill="${dark(c)}"/>
  <rect x="176" y="316" width="248" height="10" rx="5" fill="${darker(c)}"/>
  <path d="M206 284 h188 v-36 a14 14 0 0 0 -14 -14 H220 a14 14 0 0 0 -14 14 z" fill="${c}" stroke="${dark(c)}" stroke-width="3"/>
${unit(252)}
${unit(348)}`;
}

function mic(c) {
  return `  <rect x="270" y="118" width="60" height="128" rx="30" fill="${c}" stroke="${dark(c)}" stroke-width="3"/>
  <line x1="278" y1="146" x2="322" y2="146" stroke="${dark(c)}" stroke-width="4"/>
  <line x1="276" y1="162" x2="324" y2="162" stroke="${dark(c)}" stroke-width="4"/>
  <line x1="276" y1="178" x2="324" y2="178" stroke="${dark(c)}" stroke-width="4"/>
  <line x1="278" y1="194" x2="322" y2="194" stroke="${dark(c)}" stroke-width="4"/>
  <rect x="292" y="196" width="16" height="12" rx="3" fill="#D95043"/>
  <path d="M258 200 a42 42 0 0 0 84 0" fill="none" stroke="${dark(c)}" stroke-width="6"/>
  <line x1="300" y1="246" x2="300" y2="330" stroke="${dark(c)}" stroke-width="8"/>
  <ellipse cx="300" cy="340" rx="62" ry="12" fill="${dark(c)}"/>`;
}

const DRAWERS = {
  phone,
  laptop,
  headphones,
  buds,
  watch,
  band,
  tablet,
  gamepad,
  mouse,
  keyboard,
  wheel,
  fan,
  mic,
};

const ART_BY_ID = {
  'hp-wave-buds': 'buds',
  'hp-sport-run': 'buds',
  'wt-active-fit': 'band',
  'ga-pad-pro': 'gamepad',
  'ga-mouse-viper': 'mouse',
  'ga-key-rgb': 'keyboard',
  'ga-wheel': 'wheel',
  'ga-cooling': 'fan',
  'ga-stream-mic': 'mic',
};

const ART_BY_CATEGORY = {
  Смартфоны: 'phone',
  Ноутбуки: 'laptop',
  Наушники: 'headphones',
  'Умные часы': 'watch',
  Планшеты: 'tablet',
  'Игровые аксессуары': 'gamepad',
};

const products = JSON.parse(await readFile(productsPath, 'utf8'));
await mkdir(outDir, {recursive: true});

for (const product of products) {
  const art = ART_BY_ID[product.id] ?? ART_BY_CATEGORY[product.category];
  const drawer = DRAWERS[art];
  if (!drawer) {
    throw new Error(`Нет рисунка для ${product.id} (${art})`);
  }
  const color = COLORS[product.color];
  if (!color) {
    throw new Error(`Нет цвета «${product.color}» для ${product.id}`);
  }
  const svg = svgWrap(drawer(color));
  await writeFile(path.join(outDir, `${product.id}.svg`), svg, 'utf8');
}

console.warn(
  `Сгенерировано изображений: ${products.length} → ${path.relative(root, outDir)}`,
);
