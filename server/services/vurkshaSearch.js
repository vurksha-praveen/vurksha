const { MeiliSearch } = require('meilisearch');
const { NlpManager } = require('@nlpjs/basic');
const { containerBootstrap } = require('@nlpjs/core');
const { LangEn } = require('@nlpjs/lang-en-min');
const { NerManager } = require('@nlpjs/ner');
const { Similarity } = require('@nlpjs/similarity');
const natural = require('natural');
const levenshtein = require('fast-levenshtein');
const redis = require('redis');

class VurkshaSearchService {
  constructor() {
    this.client = null;
    this.redisClient = null;
    this.nlpManager = null;
    this.nerManager = null;
    this.isInitialized = false;

    // Agriculture-specific synonym mappings
    this.synonymMap = {
      // Crops and produce
      'tomato': ['tomatoes', 'tamatar', 'thakkali'],
      'potato': ['potatoes', 'aalu', 'urulai kizhangu'],
      'onion': ['onions', 'pyaz', 'vengayam'],
      'carrot': ['carrots', 'gajar', 'gajar ka'],
      'spinach': ['spinaches', 'palak', 'keerai'],
      'okra': ['okras', 'bhindi', 'ladyfinger', 'vendakkai'],
      'eggplant': ['eggplants', 'brinjal', 'baingan', 'kathirikai'],
      'cucumber': ['cucumbers', 'kheera', 'vellarikai'],
      'cauliflower': ['cauliflowers', 'phool gobhi', 'poosanikai'],
      'cabbage': ['cabbages', 'patta gobhi', 'muttakoos'],
      'mango': ['mangoes', 'aam', 'mangai'],
      'banana': ['bananas', 'kela', 'vazhai'],
      'apple': ['apples', 'seb'],
      'orange': ['oranges', 'narangi', 'santra'],
      'grapes': ['grape', 'angur', 'dhraksha'],
      'papaya': ['papayas', 'papeeta', 'pappali'],
      'pineapple': ['pineapples', 'ananas', 'annasi'],
      'guava': ['guavas', 'amrud', 'koyya'],
      'pomegranate': ['pomegranates', 'anaar', 'mathulai'],
      'watermelon': ['watermelons', 'tarbooz', 'tharbuz'],
      'milk': ['dudh', 'paal'],
      'curd': ['curds', 'yogurt', 'dahi', 'thayir'],
      'butter': ['butters', 'makhan', 'vey'],
      'ghee': ['ghees', 'clarified butter'],
      'cheese': ['cheeses', 'paneer'],
      'urea': ['urea fertilizer', 'nitrogen fertilizer'],
      'compost': ['organic manure', 'bio compost'],
      'paddy': ['rice', 'rice crop', 'dhanya'],
      'wheat': ['gehun', 'godumai'],
      'maize': ['corn', 'makka', 'cholam'],
      'cotton': ['kapas', 'parutti'],
      'sugarcane': ['sugarcane crop', 'ikshu'],
      'fertilizer': ['khada', 'urvarak'],
      'pesticide': ['ki insecticide', 'pesticide spray']
    };

    // Intent patterns for NLP
    this.intentPatterns = {
      'product_search': [
        'buy', 'purchase', 'get', 'find', 'search', 'want', 'need', 'looking for'
      ],
      'crop_info': [
        'how to grow', 'cultivation', 'farming', 'planting', 'harvesting', 'grow'
      ],
      'market_data': [
        'price', 'rate', 'cost', 'market price', 'current price', 'today price'
      ],
      'knowledge_search': [
        'what is', 'how', 'why', 'when', 'where', 'which', 'tell me about'
      ]
    };

    this.currentSeason = this.getCurrentSeason();
    this.currentMonth = new Date().getMonth() + 1; // 1-12
  }

