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
  boodle: svg(
    '<path d="M2 25C8 11 18 6 28 7c9 1 15 7 18 17-5 11-12 17-22 17C14 41 6 35 2 25Z" fill="#3C9A54"/>' +
      line('#8CCB84', 2, 'M2 25H46') +
      '<path d="M13 29c-1-9 4-15 11-15s12 6 11 15c-4 2-18 2-22 0Z" fill="#FFFFFF"/>' +
      line('#C9D3C2', 1.8, 'M20 20l2-1M26 19l2 1M23 25l2 .5M29 25l2-1') +
      '<circle cx="12" cy="30" r="5" fill="#D9402B"/><circle cx="12" cy="30" r="2.5" fill="#F0705A"/>' +
      '<rect x="31" y="27" width="10" height="7" rx="3" fill="#8C3A1C"/><rect x="25" y="32" width="10" height="7" rx="3" fill="#8C3A1C"/>',
  ),
  sizzling: svg(
    line('#93A892', 2.5, 'M16 14c-3-3 3-5 0-8M24 13c-3-3 3-5 0-8M32 14c-3-3 3-5 0-8') +
      '<rect x="3" y="34" width="42" height="7" rx="3.5" fill="#C28A4E"/><path d="M6 27h36c0 6-5 9-10 9H16c-5 0-10-3-10-9Z" fill="#4B5A63"/>' +
      '<path d="M10 28c1-7 7-10 14-10s13 3 14 10Z" fill="#A5522A"/>' +
      '<ellipse cx="24" cy="21" rx="8" ry="4" fill="#FFFFFF"/><ellipse cx="24" cy="20.5" rx="3.5" ry="2.5" fill="#FFB81C"/>' +
      line('#D9402B', 2.5, 'M13.5 25l2-1.500M33 24l2 1.5') +
      line('#7DB62F', 2.5, 'M18 26.500h2M29 26.500l1.5-.5'),
  ),
  lumpia: svg(
    [
      [22, 15],
      [26, 25],
      [22, 35],
    ]
      .map(
        ([x, y]) =>
          `<g transform="translate(${x} ${y}) rotate(-10)"><rect x="-17" y="-5" width="34" height="10" rx="5" fill="#C9702A"/>${line('#EDA35C', 2, 'M-10 -1.500h8M3 -1.500h4')}<ellipse cx="14.5" rx="2.5" ry="3.5" fill="#F7DFB0"/></g>`,
      )
      .join(''),
  ),
  dumpling: svg(
    '<rect x="4" y="27" width="40" height="13" rx="3" fill="#C28A4E"/>' +
      line('#94602C', 2, 'M4 33.500h40M14 27v13M24 27v13M34 27v13') +
      [14, 34]
        .map(
          (x) =>
            `<path d="M${x - 9} 28c-1-8 2-12 5-13l4 2 4-2c3 1 6 5 5 13Z" fill="#F6D77B"/><circle cx="${x}" cy="16" r="4" fill="#E0703A"/>${line('#D2A53C', 1.8, `M${x - 4} 20l-1 6M${x + 4} 20l1 6`)}`,
        )
        .join(''),
  ),
  shrimp: svg(
    line('#F0705A', 11, 'M18 36C6 28 12 11 27 14') +
      line('#FBC3A9', 2, 'M9.5 26l7-1M12 17l6 4M21 10l2 7') +
      '<path d="M17 31l10 1-4 5 2 6-11-3Z" fill="#D9402B"/><circle cx="28" cy="12.5" r="1.8" fill="#17251B"/>' +
      line('#F0705A', 2, 'M32 13c7 0 10 5 9 11M31 17c5 1 7 5 6 10'),
  ),
  crab: svg(
    line('#D9402B', 4, 'M12 26C6 24 5 19 7 14M36 26c6-2 7-7 5-12') +
      '<path d="M7 17C1 14 2 7 7 4c-1 4 0 5 1 6 1-2 3-3 5-3 1 6-2 10-6 10ZM41 17c6-3 5-10 0-13 1 4 0 5-1 6-1-2-3-3-5-3-1 6 2 10 6 10Z" fill="#D9402B"/>' +
      line('#B52E1C', 2.8, 'M11 32l-6 2-1 4M13 36l-4 3v4M37 32l6 2 1 4M35 36l4 3v4M20 21v-5M28 21v-5') +
      '<ellipse cx="24" cy="30" rx="15" ry="10" fill="#E5533D"/><circle cx="20" cy="15" r="3" fill="#FFFFFF"/><circle cx="28" cy="15" r="3" fill="#FFFFFF"/><circle cx="20" cy="15" r="1.5" fill="#17251B"/><circle cx="28" cy="15" r="1.5" fill="#17251B"/>' +
      line('#FBC3A9', 2.2, 'M15 26c2-2 5-3 8-3') +
      line('#B52E1C', 2, 'M21 33c2 2 4 2 6 0'),
  ),
  vegetables: svg(
    '<circle cx="15" cy="19" r="8" fill="#3C9A54"/><circle cx="25" cy="14" r="8" fill="#4CB064"/><circle cx="33" cy="20" r="7" fill="#3C9A54"/>' +
      '<circle cx="19" cy="23" r="4.5" fill="#D9402B"/><circle cx="19" cy="23" r="2.2" fill="#F0705A"/>' +
      '<path d="M27 26l9-12 4 3-7 10Z" fill="#F28A2E"/>' +
      bowl('#FFB81C', '#FFE2A0'),
  ),
  egg: svg(
    '<path d="M9 17c4-9 14-11 21-6 8 0 13 8 10 15 1 8-7 13-14 11-8 5-18 0-18-8-4-4-3-9 1-12Z" fill="#FFFFFF" stroke="#C9D3C2" stroke-width="1.5"/>' +
      '<circle cx="24" cy="24" r="8" fill="#FFB81C"/>' +
      line('#FFE2A0', 2.5, 'M19.5 22c.5-2 2-3 4-3'),
  ),
  burger: svg(
    '<path d="M6 22C6 12 14 7 24 7s18 5 18 15Z" fill="#D98A3A"/>' +
      line('#FBE3B3', 2, 'M16 14l1.5-1M24 11.500h1.500M31 15l1.5 1') +
      '<path d="M5 23h38l-3 4-4-2-4 3-4-3-4 3-4-3-4 3-4-3-4 2Z" fill="#6DB33F"/><rect x="6" y="28" width="36" height="6" rx="3" fill="#6B3517"/>' +
      '<path d="M10 27h28l-8 5Z" fill="#FFC93C"/><path d="M7 35h34c0 4-3 6-7 6H14c-4 0-7-2-7-6Z" fill="#D98A3A"/>',
  ),
  pizza: svg(
    '<path d="M7 14c10-8 24-8 34 0L25 43c-.5 1-1.5 1-2 0Z" fill="#FFC93C"/>' +
      line('#C9702A', 6, 'M8 13.500c10-7 22-7 32 0') +
      '<circle cx="19" cy="21" r="4" fill="#D9402B"/><circle cx="29" cy="23" r="4" fill="#D9402B"/><circle cx="23.5" cy="32" r="3.2" fill="#D9402B"/>' +
      line('#4C9A3F', 2.2, 'M24 17h2M22 26.500l1.5 1'),
  ),
  fries: svg(
    [
      [12, 10],
      [17, 5],
      [22, 8],
      [27, 4],
      [32, 9],
    ]
      .map(
        ([x, y]) =>
          `<rect x="${x}" y="${y}" width="4.5" height="24" rx="1.5" fill="#FFC93C" stroke="#E0A01E" stroke-width="1"/>`,
      )
      .join('') +
      '<path d="M8 20c10 6 22 6 32 0l-4 23H12Z" fill="#C8371F"/>' +
      line('#FFFFFF', 3, 'M17 34c4 2 10 2 14 0'),
  ),
  bread: svg(
    '<path d="M5 27c0-9 7-15 19-15s19 6 19 15c0 5-3 8-8 8H13c-5 0-8-3-8-8Z" fill="#D98A3A"/>' +
      '<path d="M5 28c1 5 4 7 8 7h22c4 0 7-2 8-7-9 3-29 3-38 0Z" fill="#B96C24"/>' +
      line('#FBE3B3', 3, 'M15 18l3 6M23 16l3 6M31 17l3 6'),
  ),
  cake: svg(
    '<path d="M5 24L31 11c7 1 12 6 12 13Z" fill="#F7A8BE"/><rect x="5" y="24" width="38" height="17" rx="2" fill="#FBE3B3"/>' +
      '<rect x="5" y="30" width="38" height="4" fill="#E4577F"/><path d="M5 24h38v3c-2 2-4 2-6 0-2 2-5 2-7 0-2 2-5 2-7 0-2 2-5 2-7 0-2 2-4 2-6 0-2 1.5-4 1.5-5 0Z" fill="#F7A8BE"/>' +
      '<circle cx="29" cy="10" r="4.5" fill="#D9402B"/>' +
      line('#4C9A3F', 2, 'M29 6c0-2 1-3 3-4'),
  ),
  iceCream: svg(
    '<path d="M14 25h20L25 45c-.5 1-1.5 1-2 0Z" fill="#D98A3A"/>' +
      line('#B96C24', 1.5, 'M18 26l9 11M30 26l-9 11') +
      '<circle cx="17" cy="19" r="8" fill="#8E5BC0"/><circle cx="31" cy="19" r="8" fill="#FFD766"/><circle cx="24" cy="11" r="8" fill="#F58CA8"/>' +
      line('#FFFFFF', 2, 'M20 9c.5-1.5 2-2.5 3.5-2.5'),
  ),
  coffee: svg(
    line('#93A892', 2.5, 'M17 13c-3-3 3-5 0-8M26 13c-3-3 3-5 0-8') +
      line('#1D6FA3', 4, 'M34 22c9-2 9 11-1 11') +
      '<path d="M7 18h28v13c0 6-4 9-9 9H16c-5 0-9-3-9-9Z" fill="#3F97CC"/><ellipse cx="21" cy="18" rx="14" ry="4" fill="#6B3517"/>' +
      '<rect x="4" y="40" width="34" height="3.5" rx="1.7" fill="#8A9C88"/>',
  ),
  beer: svg(
    line('#C9D3C2', 4.5, 'M33 20h5c3 0 4 1 4 4v7c0 3-1 4-4 4h-5') +
      '<rect x="9" y="13" width="25" height="30" rx="3.5" fill="#F2A71B"/>' +
      line('#FFD766', 3, 'M16 23v13M22 23v13M28 23v13') +
      '<circle cx="13" cy="13" r="5.5" fill="#FFFFFF"/><circle cx="21" cy="10" r="6.5" fill="#FFFFFF"/><circle cx="30" cy="13" r="5.5" fill="#FFFFFF"/><rect x="9" y="12" width="25" height="7" rx="3" fill="#FFFFFF"/>',
  ),
  plate: svg(
    '<circle cx="24" cy="24" r="14" fill="#FFFFFF" stroke="#B9C6B6" stroke-width="1.5"/><circle cx="24" cy="24" r="8.5" fill="#E9EFE4"/>' +
      line('#8A9C88', 2.5, 'M5 8v8M5 16v24M42.5 24v16') +
      line('#8A9C88', 1.8, 'M2 8v6c0 3 6 3 6 0V8') +
      '<ellipse cx="42.5" cy="15" rx="3.5" ry="7" fill="#8A9C88"/>',
  ),
};

export type DishKind = keyof typeof dishIcons;
