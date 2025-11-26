const Product = require('../models/Product');
const cloudinary = require('../config/cloudinary');
const { ensureUnits } = require('../utils/units');
// const vurkshaSearch = require('../services/vurkshaSearch');

// Category normalization helper
const normalizeCategory = (value) => {
  const x = (value || '').toLowerCase().trim();
  if (!x) return '';
  if (['leafy', 'leafy greens', 'leafy-greens', 'leafygreens'].includes(x)) return 'leafy';
  if (['veg', 'vegetable', 'vegetables'].includes(x)) return 'vegetables';
  if (['fruit', 'fruits'].includes(x)) return 'fruits';
  if (['dairy', 'diary', 'milk'].includes(x)) return 'dairy';
  if (['combo', 'combos', 'comboes'].includes(x)) return 'combo';
  if (['offer', 'offers', 'special offers', 'discount'].includes(x)) return 'offers';
  return x;
};

// Build category search terms with synonyms
const getCategorySearchTerms = (category) => {
  const normalized = normalizeCategory(category);
  const synonymMap = {
    'leafy': ['leafy', 'greens', 'leafy greens', 'saag', 'palak', 'spinach'],
    'leafy greens': ['leafy', 'greens', 'leafy greens', 'saag', 'palak', 'spinach'],
    'vegetables': ['veg', 'vegetable', 'vegetables', 'subzi', 'tomato', 'potato', 'onion', 'carrot', 'cucumber', 'okra', 'eggplant', 'cauliflower', 'cabbage'],
    'fruits': ['fruit', 'fruits', 'phala', 'mango', 'apple', 'banana', 'orange', 'grapes', 'papaya', 'pineapple', 'guava', 'pomegranate', 'watermelon'],
    'dairy': ['milk', 'dahi', 'curd', 'cheese', 'butter', 'ghee', 'paneer'],
    'combo': ['combos', 'comboes', 'combo', 'combo pack'],
    'offers': ['offer', 'offers', 'special offers', 'discount', 'deals', 'sale']
  };

  const terms = [normalized];
  if (synonymMap[normalized]) {
    // Add unique synonyms
    synonymMap[normalized].forEach(term => {
      if (!terms.includes(term)) {
        terms.push(term);
      }
    });
  }

  return terms;
};

exports.getAllProducts = async (req, res, next) => {
  try {
    const { category, search, sort, page = 1, limit, minPrice, maxPrice, rating, isOrganic } = req.query;
    
    const query = { isActive: true };
    
    // Enhanced category filtering with synonyms
    if (category && category !== 'all') {
      console.log('=== CATEGORY FILTER DEBUG ===');
      console.log('Raw category from query:', `"${category}"`);
      const categoryTerms = getCategorySearchTerms(category);
      console.log('Category terms array:', categoryTerms);
      console.log('Will query for category IN:', categoryTerms);

      // Use exact string matching instead of regex
      query.category = { $in: categoryTerms };
      console.log('MongoDB query.category:', query.category);
      console.log('Full query object:', JSON.stringify(query, null, 2));
      console.log('=== END DEBUG ===');
    }

    if (search && (!category || category === 'all')) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { 'tags': { $regex: search, $options: 'i' } },
        { category: { $regex: search, $options: 'i' } }
      ];
    }
    
    if (isOrganic && isOrganic === 'true') query.isOrganic = true;
    if (minPrice || maxPrice) {
      query.basePrice = {};
      if (minPrice) query.basePrice.$gte = Number(minPrice);
      if (maxPrice) query.basePrice.$lte = Number(maxPrice);
    }
    if (rating && rating !== 'all') {
      query['rating.average'] = { $gte: Number(rating) };
    }
    
    let sortOption = {};
    if (sort === 'price_asc') sortOption.basePrice = 1;
    else if (sort === 'price_desc') sortOption.basePrice = -1;
    else if (sort === 'newest') sortOption.createdAt = -1;
    else if (sort === 'popular') sortOption.soldCount = -1;
    else sortOption.createdAt = -1;
    
    // Build query with optional pagination
    let productQuery = Product.find(query).sort(sortOption);
    
    // Only apply pagination if limit is specified
    if (limit) {
      const limitNum = parseInt(limit);
      const pageNum = parseInt(page);
      productQuery = productQuery.limit(limitNum).skip((pageNum - 1) * limitNum);
    }
    
    const products = await productQuery.lean();
    const count = await Product.countDocuments(query);
    
    // Format products to match frontend expectations
    const formattedProducts = products.map(prod => {
      // Ensure unit metadata for frontend consumption
      const ensured = (() => {
        try { return require('../utils/units').ensureUnits(prod); } catch { return prod; }
      })();
      
      const buildRandomRating = () => {
        const average = 3.5 + Math.random() * 1.5;
        return {
          average: Number(average.toFixed(1)),
          count: Math.floor(Math.random() * 90) + 10,
        };
      };

      return {
        ...prod,
        unitType: ensured.unitType || prod.unitType,
        unitOptions: ensured.unitOptions || prod.unitOptions,
        unitDisplay: ensured.unitDisplay || prod.unitDisplay,
        id: prod._id,
        image: prod.images?.[0] || '/images/placeholder.jpg',
        rating: buildRandomRating(),
      };
    });
    
    res.status(200).json({
      status: 'success',
      data: formattedProducts,
      pagination: limit ? {
        page: Number(page),
        limit: Number(limit),
        total: count,
        pages: Math.ceil(count / limit),
        hasNext: (page * limit) < count,
        hasPrev: page > 1
      } : {
        page: 1,
        limit: null,
        total: count,
        pages: 1,
        hasNext: false,
        hasPrev: false
      }
    });
  } catch (error) {
    console.error('Error fetching products:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to fetch products',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

exports.getProductById = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id)
      .populate('reviews.user', 'name avatar');
    
    if (!product) {
      return res.status(404).json({ status: 'error', message: 'Product not found' });
    }
    
    product.views += 1;
    await product.save();
    
    res.status(200).json({ status: 'success', data: product });
  } catch (error) {
    next(error);
  }
};

