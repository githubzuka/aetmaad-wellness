 /**
 * Single source of truth for the ASHVA product catalog.
 * Used by the catalog page, the order page and the home showcase so the
 * product list only has to be updated in one place.
 * Images live in /public/images.
 *
 * The catalog contains exactly one product — the ASHVA Equine Nutrition Mix —
 * available in three pack sizes: 1 kg, 2 kg and 5 kg.
 */
export const CATALOG_PRODUCTS = [
  {
    _id: 'ashva-mix-1kg',
    name: 'ASHVA Equine Nutrition Mix (1 kg)',
    weight: '1 kg Pouch',
    size: '1kg',
    category: 'mix',
    description:
      'Trial & daily upkeep pack for one horse. Natural blend that supports stamina, digestion, immunity, hoof strength and a healthy coat.',
    retailPrice: 250,
    bulkPrice: 210,
    image: '/images/1kgmix.png',
    stock: 200,
    tag: 'Best for Trial',
    featured: false,
    serving: 'Approx. 25 days',
    benefits: [
      'Boosts daily energy & endurance',
      'Supports healthy digestion',
      'Stronger hooves & a shiny coat',
    ],
  },
  {
    _id: 'ashva-mix-2kg',
    name: 'ASHVA Equine Nutrition Mix (2 kg)',
    weight: '2 kg Pack',
    size: '2kg',
    category: 'mix',
    description:
      'Perfect monthly pack for working horses. Scientifically balanced minerals, herbs and probiotics for energy, gut health and shiny coat.',
    retailPrice: 480,
    bulkPrice: 420,
    image: '/images/2kgmix.png',
    stock: 150,
    tag: 'Most Popular',
    featured: true,
    serving: 'Approx. 50 days',
    benefits: [
      'Balanced minerals, herbs & probiotics',
      'Gut health for working horses',
      'Faster recovery after workouts',
    ],
  },
  {
    _id: 'ashva-mix-5kg',
    name: 'ASHVA Equine Nutrition Mix (5 kg)',
    weight: '5 kg Value Bag',
    size: '5kg',
    category: 'mix',
    description:
      'Best value family/stables pack. Long-term daily nutrition support for performance, endurance and rapid post-workout recovery.',
    retailPrice: 900,
    bulkPrice: 780,
    image: '/images/5kgmix.jpg',
    stock: 100,
    tag: 'Best Value',
    featured: false,
    serving: 'Approx. 4 months',
    benefits: [
      'Best price per kg',
      'Long-term stamina & performance',
      'Ideal for stables with 2+ horses',
    ],
  },
];

/**
 * Find a catalog product by its id (used by the order page when the
 * backend is unreachable).
 */
export const getCatalogProduct = (id) =>
  CATALOG_PRODUCTS.find((p) => p._id === id) || null;

export default CATALOG_PRODUCTS;
