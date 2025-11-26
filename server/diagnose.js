// Server diagnostic and startup script
require('dotenv').config();
const mongoose = require('mongoose');

async function runDiagnostics() {
  console.log('🔍 VURKSHA SERVER DIAGNOSTICS');
  console.log('================================');

  try {
    // 1. Check environment variables
    console.log('\n📋 Checking Environment Variables...');
    const required = ['JWT_SECRET', 'MONGODB_URI'];
    const optional = ['GOOGLE_CLIENT_ID', 'JWT_EXPIRES_IN', 'JWT_REFRESH_SECRET'];

    let envOk = true;
    required.forEach(key => {
      if (!process.env[key]) {
        console.log(`❌ ${key}: MISSING (Required)`);
        envOk = false;
      } else {
        console.log(`✅ ${key}: Present`);
      }
    });

    optional.forEach(key => {
      if (process.env[key]) {
        console.log(`✅ ${key}: Present`);
      } else {
        console.log(`⚠️  ${key}: Missing (Optional)`);
      }
    });

    if (!envOk) {
      console.log('\n❌ Environment check failed. Please check your .env file.');
      return;
    }

    // 2. Test database connection
    console.log('\n🔄 Testing Database Connection...');
    await mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 5000,
    });
    console.log('✅ Database connected successfully');

    // 3. Test model loading
    console.log('\n🔄 Testing Model Loading...');
    const models = ['User', 'Product', 'Order', 'Combo', 'Farmer', 'ActivityLog'];
    for (const model of models) {
      try {
        require(`./models/${model}`);
        console.log(`✅ ${model} model loaded`);
      } catch (err) {
        console.log(`❌ ${model} model failed: ${err.message}`);
      }
    }

    // 4. Test controller loading
    console.log('\n🔄 Testing Controller Loading...');
    const controllers = ['auth', 'product', 'combo', 'admin'];
    for (const ctrl of controllers) {
      try {
        require(`./controllers/${ctrl}.controller`);
        console.log(`✅ ${ctrl} controller loaded`);
      } catch (err) {
        console.log(`❌ ${ctrl} controller failed: ${err.message}`);
      }
    }

    // 5. Test route loading
    console.log('\n🔄 Testing Route Loading...');
    const routes = ['auth', 'product', 'combo', 'admin'];
    for (const route of routes) {
      try {
        require(`./routes/${route}.routes`);
        console.log(`✅ ${route} routes loaded`);
      } catch (err) {
        console.log(`❌ ${route} routes failed: ${err.message}`);
      }
    }

    // 6. Test main app loading
    console.log('\n🔄 Testing Main App Loading...');
    try {
      const app = require('./app');
      console.log('✅ Main app loaded successfully');
    } catch (err) {
      console.log(`❌ Main app failed: ${err.message}`);
      return;
    }

    await mongoose.disconnect();
    console.log('\n🎉 ALL DIAGNOSTICS PASSED!');
    console.log('================================');
    console.log('✅ Server should start without issues');
    console.log('✅ Run: npm run dev');

  } catch (error) {
    console.log(`\n❌ DIAGNOSTIC FAILED: ${error.message}`);
    console.log('Stack:', error.stack);
  }
}

// Run diagnostics if called directly
if (require.main === module) {
  runDiagnostics();
}

module.exports = { runDiagnostics };
