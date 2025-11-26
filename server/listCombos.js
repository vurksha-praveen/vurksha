const mongoose = require('mongoose');
const Combo = require('./models/Combo');

async function listCombos() {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/vurksha-v2');
    console.log('Connected to MongoDB');

    const combos = await Combo.find({});
    console.log('All combos in database:');
    combos.forEach(combo => {
      console.log(`- ${combo.name}: stock=${combo.stock}, id=${combo._id}`);
    });

    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  } catch (error) {
    console.error('Error:', error);
  }
}

listCombos();
