import type { DishKind } from '@/art/dish-icons';

/**
 * Words that decide a dish's picture. The first kind that matches wins, so "Buko pandan" is a
 * dessert before it is a buko drink, and "Garlic chicken with rice" is chicken before rice.
 */
const WORDS: [DishKind, string][] = [
  [
    'dessert',
    'halo halo|leche flan|flan|ice cream|sorbetes|turon|cake|buko pandan|mais con yelo|jelly|brownie|bibingka|puto|kakanin|biko|taho|dessert|pie|pudding|sundae|banana cue|maruya|ube',
  ],
  [
    'drink',
    'coke|cola|pepsi|sprite|royal|soda|softdrink|soft drink|iced tea|tea|milk tea|juice|shake|smoothie|beer|san mig|san miguel|red horse|wine|water|coffee|kape|latte|gulaman|lemonade|buko|drink|pitcher|bottle',
  ],
  [
    'noodles',
    'pancit|pansit|palabok|bihon|canton|spaghetti|spag|pasta|carbonara|ramen|noodle|sotanghon|lomi|mami|batchoy|miki|udon|malabon',
  ],
  ['soup', 'sinigang|bulalo|nilaga|tinola|soup|sabaw|kare kare|pochero|papaitan|lugaw|arroz caldo|goto'],
  [
    'seafood',
    'seafood|fish|isda|hipon|shrimp|prawn|crab|alimango|alimasag|pusit|squid|calamares|calamari|bangus|tilapia|tuna|salmon|tahong|mussel|talaba|oyster|lapu lapu|galunggong|kinilaw',
  ],
  ['chicken', 'chicken|manok|inasal|wing'],
  [
    'grill',
    'bbq|barbecue|barbeque|liempo|isaw|inihaw|ihaw|betamax|sisig|lechon|pork|baboy|beef|baka|steak|tapa|tocino|longganisa|crispy pata|pata|fishball|kikiam|kwek kwek|skewer',
  ],
  ['rice', 'boodle|kamayan|rice|kanin|sinangag|java|\\w*silog'],
];

const PATTERNS = WORDS.map(([kind, words]) => [kind, new RegExp(`\\b(${words})s?\\b`)] as const);

/** Guesses the kind of dish from its name. Unknown dishes get a plate. */
export function dishKind(name: string): DishKind {
  const words = name.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ');
  return PATTERNS.find(([, pattern]) => pattern.test(words))?.[0] ?? 'plate';
}
