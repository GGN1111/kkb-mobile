/** Small pictures for dishes, drawn to sit on a pale or dark green tile. */

const svg = (content: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48">${content}</svg>`;

const line = (color: string, width: number, path: string) =>
  `<path d="${path}" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;

const bowl = (color: string, band: string) =>
  `<path d="M6 25h36c0 9-6 16-13 17H19C12 41 6 34 6 25Z" fill="${color}"/>` +
  line(band, 2.5, 'M10 31.500h28');

const meat = (x: number) =>
  `<rect x="${x}" y="-5.5" width="10" height="11" rx="3.5" fill="#8C3A1C"/>` +
  line('#D27A4C', 2, `M${x + 3} -2h4`);

export const dishIcons = {
  rice: svg(
    '<path d="M10 26C10 15 16 9 24 9s14 6 14 17Z" fill="#FFFFFF" stroke="#C9D3C2" stroke-width="1.5"/>' +
      line('#C9D3C2', 2, 'M18 18l3-1.500M26 14l3 1.500M29 21l3-1M21 23l3 .5') +
      bowl('#C8371F', '#E8745F'),
  ),
  grill: svg(
    [15, 33]
      .map(
        (y) =>
          `<g transform="translate(24 ${y}) rotate(-18)">${line('#D6A85F', 2.5, 'M-20 0H20')}${meat(-15)}${meat(-4)}${meat(7)}</g>`,
      )
      .join(''),
  ),
  drink: svg(
    line('#C8371F', 3, 'M25 22L29 5h6') +
      '<path d="M12 14h24l-3 28H15Z" fill="#FFFFFF"/>' +
      '<path d="M13.5 19h21L32 40H16Z" fill="#D9822B"/>' +
      '<rect x="17" y="21" width="7" height="7" rx="1.5" fill="#F3BC7A"/><rect x="24" y="28" width="7" height="7" rx="1.5" fill="#F3BC7A"/>' +
      '<circle cx="12" cy="15" r="7" fill="#7DB62F"/><circle cx="12" cy="15" r="4.5" fill="#E8EE9A"/>',
  ),
  dessert: svg(
    '<circle cx="19" cy="14" r="7.5" fill="#8E5BC0"/><rect x="24" y="8" width="12" height="11" rx="3" fill="#FFB81C"/>' +
      '<path d="M9 18h30l-5 19H14Z" fill="#FFFFFF"/>' +
      '<path d="M12.5 24h23l-1.300 5H13.800Z" fill="#E4577F"/><path d="M13.800 29h20.400l-1.700 6.500h-17Z" fill="#7DB62F"/>' +
      '<rect x="15" y="38" width="18" height="4" rx="2" fill="#B9C6B6"/>',
  ),
  seafood: svg(
    '<path d="M33 24l11-9v18Z" fill="#1D6FA3"/><path d="M4 24c6-10 14-13 21-12 6 1 10 6 12 12-2 6-6 11-12 12-7 1-15-2-21-12Z" fill="#3F97CC"/>' +
      '<path d="M7 27c6 7 12 9 18 9 5-1 9-4 11-9-9 4-19 4-29 0Z" fill="#CFE8F5"/>' +
      '<circle cx="13" cy="21" r="2.5" fill="#17251B"/>' +
      line('#1D6FA3', 2, 'M20 16c3 4 3 10 0 14M27 19l3 2M27 25l3 2'),
  ),
  noodles: svg(
    '<path d="M9 26c0-10 7-15 15-15s15 5 15 15Z" fill="#F4C04A"/>' +
      line('#C98A1E', 2, 'M13 24c2-7 6-9 11-9M18 25c1-5 4-6 7-6M24 25c1-3 4-4 6-7M31 25c0-2 2-3 3-5') +
      '<circle cx="31" cy="13" r="5" fill="#7DB62F"/><circle cx="31" cy="13" r="3" fill="#E8EE9A"/>' +
      bowl('#1D6FA3', '#6FB1DA'),
  ),
  soup: svg(
    line('#93A892', 2.5, 'M17 13c-3-3 3-5 0-8M25 13c-3-3 3-5 0-8M33 13c-3-3 3-5 0-8') +
      '<ellipse cx="24" cy="25" rx="18" ry="7" fill="#6B3517"/><ellipse cx="24" cy="25.5" rx="15" ry="5" fill="#EDB95E"/>' +
      '<ellipse cx="18" cy="25" rx="4" ry="2" fill="#8C3A1C"/><path d="M25 24l7-1-3 4Z" fill="#4C9A3F"/>' +
      '<path d="M6 25c2 5 10 7 18 7s16-2 18-7c0 9-6 16-13 17H19C12 41 6 34 6 25Z" fill="#8C4A1F"/>',
  ),
  chicken: svg(
    line('#EAD9B5', 6, 'M29 29l9 9') +
      '<circle cx="37" cy="41" r="4" fill="#EAD9B5"/><circle cx="41" cy="37" r="4" fill="#EAD9B5"/>' +
      '<path d="M8 10c7-6 18-4 23 4 4 6 4 13 0 17s-11 4-17 0C6 26 2 16 8 10Z" fill="#C9702A"/>' +
      line('#EDA35C', 3, 'M12 15c3-3 7-4 11-2'),
  ),
  plate: svg(
    '<circle cx="24" cy="24" r="14" fill="#FFFFFF" stroke="#B9C6B6" stroke-width="1.5"/><circle cx="24" cy="24" r="8.5" fill="#E9EFE4"/>' +
      line('#8A9C88', 2.5, 'M5 8v8M5 16v24M42.5 24v16') +
      line('#8A9C88', 1.8, 'M2 8v6c0 3 6 3 6 0V8') +
      '<ellipse cx="42.5" cy="15" rx="3.5" ry="7" fill="#8A9C88"/>',
  ),
};

export type DishKind = keyof typeof dishIcons;
