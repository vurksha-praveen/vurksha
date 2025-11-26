const redis = require('redis');

let redisClient;

const connectRedis = async () => {
  try {
    if (process.env.REDIS_URL) {
      redisClient = redis.createClient({
        url: process.env.REDIS_URL
      });

      redisClient.on('error', (err) => console.log('Redis Client Error', err));
      redisClient.on('connect', () => console.log('✅ Redis Connected'));

      await redisClient.connect();
    } else {
      console.log('⚠️  Redis URL not configured, caching disabled');
    }
  } catch (error) {
    console.error('Redis connection error:', error);
  }
};

const getRedisClient = () => redisClient;

module.exports = { connectRedis, getRedisClient };
