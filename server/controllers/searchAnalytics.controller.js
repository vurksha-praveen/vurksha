const SearchAnalytics = require('../models/SearchAnalytics');

exports.trackSearch = async (req, res, next) => {
  try {
    const { query, resultsCount } = req.body;
    const userId = req.user?.id;
    const userAgent = req.get('User-Agent');
    const ipAddress = req.ip || req.connection.remoteAddress;

    // Track the search
    await SearchAnalytics.create({
      query,
      userId,
      userAgent,
      ipAddress,
      resultsCount
    });

    res.status(200).json({ status: 'success', message: 'Search tracked successfully' });
  } catch (error) {
    console.error('Error tracking search:', error);
    // Don't fail the request if analytics tracking fails
    next();
  }
};

exports.getPopularSearches = async (req, res, next) => {
  try {
    const { limit = 10, days = 30 } = req.query;

    // Get searches from the last N days
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(days));

    const popularSearches = await SearchAnalytics.aggregate([
      {
        $match: {
          timestamp: { $gte: startDate }
        }
      },
      {
        $group: {
          _id: '$query',
          count: { $sum: 1 },
          lastSearched: { $max: '$timestamp' },
          totalResults: {
            $sum: {
              $add: ['$resultsCount.products', '$resultsCount.categories', '$resultsCount.farmers']
            }
          }
        }
      },
      {
        $sort: { count: -1, lastSearched: -1 }
      },
      {
        $limit: parseInt(limit)
      },
      {
        $project: {
          query: '$_id',
          count: 1,
          lastSearched: 1,
          totalResults: 1,
          _id: 0
        }
      }
    ]);

    res.status(200).json({
      status: 'success',
      data: popularSearches
    });
  } catch (error) {
    console.error('Error fetching popular searches:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to fetch popular searches'
    });
  }
};

exports.getSearchStats = async (req, res, next) => {
  try {
    const { days = 30 } = req.query;

    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(days));

    const stats = await SearchAnalytics.aggregate([
      {
        $match: {
          timestamp: { $gte: startDate }
        }
      },
      {
        $group: {
          _id: null,
          totalSearches: { $sum: 1 },
          uniqueQueries: { $addToSet: '$query' },
          totalResults: {
            $sum: {
              $add: ['$resultsCount.products', '$resultsCount.categories', '$resultsCount.farmers']
            }
          }
        }
      },
      {
        $project: {
          totalSearches: 1,
          uniqueQueries: { $size: '$uniqueQueries' },
          averageResults: { $divide: ['$totalResults', '$totalSearches'] },
          _id: 0
        }
      }
    ]);

    res.status(200).json({
      status: 'success',
      data: stats[0] || {
        totalSearches: 0,
        uniqueQueries: 0,
        averageResults: 0
      }
    });
  } catch (error) {
    console.error('Error fetching search stats:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to fetch search stats'
    });
  }
};
