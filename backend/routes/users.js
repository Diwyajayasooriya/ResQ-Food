const express = require('express');
const User = require('../models/User');
const FoodItem = require('../models/FoodItem');

const router = express.Router();

// Get all restaurants
router.get('/restaurants', async (req, res) => {
  try {
    const restaurants = await User.find({
      role: 'restaurant',
      isApproved: true
    }).select('name email phone address restaurantType openingHours');

    res.json(restaurants);
  } catch (error) {
    console.error('Get restaurants error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get stats
router.get('/stats', async (req, res) => {
  try {
    const restaurants = await User.countDocuments({ role: 'restaurant', isApproved: true });
    const charities = await User.countDocuments({ role: 'charity', isApproved: true });
    const available = await FoodItem.countDocuments({ status: 'available' });

    res.json({
      totalRestaurants: restaurants,
      totalCharities: charities,
      availableFoodItems: available,
      foodSavedKg: 0 // TODO: Implement tracking
    });
  } catch (error) {
    console.error('Get stats error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;