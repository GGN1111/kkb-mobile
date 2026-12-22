import type { DishKind } from '@/art/dish-icons';

/**
 * Words that decide a dish's picture. The first line that matches wins, so whole dishes come
 * before their ingredients: "Sinigang na hipon" is a soup before it is a shrimp. A kind can
 * appear twice when only some of its words need to come early.
 */
const WORDS: [DishKind, string][] = [
  ['boodle', 'boodle|kamayan'],
  ['drink', 'root beer'],
  [
    'dessert',
    'halo halo|leche flan|flan|turon|buko pandan|buko salad|fruit salad|mais con yelo|jelly|bibingka|puto|kakanin|biko|taho|dessert|pie|pudding|banana cue|maruya',
  ],
  ['iceCream', 'ice cream|sorbetes|gelato|sundae|soft serve'],
  ['cake', '\\w*cake|brownie|muffin'],
  [
    'coffee',
    'coffee|kape|latte|cappuccino|americano|espresso|macchiato|mocha|barako|hot chocolate|tsokolate',
  ],
  ['beer', 'beer|san mig|san miguel|red horse|pilsen'],
  [
    'drink',
    'coke|cola|pepsi|sprite|royal|soda|softdrink|soft drink|tea|juice|shake|smoothie|wine|water|gulaman|lemonade|buko|drink|pitcher|bottle',
  ],
  ['pizza', 'pizza'],
  ['sizzling', 'sisig|sizzling|burger steak'],
  ['burger', '\\w*burger|slider'],
  ['fries', 'fries'],
  [
    'noodles',
    'pancit|pansit|palabok|bihon|canton|spaghetti|spag|pasta|carbonara|ramen|noodle|sotanghon|lomi|mami|batchoy|miki|udon|malabon',
  ],
  [
    'soup',
    'sinigang|bulalo|nilaga|tinola|soup|sabaw|kare kare|pochero|papaitan|lugaw|arroz caldo|goto',
  ],
  ['lumpia', 'lumpia|lumpiang|shanghai|spring roll'],
  ['dumpling', 'siomai|siopao|dumpling|gyoza|dim sum|dimsum|hakaw|wonton'],
  ['bread', 'bread|pandesal|toast|sandwich|clubhouse|hotdog|hot dog|ensaymada|tinapay'],
  ['crab', 'crab|alimango|alimasag'],
  ['shrimp', 'shrimp|hipon|prawn|gambas|sugpo|tempura'],
  [
    'seafood',
    'seafood|fish|isda|pusit|squid|calamares|calamari|bangus|tilapia|tuna|salmon|tahong|mussel|talaba|oyster|lapu lapu|galunggong|kinilaw',
  ],
  ['chicken', 'chicken|manok|inasal|wing'],
  ['egg', 'torta|tortang|omelet|omelette'],
  [
    'vegetables',
    'chopsuey|chop suey|pinakbet|pakbet|laing|ampalaya|gulay|kangkong|talong|monggo|vegetable|veggie|salad|ensalada',
  ],
  [
    'grill',
    'bbq|barbecue|barbeque|liempo|isaw|inihaw|ihaw|betamax|lechon|pork|baboy|beef|baka|steak|tapa|tocino|longganisa|crispy pata|pata|fishball|kikiam|kwek kwek|skewer',
  ],
  ['rice', 'rice|kanin|sinangag|java|\\w*silog'],
  ['egg', 'egg|itlog'],
];

const PATTERNS = WORDS.map(([kind, words]) => [kind, new RegExp(`\\b(${words})s?\\b`)] as const);

/** Guesses the kind of dish from its name. Unknown dishes get a plate. */
export function dishKind(name: string): DishKind {
  const words = name.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ');
  return PATTERNS.find(([, pattern]) => pattern.test(words))?.[0] ?? 'plate';
}
