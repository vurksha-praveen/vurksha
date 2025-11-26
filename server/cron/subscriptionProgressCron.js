const cron = require('node-cron');
const MilkSubscription = require('../models/MilkSubscription');

async function refreshSubscriptionProgress() {
  const start = Date.now();
  try {
    const subscriptions = await MilkSubscription.find({
      status: { $in: ['active', 'paused'] }
    });

    if (!subscriptions.length) {
      return { updated: 0, total: 0, duration: 0 };
    }

    const refreshed = await MilkSubscription.refreshSubscriptionsProgress(subscriptions);
    const updatedCount = refreshed.filter((subscription, index) => {
      return subscriptions[index].isModified();
    }).length;

    return {
      updated: updatedCount,
      total: subscriptions.length,
      duration: Date.now() - start
    };
  } catch (error) {
    console.error('subscriptionProgressCron: refresh failed', error);
    throw error;
  }
}

function scheduleSubscriptionProgressCron() {
  const task = cron.schedule('0 3 * * *', async () => {
    try {
      const stats = await refreshSubscriptionProgress();
      console.log('[MilkSubscriptionCron] Refreshed progress', stats);
    } catch (error) {
      console.error('[MilkSubscriptionCron] Error refreshing progress', error.message);
    }
  }, {
    scheduled: false,
    timezone: 'Asia/Kolkata'
  });

  return task;
}

module.exports = {
  scheduleSubscriptionProgressCron,
  refreshSubscriptionProgress
};
