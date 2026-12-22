import { foodSpread } from './food-spread';

/** Header artwork, drawn for a dark green background. All scenes share FOOD_SPREAD_RATIO. */

const svg = (content: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 156">${content}</svg>`;

const at = (x: number, y: number, content: string, rotate = 0) =>
  `<g transform="translate(${x} ${y}) rotate(${rotate})">${content}</g>`;

const line = (color: string, width: number, path: string) =>
  `<path d="${path}" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;

const calamansi =
  '<circle r="12" fill="#7DB62F"/><circle r="9" fill="#F1F3B4"/><circle r="7.5" fill="#D5DE52"/>' +
  line('#F1F3B4', 1.6, 'M0 -7V7M-6 -3.500L6 3.500M-6 3.500L6 -3.5');

const leaf =
  '<path d="M4 82C34 34 104 12 184 12c84 0 146 28 172 68-28 42-92 66-172 66C104 146 36 126 4 82Z" fill="#3C9A54"/>' +
  line('#328849', 3, 'M72 82L90 40M72 82L90 124M120 82L138 28M120 82L138 132M232 82L250 28M232 82L250 132M284 82L302 42M284 82L302 122') +
  line('#8CCB84', 4, 'M4 82H356');

const chunk = (x: number) =>
  `<rect x="${x}" y="-11" width="24" height="22" rx="7" fill="#8C3A1C"/>` +
  line('#C9683A', 3.5, `M${x + 6} -5h11`);

const skewer = line('#EBCB93', 5, 'M-18 0H104') + chunk(2) + chunk(30) + chunk(58);

const corn =
  '<rect x="-34" y="-11" width="68" height="22" rx="11" fill="#FFC93C"/>' +
  line('#E39A17', 2.5, 'M-22 -4h.1M-10 -4h.1M2 -4h.1M14 -4h.1M-16 4h.1M-4 4h.1M8 4h.1M20 4h.1') +
  '<path d="M20 -13c14-3 26 3 34 13-8 10-20 16-34 13 7-8 7-18 0-26Z" fill="#8CCB84"/>';

const inihaw = svg(
  line('#5C9A6B', 5, 'M96 40c-10-10 10-16 0-28M180 34c-10-10 10-14 0-26M264 40c-10-10 10-16 0-28') +
    line('#94A39A', 7, 'M112 126L94 152M248 126L266 152') +
    '<path d="M66 92h228c-6 32-48 48-114 48S72 124 66 92Z" fill="#C8371F"/>' +
    line('#FFB81C', 6, 'M124 116h16M172 120h16M220 116h16') +
    '<rect x="52" y="84" width="256" height="11" rx="5.5" fill="#DDE5DB"/>' +
    at(82, 72, skewer) +
    at(96, 47, skewer) +
    at(236, 71, corn, -4) +
    at(292, 70, calamansi),
);

const fishballs =
  line('#EBCB93', 5, 'M-46 0H46') +
  [-25, 0, 25]
    .map((x) => `<circle cx="${x}" r="13" fill="#FFB81C"/>${line('#FFE2A0', 3, `M${x - 6} -4a8 8 0 0 1 5 -4`)}`)
    .join('');

const turon =
  '<rect x="-36" y="-10" width="72" height="20" rx="10" fill="#C9702A"/>' +
  line('#F0B25F', 3.5, 'M-22 -4L-14 6M-6 -4L2 6M10 -4L18 6');

const puto = (color: string, top: string) =>
  `<path d="M-15 0h30l-4 13h-22Z" fill="${top}"/><ellipse rx="17" ry="9" fill="${color}"/><rect x="-6" y="-7" width="12" height="6" rx="2" fill="#FFB81C"/>`;

const haloHalo =
  line('#DDE5DB', 4, 'M20 -40L32 -72') +
  '<circle cx="-11" cy="-46" r="16" fill="#8E5BC0"/><rect x="2" y="-60" width="24" height="22" rx="5" fill="#FFB81C"/>' +
  '<path d="M-32 -40h64L22 22h-44Z" fill="#FFFFFF"/><path d="M-28 -26h56l-3 15h-50Z" fill="#E4577F"/>' +
  '<path d="M-25 -11h50l-3 15h-44Z" fill="#7DB62F"/><path d="M-22 4h44l-2.5 13h-39Z" fill="#8C4A1F"/>' +
  '<rect x="-24" y="22" width="48" height="8" rx="4" fill="#DDE5DB"/>';

const merienda = svg(
  '<ellipse cx="180" cy="110" rx="172" ry="42" fill="#B9793A"/><ellipse cx="180" cy="106" rx="160" ry="35" fill="#E3B673"/>' +
    line('#CF9C55', 3, 'M40 98h280M32 112h296M60 126h240') +
    at(176, 90, haloHalo) +
    at(94, 110, turon, -8) +
    at(80, 90, turon, 6) +
    at(236, 88, puto('#B48AD8', '#8E5BC0')) +
    at(276, 84, puto('#FFFFFF', '#DDE2D3')) +
    at(262, 116, fishballs, -6),
);

const shrimp =
  line('#F0705A', 17, 'M-20 14C-26 -14 6 -28 20 -8') +
  line('#FBC3A9', 2.5, 'M-26 2l11 2M-20 -11l9 7M-6 -20l3 11M8 -20l-3 10') +
  '<path d="M-20 14l-13 11 14 2 9 9 1-18Z" fill="#D9402B"/><circle cx="19" cy="-11" r="2.5" fill="#1B2A1F"/>' +
  line('#F0705A', 2.5, 'M25 -10c12 0 16 8 14 16M24 -6c8 2 10 8 8 13');

const claw = (flip: number) =>
  `<g transform="scale(${flip} 1)">${line('#D9402B', 9, 'M34 -6C50 -10 54 -20 54 -28')}<path d="M54 -22c-14-6-14-24-2-32 0 8 2 12 5 14 1-5 4-9 9-10 6 14 0 26-12 28Z" fill="#D9402B"/>${line('#B52E1C', 6, 'M36 8l18 0 8 9M32 16l14 5 5 10M38 0l20-5 9 5')}</g>`;

const crab =
  claw(1) +
  claw(-1) +
  line('#D9402B', 4, 'M-10 -18V-28M10 -18V-28') +
  '<circle cx="-10" cy="-30" r="5" fill="#FFFFFF"/><circle cx="10" cy="-30" r="5" fill="#FFFFFF"/><circle cx="-10" cy="-30" r="2.5" fill="#1B2A1F"/><circle cx="10" cy="-30" r="2.5" fill="#1B2A1F"/>' +
  '<ellipse rx="42" ry="25" fill="#E5533D"/>' +
  line('#FBC3A9', 4, 'M-24 -10c6-6 14-8 22-8') +
  line('#B52E1C', 3.5, 'M-9 8c5 5 13 5 18 0');

const seafood = svg(
  leaf +
    at(180, 88, crab) +
    at(80, 78, shrimp, -8) +
    at(284, 84, `<g transform="scale(-1 1)">${shrimp}</g>`, 8) +
    at(116, 116, calamansi) +
    at(248, 118, calamansi),
);

const cardScenes = [foodSpread, inihaw, merienda, seafood] as const;

/** Picks a scene from the bill's ID, so a food trip always keeps the same picture. */
export function sceneFor(billId: string): string {
  let sum = 0;
  for (const character of billId) sum = (sum * 31 + character.charCodeAt(0)) % 9973;
  return cardScenes[sum % cardScenes.length] ?? foodSpread;
}
