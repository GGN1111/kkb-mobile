import { barkadaColors, brand, palettes } from '@/theme';

/** WCAG 2 contrast ratio between two hex colors. */
function contrast(first: string, second: string): number {
  const luminance = (hex: string) => {
    const [red, green, blue] = [1, 3, 5].map((start) => {
      const channel = parseInt(hex.slice(start, start + 2), 16) / 255;
      return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * red! + 0.7152 * green! + 0.0722 * blue!;
  };
  const [light, dark] = [luminance(first), luminance(second)].sort((a, b) => b - a);
  return (light! + 0.05) / (dark! + 0.05);
}

const MIN_TEXT_CONTRAST = 4.5;

describe.each(Object.entries(palettes))('%s colors', (_name, palette) => {
  const surfaces = ['background', 'surface', 'okSurface', 'warnSurface'] as const;
  const texts = ['text', 'textMuted', 'danger'] as const;
  const pairs = surfaces.flatMap((surface) => texts.map((text) => [text, surface] as const));

  test.each(pairs)('%s is readable on %s', (text, surface) => {
    expect(contrast(palette[text], palette[surface])).toBeGreaterThanOrEqual(MIN_TEXT_CONTRAST);
  });

  test('button text is readable', () => {
    expect(contrast(palette.onPrimary, palette.primary)).toBeGreaterThanOrEqual(MIN_TEXT_CONTRAST);
  });
});

test('brand colors are readable', () => {
  expect(contrast(brand.onLeaf, brand.leaf)).toBeGreaterThanOrEqual(MIN_TEXT_CONTRAST);
  expect(contrast(brand.onLeafMuted, brand.leaf)).toBeGreaterThanOrEqual(MIN_TEXT_CONTRAST);
  expect(contrast(brand.onMango, brand.mango)).toBeGreaterThanOrEqual(MIN_TEXT_CONTRAST);
});

test.each(barkadaColors)('avatar text is readable on $background', ({ background, text }) => {
  expect(contrast(background, text)).toBeGreaterThanOrEqual(MIN_TEXT_CONTRAST);
});
