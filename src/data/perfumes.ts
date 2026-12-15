export type ScentFamily =
  | 'Oud & Spice'
  | 'Floral Bloom'
  | 'Velvet Musk'
  | 'Fresh Aquatic'
  | 'Botanical Eden'
  | 'Dark Gourmand';

export interface SizeOption {
  ml: number;
  label: string;
  price: number;
}

export interface ScentMovement {
  numeral: string;
  stage: string;
  titleLine1: string;
  titleLine2: string;
  story: string;
  notes: string[];
  window: string;
}

export interface BottleShaderProfile {
  targetColor: string;
  illuminatedColor: string;
  darkColor: string;
  deepCore: string;
  warmBleed: string;
  capColor: string;
  capRoughness: number;
  knurlRoughness: number;
  causticRgbaInner: string;
  causticRgbaMid: string;
  foilPrimary: string;
  foilHighlight: string;
  foilEdge: string;
}

export interface RawSpecimen {
  label: string;
  image: string;
}

export interface PerfumeProduct {
  id: string;
  name: string;
  subtitle: string;
  family: ScentFamily;
  concentration: string;
  isFlagship: boolean;
  isSampleEdition: boolean;
  tagline: string;
  description: string;
  image: string;
  boutiqueImage: string;
  cutoutImage: string;
  rawPalette: {
    ribbonPrimary: string;
    ribbonSecondary: string;
    ribbonHighlight: string;
    causticRgba: string;
  };
  rawSpecimens: [RawSpecimen, RawSpecimen, RawSpecimen];
  imageAlt: string;
  longevity: string;
  sillage: string;
  season: string;
  moodLabel: string;
  moodHint: string;
  notes: {
    top: string[];
    heart: string[];
    base: string[];
  };
  movements: [ScentMovement, ScentMovement, ScentMovement];
  sizes: SizeOption[];
  shader: BottleShaderProfile;
}

const inrFormatter = new Intl.NumberFormat('en-IN');

export function formatInr(amount: number): string {
  return `₹${inrFormatter.format(amount)}`;
}

export const SAME_DAY_DELIVERY_NOTE = 'Order now and get delivered today.';
export const FREE_DELIVERY_THRESHOLD = 1999;
export const STANDARD_DELIVERY_FEE = 149;