  async initialize() {
    if (this.isInitialized) return;

    try {
      // Initialize MeiliSearch
      this.client = new MeiliSearch({
        host: process.env.MEILISEARCH_HOST || 'http://localhost:7700',
        apiKey: process.env.MEILISEARCH_API_KEY || ''
      });

      // Initialize Redis
      this.redisClient = redis.createClient({
        url: process.env.REDIS_URL || 'redis://localhost:6379'
      });

      await this.redisClient.connect();

      // Initialize NLP Manager
      this.nlpManager = new NlpManager({
        languages: ['en'],
        container: containerBootstrap()
      });

      // Add language processing
      this.nlpManager.container.register('extractor', new LangEn.Ner(), false);

      // Train intent recognition
      await this.trainNLP();

      // Initialize NER Manager
      this.nerManager = new NerManager({ threshold: 0.8 });

      // Add agriculture-specific entities
      this.setupNerEntities();

      this.isInitialized = true;
      console.log('Vurksha Search Service initialized successfully');
    } catch (error) {
      console.error('Failed to initialize search service:', error);
      throw error;
    }
  }

  async trainNLP() {
    // Add documents for intent classification
    Object.entries(this.intentPatterns).forEach(([intent, patterns]) => {
      patterns.forEach(pattern => {
        this.nlpManager.addDocument('en', pattern, intent);
      });
    });

    // Add responses (not needed for classification)
    this.nlpManager.addAnswer('en', 'product_search', 'product');
    this.nlpManager.addAnswer('en', 'crop_info', 'knowledge');
    this.nlpManager.addAnswer('en', 'market_data', 'market');
    this.nlpManager.addAnswer('en', 'knowledge_search', 'knowledge');

    // Train the model
    await this.nlpManager.train();
  }

  setupNerEntities() {
    // Add agriculture-specific named entities
    const cropTypes = [
      'tomato', 'potato', 'onion', 'carrot', 'spinach', 'okra', 'eggplant',
      'cucumber', 'cauliflower', 'cabbage', 'mango', 'banana', 'apple',
      'orange', 'grapes', 'papaya', 'pineapple', 'guava', 'pomegranate',
      'watermelon', 'paddy', 'rice', 'wheat', 'maize', 'cotton', 'sugarcane'
    ];

    const regions = [
      'Andhra Pradesh', 'Tamil Nadu', 'Karnataka', 'Kerala', 'Telangana',
      'Maharashtra', 'Gujarat', 'Rajasthan', 'Punjab', 'Haryana',
      'Uttar Pradesh', 'Madhya Pradesh', 'Bihar', 'West Bengal', 'Odisha'
    ];

    const fertilizers = [
      'urea', 'dap', 'mop', 'compost', 'manure', 'npk', 'superphosphate'
    ];

    this.nerManager.addNamedEntity('crop', 'en', cropTypes);
    this.nerManager.addNamedEntity('region', 'en', regions);
    this.nerManager.addNamedEntity('fertilizer', 'en', fertilizers);

    // Train NER
    cropTypes.forEach(crop => {
      this.nerManager.addNamedEntityText('crop', crop, 'en', [crop]);
    });

    regions.forEach(region => {
      this.nerManager.addNamedEntityText('region', region, 'en', [region]);
    });

    fertilizers.forEach(fert => {
      this.nerManager.addNamedEntityText('fertilizer', fert, 'en', [fert]);
    });
  }

  getCurrentSeason() {
    const month = new Date().getMonth() + 1; // 1-12

    // Kharif: June-October, Rabi: November-March, Zaid: April-May
    if (month >= 6 && month <= 10) return 'kharif';
    if (month >= 11 || month <= 3) return 'rabi';
    return 'zaid';
  }

  async indexProduct(product) {
    if (!this.isInitialized) await this.initialize();

    try {
      const index = this.client.index('products');

      // Prepare document for indexing
      const document = {
        id: product._id.toString(),
        name: product.name,
        description: product.description,
        category: product.category,
        cropType: product.cropType || '',
        season: product.season || '',
        regions: product.regions || [],
        soilType: product.soilType || '',
        waterRequirement: product.waterRequirement || '',
        tags: product.tags || [],
        price: product.basePrice,
        isOrganic: product.isOrganic,
        isCertified: product.isCertified,
        rating: product.rating?.average || 0,
        soldCount: product.soldCount || 0,
        farmer: product.farmer?.farmName || product.farmSource?.farmName || '',
        image: product.images?.[0]?.url || '',
        keywords: this.generateKeywords(product),
        seasonScore: this.calculateSeasonScore(product.season),
        regionScore: 1, // Will be calculated based on user location
        popularityScore: this.calculatePopularityScore(product),
        qualityScore: this.calculateQualityScore(product),
        createdAt: product.createdAt,
        updatedAt: product.updatedAt
      };

      await index.addDocuments([document]);
      console.log(`Indexed product: ${product.name}`);
    } catch (error) {
      console.error('Error indexing product:', error);
    }
  }

