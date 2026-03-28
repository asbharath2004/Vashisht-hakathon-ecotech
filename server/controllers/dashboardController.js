const Food = require('../models/foodModel');

const getDashboardStats = async (req, res) => {
  const allDeliveredFood = await Food.find({ status: 'DELIVERED' });

  let totalFoodSaved = 0;
  for (const food of allDeliveredFood) {
    totalFoodSaved += food.quantity;
  }

  const peopleFed = totalFoodSaved / 0.5;
  const co2Saved = totalFoodSaved * 2.5;

  res.json({
    totalFoodSaved,
    peopleFed: Math.round(peopleFed),
    co2Saved: Number(co2Saved.toFixed(2))
  });
};

module.exports = { getDashboardStats };