export const PERFUMES: PerfumeProduct[] = [
  {
    id: 'turkish-ayzor',
    name: 'AYZOR',
    subtitle: 'Turkish Oud',
    family: 'Oud & Spice',
    concentration: 'Extrait de Parfum 32%',
    isFlagship: true,
    isSampleEdition: false,
    tagline: 'Smoked Turkish oud layered over crimson saffron, damask rose, and dark amber.',
    description:
      'Our flagship extrait opens with spiced Kashmiri saffron and crushed crimson rose before settling into rich aged Turkish oud, sacred incense resin, and warm smoked leather.',
    image: './images/bottle-elixir.jpg',
    boutiqueImage: './images/boutique-ayzor.jpg',
    cutoutImage: './images/cutout-ayzor.png',
    rawPalette: {
      ribbonPrimary: '#7C0E18',
      ribbonSecondary: '#C84C54',
      ribbonHighlight: '#E79CA0',
      causticRgba: 'rgba(156, 20, 32, 0.34)',
    },
    rawSpecimens: [
      { label: 'Kashmiri Saffron', image: './images/note-saffron.png' },
      { label: 'Aged Turkish Oud', image: './images/note-oud.png' },
      { label: 'Olibanum Resin', image: './images/note-resin.png' },
    ],
    imageAlt:
      'AYZOR Turkish Oud in a satin-frosted crimson bottle with an 18k diamond-knurled gold cap',
    longevity: '12+ hours on skin',
    sillage: 'Commanding & enveloping',
    season: 'Evenings and grand occasions',
    moodLabel: 'Commanding Evening',
    moodHint: 'Aged Turkish oud, crimson saffron, smoked leather',
    notes: {
      top: ['Kashmiri Saffron', 'Turkish Rose Petal', 'Pink Peppercorn'],
      heart: ['Aged Turkish Oud', 'Smoked Cedarwood', 'Olibanum Resin'],
      base: ['Black Ambergris', 'Warm Suede Leather', 'Dry Sandalwood'],
    },
    movements: [
      {
        numeral: 'I',
        stage: 'First Mist',
        titleLine1: 'Turkish Rose &',
        titleLine2: 'Kashmiri Saffron',
        story:
          'Dry saffron threads ignite against crushed pink pepper and dark Anatolian rose petals the instant the mist warms on skin.',
        notes: ['Kashmiri Saffron', 'Turkish Rose Petal', 'Pink Peppercorn'],
        window: '0 to 20 minutes',
      },
      {
        numeral: 'II',
        stage: 'Heart on Skin',
        titleLine1: 'Aged Turkish Oud &',
        titleLine2: 'Smoked Cedar',
        story:
          'As heat builds, resinous aged oud wood unfurls alongside smoldering cedar and sacred Omani incense smoke.',
        notes: ['Aged Turkish Oud', 'Smoked Cedarwood', 'Olibanum Resin'],
        window: '1 to 5 hours',
      },
      {
        numeral: 'III',
        stage: 'Midnight Trail',
        titleLine1: 'Black Ambergris &',
        titleLine2: 'Warm Leather',
        story:
          'Deep mineral ambergris binds with supple smoked suede and Mysore sandalwood, holding past midnight.',
        notes: ['Black Ambergris', 'Warm Suede Leather', 'Dry Sandalwood'],
        window: '6 to 12+ hours',
      },
    ],
    sizes: [
      { ml: 50, label: '50 mL', price: 2899 },
      { ml: 100, label: '100 mL', price: 4699 },
      { ml: 15, label: '15 mL', price: 1199 },
    ],
    shader: {
      targetColor: '#780b13',
      illuminatedColor: '#bd1620',
      darkColor: '#48050b',
      deepCore: '#260306',
      warmBleed: '#9c1922',
      capColor: '#c4a064',
      capRoughness: 0.17,
      knurlRoughness: 0.46,
      causticRgbaInner: 'rgba(148, 12, 22, 0.56)',
      causticRgbaMid: 'rgba(98, 8, 15, 0.24)',
      foilPrimary: '#ebd8b4',
      foilHighlight: '#fff6e4',
      foilEdge: '#36130e',
    },
  },
  {
    id: 'adae-qayra',
    name: 'QAYRA',
    subtitle: 'Adae Bloom',
    family: 'Floral Bloom',
    concentration: 'Extrait de Parfum 28%',
    isFlagship: false,
    isSampleEdition: false,
    tagline: 'Luminous Adae rose petals, white peach nectar, and sheer cashmere musk.',
    description:
      'Radiant and unapologetically graceful. Sun-warmed white peach and Italian bergamot melt into velvety Adae bloom petals, jasmine sambac, and a whisper of vanilla cashmere.',
    image: './images/bottle-qayra.jpg',
    boutiqueImage: './images/boutique-qayra.jpg',
    cutoutImage: './images/cutout-qayra.png',
    rawPalette: {
      ribbonPrimary: '#8E253D',
      ribbonSecondary: '#D47B8E',
      ribbonHighlight: '#F0BAC4',
      causticRgba: 'rgba(168, 42, 72, 0.30)',
    },
    rawSpecimens: [
      { label: 'Adae Rose Bloom', image: './images/note-rose.png' },
      { label: 'White Peach Nectar', image: './images/note-iris-blossom.png' },
      { label: 'Vanilla Orchid', image: './images/note-amber.png' },
    ],
    imageAlt:
      'QAYRA Adae Bloom in a satin-frosted rose-garnet bottle with a brushed champagne-gold cap',
    longevity: '10 to 12 hours',
    sillage: 'Luminous & magnetic',
    season: 'Daylight to golden evening',
    moodLabel: 'Velvet Bloom',
    moodHint: 'Adae rose petals, white peach, cashmere musk',
    notes: {
      top: ['White Peach Nectar', 'Italian Bergamot', 'Mandarin Blossom'],
      heart: ['Adae Rose Bloom', 'Jasmine Sambac', 'Peony Silk'],
      base: ['Sheer White Musk', 'Cashmere Wood', 'Vanilla Orchid'],
    },
    movements: [
      {
        numeral: 'I',
        stage: 'First Mist',
        titleLine1: 'White Peach &',
        titleLine2: 'Mandarin Blossom',
        story:
          'Sun-ripened peach skin and sparkling bergamot lift cleanly into the air with soft citrus radiance.',
        notes: ['White Peach Nectar', 'Italian Bergamot', 'Mandarin Blossom'],
        window: '0 to 20 minutes',
      },
      {
        numeral: 'II',
        stage: 'Heart on Skin',
        titleLine1: 'Adae Rose &',
        titleLine2: 'Jasmine Sambac',
        story:
          'Full-bloom crimson petals and nocturnal jasmine unfold like silk warmed by late afternoon sun.',
        notes: ['Adae Rose Bloom', 'Jasmine Sambac', 'Peony Silk'],
        window: '1 to 5 hours',
      },
      {
        numeral: 'III',
        stage: 'Midnight Trail',
        titleLine1: 'Cashmere Wood &',
        titleLine2: 'Vanilla Orchid',
        story:
          'Soft skin musks and creamy orchid settle close to the collarbone with effortless elegance.',
        notes: ['Sheer White Musk', 'Cashmere Wood', 'Vanilla Orchid'],
        window: '6 to 12 hours',
      },
    ],
    sizes: [
      { ml: 50, label: '50 mL', price: 2699 },
      { ml: 100, label: '100 mL', price: 4399 },
      { ml: 15, label: '15 mL', price: 1099 },
    ],
    shader: {
      targetColor: '#9c2340',
      illuminatedColor: '#ca3c5c',
      darkColor: '#691227',
      deepCore: '#380713',
      warmBleed: '#cc4564',
      capColor: '#d1b07c',
      capRoughness: 0.16,
      knurlRoughness: 0.26,
      causticRgbaInner: 'rgba(176, 44, 76, 0.34)',
      causticRgbaMid: 'rgba(140, 28, 56, 0.15)',
      foilPrimary: '#ebd09a',
      foilHighlight: '#fff2d0',
      foilEdge: '#36131c',
    },
  },
  {
    id: 'reve-blanc',
    name: 'RÊVE BLANC',
    subtitle: 'Main Character',
    family: 'Velvet Musk',
    concentration: 'Eau de Parfum 26%',
    isFlagship: false,
    isSampleEdition: false,
    tagline: 'Florentine iris butter, crisp pear skin, and unmistakable skin-warm amber.',
    description:
      'Composed to turn heads quietly the moment you enter a room. Luminous white pear and Florentine orris butter glide into spun ambrette seed, golden ambrox, and toasted sandalwood milk.',
    image: './images/bottle-albatre.jpg',
    boutiqueImage: './images/boutique-reve.jpg',
    cutoutImage: './images/cutout-reve.png',
    rawPalette: {
      ribbonPrimary: '#A58656',
      ribbonSecondary: '#D8C29E',
      ribbonHighlight: '#EFE2CB',
      causticRgba: 'rgba(182, 150, 96, 0.28)',
    },
    rawSpecimens: [
      { label: 'Florentine Orris', image: './images/note-iris-blossom.png' },
      { label: 'Golden Ambrox', image: './images/note-resin.png' },
      { label: 'Sandalwood Milk', image: './images/note-oud.png' },
    ],
    imageAlt:
      'RÊVE BLANC Main Character in a satin-frosted champagne-ivory bottle with a polished silver cap',
    longevity: '9 to 11 hours',
    sillage: 'Confident & radiant',
    season: 'Year-round signature',
    moodLabel: 'Main Character',
    moodHint: 'Florentine iris, crisp pear, radiant skin amber',
    notes: {
      top: ['Crisp White Pear', 'Ambrette Seed', 'Pink Aldehydes'],
      heart: ['Florentine Orris Butter', 'White Tea Blossom', 'Neroli'],
      base: ['Golden Ambrox', 'Sandalwood Milk', 'Clean Skin Musk'],
    },
    movements: [
      {
        numeral: 'I',
        stage: 'First Mist',
        titleLine1: 'White Pear &',
        titleLine2: 'Ambrette Seed',
        story:
          'Effortless crisp pear and airy aldehydes catch attention with sunlit clarity and poise.',
        notes: ['Crisp White Pear', 'Ambrette Seed', 'Pink Aldehydes'],
        window: '0 to 20 minutes',
      },
      {
        numeral: 'II',
        stage: 'Heart on Skin',
        titleLine1: 'Florentine Orris &',
        titleLine2: 'White Tea',
        story:
          'Three-year aged iris butter brings a poised, creamy suede texture steeped in delicate neroli.',
        notes: ['Florentine Orris Butter', 'White Tea Blossom', 'Neroli'],
        window: '1 to 4 hours',
      },
      {
        numeral: 'III',
        stage: 'Midnight Trail',
        titleLine1: 'Golden Ambrox &',
        titleLine2: 'Sandalwood Milk',
        story:
          'Radiant skin-amplifying amber and silky sandalwood linger effortlessly from morning into night.',
        notes: ['Golden Ambrox', 'Sandalwood Milk', 'Clean Skin Musk'],
        window: '5 to 11 hours',
      },
    ],
    sizes: [
      { ml: 50, label: '50 mL', price: 2499 },
      { ml: 100, label: '100 mL', price: 3999 },
      { ml: 15, label: '15 mL', price: 999 },
    ],
    shader: {
      targetColor: '#b59456',
      illuminatedColor: '#d4b87c',
      darkColor: '#876c3a',
      deepCore: '#54401d',
      warmBleed: '#d9c08c',
      capColor: '#d6d9de',
      capRoughness: 0.10,
      knurlRoughness: 0.18,
      causticRgbaInner: 'rgba(198, 170, 110, 0.28)',
      causticRgbaMid: 'rgba(181, 148, 86, 0.12)',
      foilPrimary: '#f5f0e6',
      foilHighlight: '#ffffff',
      foilEdge: '#473e30',
    },
  },
  {
    id: 'lueur-blanche',
    name: 'LUEUR BLANCHE',
    subtitle: 'Cool Water',
    family: 'Fresh Aquatic',
    concentration: 'Eau de Parfum 24%',
    isFlagship: false,
    isSampleEdition: false,
    tagline: 'Crushed glacier mint, Mediterranean sea salt, and crisp driftwood cedar.',
    description:
      'Pure coastal clarity bottled for scorching afternoons and crisp mornings. Wild sea mist, Calabrian lemon, and frosted mint glide over aromatic lavender, blue sage, and clean white cedar.',
    image: './images/bottle-lueur.jpg',
    boutiqueImage: './images/boutique-lueur.jpg',
    cutoutImage: './images/cutout-lueur.png',
    rawPalette: {
      ribbonPrimary: '#24586E',
      ribbonSecondary: '#7EAAB8',
      ribbonHighlight: '#C5DDE4',
      causticRgba: 'rgba(38, 108, 138, 0.28)',
    },
    rawSpecimens: [
      { label: 'Sea Salt Mist', image: './images/note-sea-crystal.png' },
      { label: 'Blue Coastal Sage', image: './images/note-green-leaf.png' },
      { label: 'White Cedar', image: './images/note-oud.png' },
    ],
    imageAlt:
      'LUEUR BLANCHE Cool Water in a satin-frosted oceanic slate-blue bottle with a brushed platinum cap',
    longevity: '8 to 10 hours',
    sillage: 'Crisp & invigorating',
    season: 'Warm days and travel',
    moodLabel: 'Coastal Clarity',
    moodHint: 'Mediterranean sea salt, glacier mint, clean driftwood',
    notes: {
      top: ['Sea Salt Mist', 'Calabrian Lemon', 'Crushed Mint Leaf'],
      heart: ['Blue Coastal Sage', 'Wild Rosemary', 'Neroli Water'],
      base: ['Sun-Bleached Driftwood', 'White Cedar', 'Mineral Musk'],
    },
    movements: [
      {
        numeral: 'I',
        stage: 'First Mist',
        titleLine1: 'Sea Salt Mist &',
        titleLine2: 'Crushed Mint',
        story:
          'An immediate rush of cold ocean spray, zesty Calabrian lemon peel, and crisp crushed mint leaves.',
        notes: ['Sea Salt Mist', 'Calabrian Lemon', 'Crushed Mint Leaf'],
        window: '0 to 20 minutes',
      },
      {
        numeral: 'II',
        stage: 'Heart on Skin',
        titleLine1: 'Coastal Sage &',
        titleLine2: 'Wild Rosemary',
        story:
          'Aromatic Mediterranean herbs warm gently under sunlight, grounded by translucent neroli water.',
        notes: ['Blue Coastal Sage', 'Wild Rosemary', 'Neroli Water'],
        window: '1 to 4 hours',
      },
      {
        numeral: 'III',
        stage: 'Midnight Trail',
        titleLine1: 'White Cedar &',
        titleLine2: 'Mineral Driftwood',
        story:
          'Clean sun-bleached driftwood and dry mineral musk leave an airy, tailored freshness all day.',
        notes: ['Sun-Bleached Driftwood', 'White Cedar', 'Mineral Musk'],
        window: '5 to 10 hours',
      },
    ],
    sizes: [
      { ml: 50, label: '50 mL', price: 2299 },
      { ml: 100, label: '100 mL', price: 3799 },
      { ml: 15, label: '15 mL', price: 949 },
    ],
    shader: {
      targetColor: '#1a556e',
      illuminatedColor: '#2d7d9c',
      darkColor: '#0e3647',
      deepCore: '#061a24',
      warmBleed: '#3b8ead',
      capColor: '#d4d8de',
      capRoughness: 0.12,
      knurlRoughness: 0.20,
      causticRgbaInner: 'rgba(40, 120, 152, 0.30)',
      causticRgbaMid: 'rgba(26, 85, 110, 0.14)',
      foilPrimary: '#eef4f8',
      foilHighlight: '#ffffff',
      foilEdge: '#0f2733',
    },
  },
  {
    id: 'secret-damour',
    name: "SECRET D'AMOUR",
    subtitle: 'Eden Secret',
    family: 'Botanical Eden',
    concentration: 'Extrait de Parfum 28%',
    isFlagship: false,
    isSampleEdition: false,
    tagline: 'Crushed green fig leaf, forbidden orchard pear, and velvet oakmoss.',
    description:
      'A lush hidden garden after summer rain. Dewy green fig leaf and crisp orchard apple open onto wild honeysuckle, blackcurrant bud, and sensual mossy cedarwood.',
    image: './images/bottle-sylve.jpg',
    boutiqueImage: './images/boutique-secret.jpg',
    cutoutImage: './images/cutout-secret.png',
    rawPalette: {
      ribbonPrimary: '#1D4D33',
      ribbonSecondary: '#669B79',
      ribbonHighlight: '#B4D6BE',
      causticRgba: 'rgba(32, 92, 58, 0.28)',
    },
    rawSpecimens: [
      { label: 'Green Fig Leaf', image: './images/note-green-leaf.png' },
      { label: 'Damask Rose', image: './images/note-rose.png' },
      { label: 'Sensual Amber', image: './images/note-resin.png' },
    ],
    imageAlt:
      "SECRET D'AMOUR Eden Secret in a satin-frosted emerald botanical bottle with a champagne-gold cap",
    longevity: '10 to 12 hours',
    sillage: 'Intoxicating & lush',
    season: 'Monsoon, spring and twilight',
    moodLabel: 'Hidden Garden',
    moodHint: 'Green fig leaf, blackcurrant bud, velvet oakmoss',
    notes: {
      top: ['Green Fig Leaf', 'Blackcurrant Bud', 'Crisp Orchard Pear'],
      heart: ['Wild Honeysuckle', 'Damask Rose', 'Violet Leaf'],
      base: ['Velvet Oakmoss', 'Atlas Cedar', 'Sensual Amber'],
    },
    movements: [
      {
        numeral: 'I',
        stage: 'First Mist',
        titleLine1: 'Green Fig Leaf &',
        titleLine2: 'Blackcurrant Bud',
        story:
          'Dew-covered orchard leaves and crushed dark cassis bud evoke a secret walled garden at dusk.',
        notes: ['Green Fig Leaf', 'Blackcurrant Bud', 'Crisp Orchard Pear'],
        window: '0 to 20 minutes',
      },
      {
        numeral: 'II',
        stage: 'Heart on Skin',
        titleLine1: 'Wild Honeysuckle &',
        titleLine2: 'Violet Leaf',
        story:
          'Sweet nocturnal blossoms entwine with verdant violet leaf and velvety rose petals.',
        notes: ['Wild Honeysuckle', 'Damask Rose', 'Violet Leaf'],
        window: '1 to 5 hours',
      },
      {
        numeral: 'III',
        stage: 'Midnight Trail',
        titleLine1: 'Velvet Oakmoss &',
        titleLine2: 'Warm Amber',
        story:
          'Earthy oakmoss and glowing resinous amber create an intimate, unforgettable embrace.',
        notes: ['Velvet Oakmoss', 'Atlas Cedar', 'Sensual Amber'],
        window: '6 to 12 hours',
      },
    ],
    sizes: [
      { ml: 50, label: '50 mL', price: 2599 },
      { ml: 100, label: '100 mL', price: 4199 },
      { ml: 15, label: '15 mL', price: 1049 },
    ],
    shader: {
      targetColor: '#18472e',
      illuminatedColor: '#286b46',
      darkColor: '#0e2d1c',
      deepCore: '#06150d',
      warmBleed: '#2d754e',
      capColor: '#d9c598',
      capRoughness: 0.20,
      knurlRoughness: 0.26,
      causticRgbaInner: 'rgba(34, 96, 62, 0.30)',
      causticRgbaMid: 'rgba(24, 71, 46, 0.14)',
      foilPrimary: '#ebd9a7',
      foilHighlight: '#fff8e0',
      foilEdge: '#14261b',
    },
  },
  {
    id: 'velours-noir',
    name: 'VELOURS NOIR',
    subtitle: 'Marshmallow',
    family: 'Dark Gourmand',
    concentration: 'Extrait de Parfum 30%',
    isFlagship: false,
    isSampleEdition: false,
    tagline: 'Toasted marshmallow cloud, dark roasted tonka, and smoked Madagascar vanilla.',
    description:
      'Decadent, dark, and irresistibly plush. Whipped toasted marshmallow and black cherry liqueur melt over roasted tonka bean, dark cacao, and velvety smoked vanilla.',
    image: './images/bottle-velours.jpg',
    boutiqueImage: './images/boutique-velours.jpg',
    cutoutImage: './images/cutout-velours.png',
    rawPalette: {
      ribbonPrimary: '#521E30',
      ribbonSecondary: '#A86274',
      ribbonHighlight: '#DEB0BA',
      causticRgba: 'rgba(116, 44, 66, 0.30)',
    },
    rawSpecimens: [
      { label: 'Black Cherry', image: './images/note-rose.png' },
      { label: 'Roasted Tonka', image: './images/note-amber.png' },
      { label: 'Smoked Benzoin', image: './images/note-oud.png' },
    ],
    imageAlt:
      'VELOURS NOIR Marshmallow in a satin-frosted dark plum-amber bottle with a smoked bronze-gold cap',
    longevity: '12+ hours on skin',
    sillage: 'Plush & addictive',
    season: 'Late nights and cool weather',
    moodLabel: 'Midnight Gourmand',
    moodHint: 'Toasted marshmallow, roasted tonka, smoked vanilla',
    notes: {
      top: ['Toasted Marshmallow', 'Black Cherry', 'Roasted Almond'],
      heart: ['Madagascar Vanilla Bean', 'Dark Cacao', 'Heliotrope'],
      base: ['Roasted Tonka Bean', 'Smoked Benzoin', 'Velvet Musk'],
    },
    movements: [
      {
        numeral: 'I',
        stage: 'First Mist',
        titleLine1: 'Toasted Marshmallow &',
        titleLine2: 'Black Cherry',
        story:
          'Caramelized sugar warmth meets dark crushed cherry and toasted almond in an intoxicating opening.',
        notes: ['Toasted Marshmallow', 'Black Cherry', 'Roasted Almond'],
        window: '0 to 20 minutes',
      },
      {
        numeral: 'II',
        stage: 'Heart on Skin',
        titleLine1: 'Madagascar Vanilla &',
        titleLine2: 'Dark Cacao',
        story:
          'Rich unsweetened cacao balances creamy vanilla bean pod and powdery twilight heliotrope.',
        notes: ['Madagascar Vanilla Bean', 'Dark Cacao', 'Heliotrope'],
        window: '1 to 5 hours',
      },
      {
        numeral: 'III',
        stage: 'Midnight Trail',
        titleLine1: 'Roasted Tonka &',
        titleLine2: 'Smoked Benzoin',
        story:
          'Warm amber benzoin tears and smoky tonka leave a plush, addictive veil on coats and skin.',
        notes: ['Roasted Tonka Bean', 'Smoked Benzoin', 'Velvet Musk'],
        window: '6 to 12+ hours',
      },
    ],
    sizes: [
      { ml: 50, label: '50 mL', price: 2799 },
      { ml: 100, label: '100 mL', price: 4499 },
      { ml: 15, label: '15 mL', price: 1149 },
    ],
    shader: {
      targetColor: '#4e1e2e',
      illuminatedColor: '#7a3046',
      darkColor: '#30101b',
      deepCore: '#18070d',
      warmBleed: '#8c3d52',
      capColor: '#a68356',
      capRoughness: 0.22,
      knurlRoughness: 0.28,
      causticRgbaInner: 'rgba(122, 48, 70, 0.34)',
      causticRgbaMid: 'rgba(78, 30, 46, 0.16)',
      foilPrimary: '#e3be74',
      foilHighlight: '#fff1cc',
      foilEdge: '#240c14',
    },
  },
];

export const DISCOVERY_COFFRET = {
  id: 'discovery-coffret',
  name: 'La Collection Coffret',
  subtitle: 'All Six 10 mL Travel Sprays',
  price: 2199,
  image: './images/discovery-coffret.jpg',
  imageAlt:
    'Open matte off-white linen presentation box holding JAG & HARRY\'S travel perfume sprays',
  description:
    'Live with all six JAG & HARRY\'S creations across morning light and late evenings before choosing your signature bottle. Order now and get delivered today.',
};

export const COMPLIMENTARY_SAMPLES = [
  'Ayzor Turkish Oud (2 mL)',
  'Qayra Adae Bloom (2 mL)',
  'Rêve Blanc Main Character (2 mL)',
  'Lueur Blanche Cool Water (2 mL)',
  "Secret d'Amour Eden Secret (2 mL)",
  'Velours Noir Marshmallow (2 mL)',
];
