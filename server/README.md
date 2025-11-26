# Vurksha Server Scripts

## Available Scripts

### Development
- `npm run dev` - Start development server with nodemon
- `npm start` - Start production server
- `npm run prod` - Start with PM2 process manager

### Database Seeding
- `npm run seed-products` - Seed database with initial products (Garlic, Ginger, Bitter Gourd, Eggplant, Ground Nuts)
- `npm run seed-milk` - Seed milk subscription data

### Search & Analytics
- `npm run init-search` - Initialize search indexes
- `npm run test-search` - Test search functionality

## Product Seeding

The `seed-products.js` script adds the following products to your database:

1. **Garlic** - ₹120/kg (Organic, Year-round)
2. **Ginger** - ₹80/kg (Organic, Year-round)
3. **Bitter Gourd** - ₹60/kg (Organic, Kharif season)
4. **Eggplant (Anapakayalu)** - ₹40/kg (Organic, Kharif season)
5. **Ground Nuts** - ₹180/kg (Organic, Kharif season)

### Usage
```bash
cd server
npm run seed-products
```

### Safety Features
- Checks for existing products to avoid duplicates
- Only adds products that don't already exist
- Provides detailed console output
- Safe to run multiple times

## Environment Variables

Make sure your `.env` file contains:
- `MONGODB_URI` - MongoDB connection string
- `NODE_ENV` - Environment (development/production)
