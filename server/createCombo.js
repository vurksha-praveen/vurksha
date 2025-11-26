const mongoose = require('mongoose');
const Combo = require('./models/Combo');

async function createCombo() {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/vurksha-v2');
    console.log('Connected to MongoDB');

    // Check if combo already exists
    let combo = await Combo.findOne({ name: 'Premium Smart Combo' });

    if (combo) {
      console.log('Combo already exists:', { id: combo._id, name: combo.name, stock: combo.stock });
      combo.stock = 10;
      await combo.save();
      console.log('Updated existing combo stock to:', combo.stock);
    } else {
      // Create new combo
      combo = new Combo({
        name: 'Premium Smart Combo',
        description: 'A premium smart combo with the best products',
        price: 599,
        stock: 10,
        image: 'https://res.cloudinary.com/damh2qefu/image/upload/v1763180493/Premium_smart_combo_rvtcle.jpg',
        isActive: true,
        items: [
          { name: 'Premium Product 1', quantity: '1' },
          { name: 'Premium Product 2', quantity: '1' }
        ]
      });

      await combo.save();
      console.log('Created new combo:', { id: combo._id, name: combo.name, stock: combo.stock });
    }

    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  } catch (error) {
    console.error('Error:', error);
  }
}

createCombo();
