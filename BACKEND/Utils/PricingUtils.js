// Pricing configuration in LKR
const BASE_TYPE_PRICE_LKR = {
  ring: 50000,
  necklace_or_pendant: 120000,
  earrings: 80000,
  bracelets_or_bangles: 100000,
  other: 60000,
};

const METAL_BASE_MULTIPLIER = {
  gold: 1.0,
  silver: 0.5,
};

const KARAT_MULTIPLIER = {
  // Applies only when metal is gold
  k22: 1.0,
  k24: 1.15,
};

const GEM_PRICE_LKR = {
  diamond: 150000,
  ruby: 40000,
  sapphire: 60000,
  emerald: 70000,
};

function normalizeType(type) {
  switch (type) {
    case 'rings':
    case 'ring':
      return 'ring';
    case 'necklace':
    case 'pendant':
    case 'necklace_or_pendant':
      return 'necklace_or_pendant';
    case 'earrings':
      return 'earrings';
    case 'bracelets':
    case 'bangles':
    case 'bracelets_or_bangles':
      return 'bracelets_or_bangles';
    default:
      return 'other';
  }
}

function calculateSubtotalLkr(options) {
  const {
    type,
    metal,
    karat, // '22' | '24' | undefined
    gems = [],
    quantity = 1,
  } = options;

  const normalizedType = normalizeType(type);
  const baseTypePrice = BASE_TYPE_PRICE_LKR[normalizedType] ?? BASE_TYPE_PRICE_LKR.other;
  const metalMultiplier = METAL_BASE_MULTIPLIER[metal] ?? 1.0;

  let karatMultiplier = 1.0;
  if (metal === 'gold') {
    if (karat === '24') karatMultiplier = KARAT_MULTIPLIER.k24;
    else karatMultiplier = KARAT_MULTIPLIER.k22; // default 22k for gold if not specified
  }

  const gemsTotal = gems.reduce((sum, gem) => sum + (GEM_PRICE_LKR[gem] ?? 0), 0);

  const itemPrice = baseTypePrice * metalMultiplier * karatMultiplier + gemsTotal;
  const subtotal = Math.max(0, Math.round(itemPrice * quantity));
  return subtotal;
}

module.exports = {
  BASE_TYPE_PRICE_LKR,
  METAL_BASE_MULTIPLIER,
  KARAT_MULTIPLIER,
  GEM_PRICE_LKR,
  calculateSubtotalLkr,
};