  generateKeywords(product) {
    const keywords = new Set();

    // Add name words
    product.name.toLowerCase().split(' ').forEach(word => {
      if (word.length > 2) keywords.add(word);
    });

    // Add description words
    if (product.description) {
      product.description.toLowerCase().split(' ').forEach(word => {
        if (word.length > 2) keywords.add(word);
      });
    }

    // Add tags
    (product.tags || []).forEach(tag => keywords.add(tag.toLowerCase()));

    // Add synonyms
    Array.from(keywords).forEach(keyword => {
      if (this.synonymMap[keyword]) {
        this.synonymMap[keyword].forEach(synonym => keywords.add(synonym));
      }
    });

    // Add category synonyms
    if (product.category) {
      const categorySynonyms = this.getCategorySynonyms(product.category);
      categorySynonyms.forEach(syn => keywords.add(syn));
    }

    return Array.from(keywords);
  }

  getCategorySynonyms(category) {
    const synonymMap = {
      'vegetables': ['veg', 'vegetable', 'subzi', 'sabzi'],
      'fruits': ['fruit', 'phala', 'fal'],
      'leafy': ['greens', 'leafy greens', 'saag', 'keerai'],
      'dairy': ['milk', 'dahi', 'curd', 'butter', 'ghee'],
      'combo': ['combos', 'combo pack', 'package']
    };

    return synonymMap[category] || [];
  }

  calculateSeasonScore(season) {
    if (!season) return 0.5;
    return season === this.currentSeason ? 1.0 : 0.3;
  }

  calculatePopularityScore(product) {
    const soldCount = product.soldCount || 0;
    const rating = product.rating?.average || 0;
    const views = product.views || 0;

    // Normalize scores
    const soldScore = Math.min(soldCount / 100, 1); // Cap at 100 sales
    const ratingScore = rating / 5; // 0-1 scale
    const viewScore = Math.min(views / 1000, 1); // Cap at 1000 views

    return (soldScore * 0.5 + ratingScore * 0.3 + viewScore * 0.2);
  }

  calculateQualityScore(product) {
    let score = 0.5; // Base score

    if (product.isOrganic) score += 0.2;
    if (product.isCertified) score += 0.2;
    if (product.rating?.average >= 4.5) score += 0.1;

    return Math.min(score, 1.0);
  }

  async search(query, options = {}) {
    if (!this.isInitialized) await this.initialize();

    const {
      limit = 20,
      offset = 0,
      userRegion = null,
      filters = {},
      sortBy = 'relevance'
    } = options;

    try {
      // Check Redis cache first
      const cacheKey = `search:${query}:${JSON.stringify(options)}`;
      const cached = await this.redisClient.get(cacheKey);
      if (cached) {
        return JSON.parse(cached);
      }

      // Parse query and detect intent
      const parsedQuery = await this.parseQuery(query);
      const searchTerms = this.expandQueryWithSynonyms(parsedQuery.normalizedQuery);

      const index = this.client.index('products');

      // Build MeiliSearch filter
      const meiliFilters = this.buildFilters(filters, userRegion);

      // Build search query with ranking
      const searchParams = {
        q: searchTerms.join(' '),
        limit,
        offset,
        filter: meiliFilters,
        sort: this.getSortCriteria(sortBy),
        attributesToRetrieve: [
          'id', 'name', 'description', 'category', 'cropType', 'season',
          'regions', 'price', 'isOrganic', 'isCertified', 'rating',
          'soldCount', 'farmer', 'image', 'tags'
        ]
      };

      const results = await index.search(searchParams);

      // Apply additional ranking and filtering
      const processedResults = await this.postProcessResults(results.hits, parsedQuery, userRegion);

      const response = {
        query: parsedQuery,
        results: processedResults,
        total: results.estimatedTotalHits,
        facets: await this.getFacets(searchTerms.join(' '), filters),
        suggestions: await this.getSuggestions(query)
      };

      // Cache results for 5 minutes
      await this.redisClient.setEx(cacheKey, 300, JSON.stringify(response));

      // Log search analytics
      await this.logSearchAnalytics(query, parsedQuery.intent, results.hits.length, options);

      return response;
    } catch (error) {
      console.error('Search error:', error);
      return { results: [], total: 0, facets: {}, suggestions: [] };
    }
  }