exports.getFeaturedProducts = async (req, res, next) => {
  try {
    const products = await Product.find({ isFeatured: true, isActive: true })
      .limit(8);
    res.status(200).json({ status: 'success', data: products });
  } catch (error) {
    next(error);
  }
};

exports.getCategories = async (req, res, next) => {
  try {
    const categories = await Product.distinct('category');
    res.status(200).json({ status: 'success', data: categories });
  } catch (error) {
    next(error);
  }
};

exports.searchProducts = async (req, res, next) => {
  try {
    const { q, limit = 20, offset = 0, sortBy = 'relevance' } = req.query;

    if (!q || q.trim().length < 2) {
      return res.status(200).json({
        status: 'success',
        data: [],
        total: 0,
        facets: {}
      });
    }

    // Fallback to basic MongoDB search instead of advanced search service
    const query = {
      isActive: true,
      $or: [
        { name: { $regex: q.trim(), $options: 'i' } },
        { description: { $regex: q.trim(), $options: 'i' } },
        { tags: { $regex: q.trim(), $options: 'i' } },
        { category: { $regex: q.trim(), $options: 'i' } }
      ]
    };

    const products = await Product.find(query)
      .limit(parseInt(limit))
      .skip(parseInt(offset))
      .lean();

    const total = await Product.countDocuments(query);

    res.status(200).json({
      status: 'success',
      data: products,
      query: { originalQuery: q },
      total,
      facets: {},
      suggestions: { popular: [], autocomplete: [] }
    });
  } catch (error) {
    console.error('Search error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to perform search'
    });
  }
};

exports.autocomplete = async (req, res, next) => {
  try {
    const { q, limit = 8 } = req.query;

    if (!q || q.trim().length < 2) {
      return res.status(200).json({
        status: 'success',
        data: {
          products: [],
          categories: [],
          farmers: []
        }
      });
    }

    // Fallback to basic autocomplete using MongoDB
    const products = await Product.find({
      isActive: true,
      name: { $regex: `^${q.trim()}`, $options: 'i' }
    })
    .select('name category cropType tags image images basePrice price')
    .limit(parseInt(limit))
    .lean();

    const categories = [...new Set(products.map(p => p.category).filter(Boolean))];
    const farmers = [];

    const results = {
      products: products.map(p => ({
        id: p._id,
        name: p.name,
        category: p.category,
        cropType: p.cropType,
        tags: p.tags,
        price: p.basePrice || p.price || 0,
        image: (Array.isArray(p.images) && p.images.length > 0 && p.images[0]?.url)
          || p.image
          || '/images/default-placeholder.jpg',
        farmer: '',
        description: '',
        isFeatured: false,
        rating: { average: 4.0, count: 1 },
        updatedAt: new Date()
      })),
      categories: categories.slice(0, 5),
      farmers: farmers.slice(0, 3)
    };

    res.status(200).json({
      status: 'success',
      data: results
    });
  } catch (error) {
    console.error('Autocomplete error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to fetch autocomplete suggestions'
    });
  }
};

