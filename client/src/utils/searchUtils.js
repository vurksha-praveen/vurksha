import Fuse from 'fuse.js';
import { calculateProductPrice } from './priceUtils';

// Search highlighting utility
export const highlightSearchTerm = (text, searchTerm) => {
  if (!text || !searchTerm) return text;

  const regex = new RegExp(`(${searchTerm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
  const parts = text.split(regex);

  return parts.map((part, index) =>
    regex.test(part) ? `<mark class="bg-yellow-200 text-gray-900 px-1 rounded">${part}</mark>` : part
  ).join('');
};

// React component version for JSX
export const HighlightedText = ({ text, searchTerm }) => {
  if (!text || !searchTerm) return text;

  const regex = new RegExp(`(${searchTerm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
  const parts = text.split(regex);

  return (
    <>
      {parts.map((part, index) =>
        regex.test(part) ? (
          <mark key={index} className="bg-yellow-200 text-gray-900 px-1 rounded">
            {part}
          </mark>
        ) : (
          part
        )
      )}
    </>
  );
};

// Product synonyms mapping for enhanced search
export const PRODUCT_SYNONYMS = {
  // Fruits
  'mango': ['mangoes', 'mangos', 'aam', 'aams'],
  'apple': ['apples', 'seb', 'sebs'],
  'banana': ['bananas', 'kela', 'kelas', 'plantain', 'plantains'],
  'orange': ['oranges', 'narangi', 'narangis', 'santra', 'santras'],
  'grapes': ['grape', 'angur', 'angurs'],
  'papaya': ['papayas', 'papeeta', 'papeetas'],
  'pineapple': ['pineapples', 'ananas', 'ananasas'],
  'guava': ['guavas', 'amrud', 'amruds'],
  'pomegranate': ['pomegranates', 'anaar', 'anaars'],
  'watermelon': ['watermelons', 'tarbooz', 'tarboozs'],

  // Vegetables
  'tomato': ['tomatoes', 'tamatar', 'tamatars'],
  'potato': ['potatoes', 'aalu', 'aalus'],
  'onion': ['onions', 'pyaz', 'pyazs'],
  'carrot': ['carrots', 'gajar', 'gajars'],
  'cucumber': ['cucumbers', 'kheera', 'kheeras'],
  'cabbage': ['cabbages', 'patta gobhi', 'patta gobhis'],
  'spinach': ['spinaches', 'palak', 'palaks'],
  'okra': ['okras', 'bhindi', 'bhindis'],
  'eggplant': ['eggplants', 'baingan', 'baingans'],
  'cauliflower': ['cauliflowers', 'phool gobhi', 'phool gobhis'],
  'broccoli': ['broccolis', 'hari phool gobhi'],
  'capsicum': ['capsicums', 'bell pepper', 'bell peppers', 'shimla mirch'],
  'chili': ['chilies', 'chillies', 'mirch', 'mirchs'],
  'garlic': ['garlics', 'lehsun', 'lehsuns'],
  'ginger': ['gingers', 'adrak', 'adraks'],
  'lettuce': ['lettuces', 'salad patta', 'salad pattas'],

  // Dairy
  'milk': ['milks', 'dudh', 'dudhs'],
  'curd': ['curds', 'yogurt', 'yogurts', 'dahi', 'dahis'],
  'cheese': ['cheeses', 'paneer', 'paneers'],
  'butter': ['butters', 'makhan', 'makhans'],
  'ghee': ['ghees', 'clarified butter'],

  // General terms
  'organic': ['organic', 'natural', 'fresh', 'farm fresh'],
  'vegetable': ['vegetables', 'veg', 'veggies', 'subzi', 'subzis'],
  'fruit': ['fruits', 'phala', 'phalas'],
  'green': ['greens', 'leafy', 'leafy greens', 'saag', 'saags']
};

// Expand search query with synonyms
export const expandQueryWithSynonyms = (query) => {
  const words = query.toLowerCase().split(/\s+/);
  const expandedWords = new Set();

  words.forEach(word => {
    expandedWords.add(word);
    // Add synonyms
    Object.entries(PRODUCT_SYNONYMS).forEach(([key, synonyms]) => {
      if (key === word || synonyms.includes(word)) {
        expandedWords.add(key);
        synonyms.forEach(syn => expandedWords.add(syn));
      }
    });
  });

  return Array.from(expandedWords);
};

// Fuzzy search utility using fuse.js with enhanced configuration
export const createFuzzySearch = (data, options = {}) => {
  const defaultOptions = {
    keys: [
      { name: 'name', weight: 0.5 },
      { name: 'category', weight: 0.3 },
      { name: 'description', weight: 0.15 },
      { name: 'tags', weight: 0.05 }
    ],
    threshold: 0.4, // Balanced threshold for typo tolerance (0.0 = exact match, 1.0 = match anything)
    includeScore: true,
    includeMatches: true,
    useExtendedSearch: true,
    minMatchCharLength: 2, // Minimum character length to match
    ignoreLocation: true, // Don't consider location of match in string
    findAllMatches: true, // Find all matches, not just the first
    ...options
  };

  return new Fuse(data, defaultOptions);
};

// Enhanced fuzzy search with typo tolerance
export const fuzzySearch = (data, query, options = {}) => {
  if (!query || query.trim().length < 2 || !data || data.length === 0) {
    return [];
  }

  const fuse = createFuzzySearch(data, options);
  const results = fuse.search(query);
  
  // Also search with expanded synonyms for better results
  const expandedQueries = expandQueryWithSynonyms(query);
  const allResults = new Map();
  
  // Add original query results
  results.forEach(result => {
    if (!allResults.has(result.item.id || result.item.name)) {
      allResults.set(result.item.id || result.item.name, result);
    }
  });
  
  // Add synonym-based results with lower priority
  expandedQueries.slice(0, 3).forEach(synonym => {
    if (synonym !== query.toLowerCase()) {
      const synonymResults = fuse.search(synonym);
      synonymResults.forEach(result => {
        const key = result.item.id || result.item.name;
        if (!allResults.has(key)) {
          // Boost score slightly for synonym matches
          allResults.set(key, { ...result, score: (result.score || 0) + 0.1 });
        }
      });
    }
  });
  
  return Array.from(allResults.values());
};

// Format price with proper currency
export const formatPrice = (price, currency = 'INR') => {
  if (typeof price !== 'number' || isNaN(price)) return '₹0';

  // Handle different price formats
  const numericPrice = Math.round(price);

  if (currency === 'INR') {
    return `₹${numericPrice.toLocaleString('en-IN')}`;
  }

  return `${currency} ${numericPrice.toLocaleString()}`;
};

// Get real product price considering variants and discounts
// This function is kept for backward compatibility but now uses the standardized utility
export const getRealProductPrice = (product) => {
  if (!product) return 0;
  
  // Use basePrice as the standard price
  let price = product.basePrice || product.price || 0;

  // Apply discount if exists
  if (product.discount && product.discount > 0) {
    price = price * (1 - product.discount / 100);
  }

  // Handle unit variants if available
  if (product.unitOptions && product.unitOptions.length > 0) {
    const defaultOption = product.unitOptions.find(opt => opt.priceMultiplier === 1) || product.unitOptions[0];
    price = price * (defaultOption.priceMultiplier || 1);
  }

  return Math.round(price);
};

// Enhanced search ranking algorithm with improved scoring
export const rankSearchResults = (results, query) => {
  const queryLower = query.toLowerCase();
  const expandedQuery = expandQueryWithSynonyms(query);

  return results.map(result => {
    let score = result.score || 0.5; // Default score if not provided
    const item = result.item || {};

    // Boost exact matches at the start of the name
    const nameLower = (item.name || '').toLowerCase();
    if (nameLower.startsWith(queryLower)) {
      score -= 0.3; // Lower score = higher rank
    } else if (nameLower.includes(queryLower)) {
      score -= 0.2;
    }

    // Boost exact word matches
    const nameWords = nameLower.split(/\s+/);
    const queryWords = queryLower.split(/\s+/);
    queryWords.forEach(qWord => {
      if (nameWords.includes(qWord)) {
        score -= 0.15;
      }
    });

    // Boost synonym matches
    expandedQuery.forEach(synonym => {
      if (synonym !== queryLower && nameLower.includes(synonym)) {
        score -= 0.1;
      }
    });

    // Boost category matches
    const categoryLower = (item.category || '').toLowerCase();
    if (categoryLower.includes(queryLower)) {
      score -= 0.1;
    }

    // Boost featured products
    if (item.isFeatured) {
      score -= 0.1;
    }

    // Boost higher rated products
    const rating = item.rating?.average || item.rating || 0;
    if (rating >= 4.5) {
      score -= 0.08;
    } else if (rating >= 4.0) {
      score -= 0.04;
    }

    // Boost products with recent activity
    const daysSinceUpdate = item.updatedAt ?
      (Date.now() - new Date(item.updatedAt).getTime()) / (1000 * 60 * 60 * 24) : 365;
    if (daysSinceUpdate < 7) {
      score -= 0.05;
    } else if (daysSinceUpdate < 30) {
      score -= 0.02;
    }

    // Boost products with stock availability
    if (item.stock !== undefined && item.stock > 0) {
      score -= 0.03;
    }

    // Ensure score is non-negative
    score = Math.max(0, score);

    return { ...result, score };
  }).sort((a, b) => a.score - b.score);
};

// Typo correction suggestions using Levenshtein distance
export const getTypoSuggestions = (query, dictionary, maxDistance = 2) => {
  if (!query || query.length < 3) return [];
  
  const suggestions = [];
  const queryLower = query.toLowerCase();
  
  dictionary.forEach(word => {
    const wordLower = word.toLowerCase();
    if (wordLower === queryLower) return;
    
    const distance = levenshteinDistance(queryLower, wordLower);
    if (distance <= maxDistance && distance > 0) {
      suggestions.push({ word, distance });
    }
  });
  
  return suggestions
    .sort((a, b) => a.distance - b.distance)
    .slice(0, 5)
    .map(s => s.word);
};

// Levenshtein distance calculation for typo detection
const levenshteinDistance = (str1, str2) => {
  const matrix = [];
  
  for (let i = 0; i <= str2.length; i++) {
    matrix[i] = [i];
  }
  
  for (let j = 0; j <= str1.length; j++) {
    matrix[0][j] = j;
  }
  
  for (let i = 1; i <= str2.length; i++) {
    for (let j = 1; j <= str1.length; j++) {
      if (str2.charAt(i - 1) === str1.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1,
          matrix[i][j - 1] + 1,
          matrix[i - 1][j] + 1
        );
      }
    }
  }
  
  return matrix[str2.length][str1.length];
};