  async parseQuery(query) {
    const normalized = query.toLowerCase().trim();

    // Detect intent using NLP
    const intentResult = await this.nlpManager.process('en', normalized);
    const intent = intentResult.intent || 'product_search';

    // Extract entities
    const entities = await this.nerManager.process('en', normalized);

    // Extract region mentions
    const regionMatch = normalized.match(/(?:in|from)\s+([a-z\s]+(?:pradesh|nadu|karnataka|kerala|telangana|maharashtra|gujarat|rajasthan|punjab|haryana|uttar pradesh|madhya pradesh|bihar|west bengal|odisha))/i);
    const region = regionMatch ? regionMatch[1].trim() : null;

    // Extract price mentions
    const priceMatch = normalized.match(/(?:under|below|less than|cheaper than)\s*(?:rs\.?|₹|rupees?)\s*(\d+)/i);
    const maxPrice = priceMatch ? parseInt(priceMatch[1]) : null;

    return {
      originalQuery: query,
      normalizedQuery: normalized,
      intent,
      entities: entities.entities || [],
      region,
      maxPrice,
      isOrganic: normalized.includes('organic') || normalized.includes('bio'),
      isCertified: normalized.includes('certified') || normalized.includes('verified')
    };
  }

  expandQueryWithSynonyms(query) {
    const words = query.split(' ');
    const expanded = new Set();

    words.forEach(word => {
      expanded.add(word);
      if (this.synonymMap[word]) {
        this.synonymMap[word].forEach(synonym => expanded.add(synonym));
      }
    });

    return Array.from(expanded);
  }

  buildFilters(filters, userRegion) {
    const meiliFilters = [];

    if (filters.category) {
      meiliFilters.push(`category = "${filters.category}"`);
    }

    if (filters.cropType) {
      meiliFilters.push(`cropType = "${filters.cropType}"`);
    }

    if (filters.season) {
      meiliFilters.push(`season = "${filters.season}"`);
    }

    if (filters.isOrganic !== undefined) {
      meiliFilters.push(`isOrganic = ${filters.isOrganic}`);
    }

    if (filters.minPrice || filters.maxPrice) {
      if (filters.minPrice) meiliFilters.push(`price >= ${filters.minPrice}`);
      if (filters.maxPrice) meiliFilters.push(`price <= ${filters.maxPrice}`);
    }

    if (userRegion) {
      meiliFilters.push(`regions IN ["${userRegion}"]`);
    }

    return meiliFilters.length > 0 ? meiliFilters : undefined;
  }

  getSortCriteria(sortBy) {
    const sortMap = {
      'relevance': ['_rankingScore:desc'],
      'price_asc': ['price:asc'],
      'price_desc': ['price:desc'],
      'rating': ['rating:desc'],
      'popularity': ['soldCount:desc', 'rating:desc'],
      'newest': ['createdAt:desc']
    };

    return sortMap[sortBy] || sortMap.relevance;
  }

  async postProcessResults(hits, parsedQuery, userRegion) {
    return hits.map(hit => {
      // Boost score based on user region match
      let regionBoost = 1.0;
      if (userRegion && hit.regions?.includes(userRegion)) {
        regionBoost = 1.2;
      }

      // Boost score based on intent match
      let intentBoost = 1.0;
      if (parsedQuery.intent === 'market_data' && hit.marketPrice) {
        intentBoost = 1.3;
      }

      // Calculate final score
      const finalScore = (hit._rankingScore || 0) * regionBoost * intentBoost;

      return {
        ...hit,
        score: finalScore,
        regionMatch: userRegion && hit.regions?.includes(userRegion),
        intentMatch: this.isIntentMatch(hit, parsedQuery.intent)
      };
    }).sort((a, b) => b.score - a.score);
  }

  isIntentMatch(product, intent) {
    switch (intent) {
      case 'market_data':
        return !!(product.marketPrice);
      case 'crop_info':
        return !!(product.cropType || product.season || product.growingPeriod);
      default:
        return true;
    }
  }