exports.createProduct = async (req, res, next) => {
  try {
    let productData = req.body;
    
    if (req.files && req.files.length > 0) {
      const imageUploads = await Promise.all(
        req.files.map(file => 
          cloudinary.uploader.upload_stream(
            { 
              folder: 'vurksha/products',
              resource_type: 'image'
            },
            (error, result) => {
              if (error) throw error;
              return result;
            }
          ).end(file.buffer)
        )
      );
      productData.images = imageUploads.map(upload => ({
        url: upload.secure_url,
        publicId: upload.public_id
      }));
    }
    
    // Ensure unit metadata is present and valid
    productData = ensureUnits(productData);
    const product = await Product.create(productData);

    // Index the product for search
    // try {
    //   await vurkshaSearch.indexProduct(product);
    // } catch (indexError) {
    //   console.error('Product indexing error:', indexError);
    //   // Don't fail the creation if indexing fails
    // }

    res.status(201).json({ status: 'success', data: product });
  } catch (error) {
    next(error);
  }
};

exports.updateProduct = async (req, res, next) => {
  try {
    let updateData = req.body;
    
    // Handle new image uploads if provided
    if (req.files && req.files.length > 0) {
      const imageUploads = await Promise.all(
        req.files.map(file => 
          cloudinary.uploader.upload_stream(
            { 
              folder: 'vurksha/products',
              resource_type: 'image'
            },
            (error, result) => {
              if (error) throw error;
              return result;
            }
          ).end(file.buffer)
        )
      );
      updateData.images = imageUploads.map(upload => ({
        url: upload.secure_url,
        publicId: upload.public_id
      }));
    }
    
    // Ensure unit metadata on update as well (if missing)
    updateData = ensureUnits(updateData);
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    );
    
    if (!product) {
      return res.status(404).json({ status: 'error', message: 'Product not found' });
    }

    // Re-index the updated product for search
    // try {
    //   await vurkshaSearch.indexProduct(product);
    // } catch (indexError) {
    //   console.error('Product re-indexing error:', indexError);
    //   // Don't fail the update if indexing fails
    // }

    res.status(200).json({ status: 'success', data: product });
  } catch (error) {
    next(error);
  }
};

exports.deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true }
    );
    
    if (!product) {
      return res.status(404).json({ status: 'error', message: 'Product not found' });
    }
    
    res.status(200).json({ status: 'success', message: 'Product deleted' });
  } catch (error) {
    next(error);
  }
};

exports.addReview = async (req, res, next) => {
  try {
    const { rating, comment } = req.body;
    const product = await Product.findById(req.params.id);
    
    if (!product) {
      return res.status(404).json({ status: 'error', message: 'Product not found' });
    }
    
    const existingReview = product.reviews.find(
      r => r.user.toString() === req.user.id
    );
    
    if (existingReview) {
      existingReview.rating = rating;
      existingReview.comment = comment;
    } else {
      product.reviews.push({ user: req.user.id, rating, comment });
    }
    
    product.rating.count = product.reviews.length;
    product.rating.average = product.reviews.reduce((acc, r) => acc + r.rating, 0) / product.reviews.length;
    
    await product.save();
    res.status(200).json({ status: 'success', data: product });
  } catch (error) {
    next(error);
  }
};

exports.bulkUpload = async (req, res, next) => {
  try {
    const products = req.body.products;
    const result = await Product.insertMany(products);
    res.status(201).json({ status: 'success', data: result, count: result.length });
  } catch (error) {
    next(error);
  }
};
