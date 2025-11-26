const combos = [
  {
    id: 1,
    name: 'Fresh Fruit Combo',
    description: 'A perfect mix of seasonal fruits for your daily nutrition',
    price: 8.99,
    originalPrice: 11.97,
    discount: 25,
    image: '/images/combos/fruit-combo.jpg',
    products: [
      { name: 'Fresh Apples', quantity: '500g' },
      { name: 'Bananas', quantity: '500g' },
      { name: 'Oranges', quantity: '500g' }
    ],
    category: 'fruits',
    inStock: true,
    rating: 4.5,
    savings: 2.98
  },
  {
    id: 2,
    name: 'Daily Veg Combo',
    description: 'Essential vegetables for your everyday cooking needs',
    price: 5.99,
    originalPrice: 7.97,
    discount: 25,
    image: '/images/combos/veg-combo.jpg',
    products: [
      { name: 'Tomatoes', quantity: '500g' },
      { name: 'Onions', quantity: '500g' },
      { name: 'Potatoes', quantity: '1kg' }
    ],
    category: 'vegetables',
    inStock: true,
    rating: 4.3,
    savings: 1.98
  },
  {
    id: 3,
    name: 'Breakfast Combo',
    description: 'Start your day right with this healthy breakfast pack',
    price: 12.99,
    originalPrice: 16.47,
    discount: 21,
    image: '/images/combos/breakfast-combo.jpg',
    products: [
      { name: 'Fresh Milk', quantity: '1L' },
      { name: 'Bread', quantity: '1 loaf' },
      { name: 'Butter', quantity: '200g' },
      { name: 'Eggs', quantity: '6 pcs' }
    ],
    category: 'dairy',
    inStock: true,
    rating: 4.6,
    savings: 3.48
  },
  {
    id: 4,
    name: 'Salad Master Combo',
    description: 'Fresh vegetables perfect for making healthy salads',
    price: 6.99,
    originalPrice: 9.46,
    discount: 26,
    image: '/images/combos/salad-combo.jpg',
    products: [
      { name: 'Lettuce', quantity: '1 head' },
      { name: 'Cucumbers', quantity: '500g' },
      { name: 'Tomatoes', quantity: '500g' },
      { name: 'Carrots', quantity: '500g' }
    ],
    category: 'vegetables',
    inStock: true,
    rating: 4.1,
    savings: 2.47
  },
  {
    id: 5,
    name: 'Citrus Delight Combo',
    description: 'Vitamin C packed citrus fruits for immunity boost',
    price: 7.49,
    originalPrice: 9.97,
    discount: 25,
    image: '/images/combos/citrus-combo.jpg',
    products: [
      { name: 'Oranges', quantity: '1kg' },
      { name: 'Lemons', quantity: '500g' },
      { name: 'Grapefruits', quantity: '500g' }
    ],
    category: 'fruits',
    inStock: true,
    rating: 4.2,
    savings: 2.48
  },
  {
    id: 6,
    name: 'Daily Veggie Pack',
    description: 'Everyday essential vegetables for your kitchen',
    price: 199.0,
    originalPrice: 249.0,
    discount: 20,
    image: '/images/combos/daily-veggie-pack.svg',
    products: [
      { name: 'Tomato', quantity: '500g' },
      { name: 'Potato', quantity: '1kg' },
      { name: 'Onion', quantity: '1kg' },
      { name: 'Carrot', quantity: '500g' },
      { name: 'Beans', quantity: '500g' }
    ],
    category: 'vegetables',
    inStock: true,
    rating: 4.4,
    savings: 50
  },
  {
    id: 7,
    name: 'Leafy Green Combo',
    description: 'Fresh leafy greens for healthy meals',
    price: 149.0,
    originalPrice: 199.0,
    discount: 25,
    image: '/images/combos/leafy-green-combo.svg',
    products: [
      { name: 'Spinach', quantity: '2 bunches' },
      { name: 'Methi', quantity: '2 bunches' },
      { name: 'Coriander', quantity: '2 bunches' },
      { name: 'Curry Leaves', quantity: '2 bunches' }
    ],
    category: 'vegetables',
    inStock: true,
    rating: 4.6,
    savings: 50
  },
  {
    id: 8,
    name: 'Fruit Basket Combo',
    description: 'Perfect fruit basket for the family',
    price: 349.0,
    originalPrice: 429.0,
    discount: 19,
    image: '/images/combos/fruit-basket-combo.svg',
    products: [
      { name: 'Apple', quantity: '500g' },
      { name: 'Banana', quantity: '6 pcs' },
      { name: 'Orange', quantity: '500g' },
      { name: 'Grapes', quantity: '500g' },
      { name: 'Papaya', quantity: '1 pc' }
    ],
    category: 'fruits',
    inStock: true,
    rating: 4.7,
    savings: 80
  },
  {
    id: 9,
    name: 'Salad Starter Combo',
    description: 'Everything you need to make fresh salads',
    price: 189.0,
    originalPrice: 239.0,
    discount: 21,
    image: '/images/combos/salad-starter-combo.svg',
    products: [
      { name: 'Lettuce', quantity: '1 head' },
      { name: 'Cucumber', quantity: '500g' },
      { name: 'Tomato', quantity: '500g' },
      { name: 'Carrot', quantity: '500g' }
    ],
    category: 'vegetables',
    inStock: true,
    rating: 4.4,
    savings: 50
  },
  {
    id: 10,
    name: 'Weekend Special Combo',
    description: 'A mix of fruits and vegetables for family meals',
    price: 499.0,
    originalPrice: 599.0,
    discount: 17,
    image: '/images/combos/meal-prep-combo.svg',
    products: [
      { name: 'Mixed Vegetables', quantity: '3kg assorted' },
      { name: 'Mixed Fruits', quantity: '2kg assorted' }
    ],
    category: 'combo',
    inStock: true,
    rating: 4.6,
    savings: 100
  },
  {
    id: 11,
    name: 'Detox Combo',
    description: 'Detoxifying fruits and greens for a clean start',
    price: 279.0,
    originalPrice: 349.0,
    discount: 20,
    image: '/images/combos/detox-combo.svg',
    products: [
      { name: 'Kale', quantity: '2 bunches' },
      { name: 'Spinach', quantity: '2 bunches' },
      { name: 'Cucumber', quantity: '500g' },
      { name: 'Lemon', quantity: '4 pcs' },
      { name: 'Apple', quantity: '500g' }
    ],
    category: 'health',
    inStock: true,
    rating: 4.5,
    savings: 70
  },
  {
    id: 12,
    name: 'Kids Fruit Box',
    description: 'Fresh and tasty fruits that kids love',
    price: 259.0,
    originalPrice: 319.0,
    discount: 19,
    image: '/images/combos/kids-fruit-box.svg',
    products: [
      { name: 'Banana', quantity: '6 pcs' },
      { name: 'Apple', quantity: '500g' },
      { name: 'Strawberry', quantity: '250g' },
      { name: 'Watermelon', quantity: '1/2 pc' }
    ],
    category: 'fruits',
    inStock: true,
    rating: 4.7,
    savings: 60
  }
];

export default combos;