  async getFacets(query, filters) {
    const index = this.client.index('products');

    const facetFilters = {
      facets: ['category', 'cropType', 'season', 'regions', 'isOrganic', 'isCertified'],
      filter: this.buildFilters(filters)
    };

    const facets = await index.search(query, facetFilters);

    return facets.facetDistribution || {};
  }

  async getSuggestions(query) {
    if (query.length < 2) return [];

    // Get popular searches from Redis
    const popular = await this.redisClient.zRange('popular_searches', 0, 9, { REV: true });

    // Get autocomplete suggestions
    const index = this.client.index('products');
    const suggestions = await index.search(query, {
      limit: 5,
      attributesToRetrieve: ['name', 'category']
    });

    return {
      popular,
      autocomplete: suggestions.hits.map(hit => ({
        text: hit.name,
        category: hit.category
      }))
    };
  }

  async logSearchAnalytics(query, intent, resultCount, options) {
    const analytics = {
      query,
      intent,
      resultCount,
      timestamp: new Date(),
      userAgent: options.userAgent,
      userRegion: options.userRegion,
      filters: options.filters
    };

    // Store in Redis for quick access
    await this.redisClient.zIncrBy('popular_searches', 1, query);

    // Trim to keep only top 1000
    await this.redisClient.zRemRangeByRank('popular_searches', 0, -1001);

    // TODO: Store in database for detailed analytics
    // await SearchAnalytics.create(analytics);
  }

  async getAutocompleteSuggestions(query, limit = 10) {
    if (!this.isInitialized) await this.initialize();

    try {
      const cacheKey = `autocomplete:${query}:${limit}`;
      const cached = await this.redisClient.get(cacheKey);
      if (cached) return JSON.parse(cached);

      const index = this.client.index('products');
      const results = await index.search(query, {
        limit,
        attributesToRetrieve: ['name', 'category', 'cropType', 'tags']
      });

      const suggestions = results.hits.map(hit => ({
        id: hit.id,
        name: hit.name,
        category: hit.category,
        cropType: hit.cropType,
        tags: hit.tags || []
      }));

      await this.redisClient.setEx(cacheKey, 300, JSON.stringify(suggestions)); // Cache for 5 minutes

      return suggestions;
    } catch (error) {
      console.error('Autocomplete error:', error);
      return [];
    }
  }

  // Utility method to reindex all products
  async reindexAll(products) {
    if (!this.isInitialized) await this.initialize();

    try {
      const index = this.client.index('products');

      // Delete existing index
      await index.delete();

      // Create new index with settings
      await index.updateSettings({
        filterableAttributes: [
          'category', 'cropType', 'season', 'regions', 'isOrganic',
          'isCertified', 'price', 'rating', 'soldCount'
        ],
        sortableAttributes: [
          'price', 'rating', 'soldCount', 'createdAt', 'seasonScore',
          'regionScore', 'popularityScore', 'qualityScore'
        ],
        searchableAttributes: [
          'name', 'description', 'category', 'cropType', 'tags', 'keywords'
        ],
        rankingRules: [
          'words',
          'typo',
          'proximity',
          'attribute',
          'sort',
          'exactness'
        ]
      });

      // Index all products
      const documents = products.map(product => ({
        id: product._id.toString(),
        name: product.name,
        description: product.description,
        category: product.category,
        cropType: product.cropType || '',
        season: product.season || '',
        regions: product.regions || [],
        soilType: product.soilType || '',
        waterRequirement: product.waterRequirement || '',
        tags: product.tags || [],
        price: product.basePrice,
        isOrganic: product.isOrganic,
        isCertified: product.isCertified,
        rating: product.rating?.average || 0,
        soldCount: product.soldCount || 0,
        farmer: product.farmer?.farmName || product.farmSource?.farmName || '',
        image: product.images?.[0]?.url || '',
        keywords: this.generateKeywords(product),
        seasonScore: this.calculateSeasonScore(product.season),
        regionScore: 1,
        popularityScore: this.calculatePopularityScore(product),
        qualityScore: this.calculateQualityScore(product),
        createdAt: product.createdAt,
        updatedAt: product.updatedAt
      }));

      await index.addDocuments(documents);
      console.log(`Reindexed ${documents.length} products`);
    } catch (error) {
      console.error('Reindexing error:', error);
      throw error;
    }
  }
}

module.exports = new VurkshaSearchService();
