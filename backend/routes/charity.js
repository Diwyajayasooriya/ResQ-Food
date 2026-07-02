const express = require('express');
const auth = require('../middleware/auth');
const User = require('../models/User');
const FoodItem = require('../models/FoodItem');
const { geocodeAddress, calculateDistance } = require('../utils/geocoding');

const router = express.Router();

const ensureCharity = (req, res, next) => {
  if (req.user.role !== 'charity') {
    return res.status(403).json({ error: 'Access denied' });
  }
  next();
};

// Get nearest restaurants to charity
router.get('/nearest-restaurants', auth, ensureCharity, async (req, res) => {
  try {
    const charity = await User.findById(req.user._id);

    if (!charity) {
      return res.status(404).json({ error: 'Charity not found' });
    }

    if (!charity.latitude || !charity.longitude) {
      if (!charity.address) {
        return res.status(400).json({ error: 'Charity address is missing' });
      }
      const coords = await geocodeAddress(charity.address);
      if (!coords) {
        return res.status(400).json({ error: 'Could not geocode charity address' });
      }
      charity.latitude = coords.lat;
      charity.longitude = coords.lon;
      await charity.save();
    }

    const restaurants = await User.find({ role: 'restaurant', isApproved: true });
    const restaurantsWithDistance = [];

    for (const restaurant of restaurants) {
      let distance = null;

      if (!restaurant.latitude || !restaurant.longitude) {
        if (restaurant.address) {
          const coords = await geocodeAddress(restaurant.address);
          if (coords) {
            restaurant.latitude = coords.lat;
            restaurant.longitude = coords.lon;
            await restaurant.save();
          }
        }
      }

      if (restaurant.latitude && restaurant.longitude) {
        distance = calculateDistance(
          charity.latitude,
          charity.longitude,
          restaurant.latitude,
          restaurant.longitude
        );
      }

      const availableFoodCount = await FoodItem.countDocuments({
        restaurantId: restaurant._id,
        status: 'available',
        expiryTime: { $gt: new Date() }
      });

      restaurantsWithDistance.push({
        id: restaurant._id,
        name: restaurant.name,
        address: restaurant.address,
        restaurantType: restaurant.restaurantType,
        openingHours: restaurant.openingHours,
        distance: distance !== null ? `${distance.toFixed(1)} km` : 'Unknown',
        distanceValue: distance !== null ? distance : 9999,
        availableFoodCount
      });
    }

    restaurantsWithDistance.sort((a, b) => a.distanceValue - b.distanceValue);
    res.json(restaurantsWithDistance);
  } catch (error) {
    console.error('Nearest restaurants error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get charity stats
router.get('/stats', auth, ensureCharity, async (req, res) => {
  try {
    const claimedFoods = await FoodItem.find({
      claimedBy: req.user._id,
      status: 'claimed'
    });

    const totalClaimedKg = claimedFoods.reduce((sum, item) => sum + (item.quantityKg || 0), 0);
    const mealsProvided = totalClaimedKg * 4;

    res.json({
      totalClaimed: claimedFoods.length,
      totalClaimedKg,
      mealsProvided,
      activePickups: 0
    });
  } catch (error) {
    console.error('Charity stats error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Claim food item
router.post('/claim/:foodId', auth, ensureCharity, async (req, res) => {
  try {
    const food = await FoodItem.findById(req.params.foodId);

    if (!food) {
      return res.status(404).json({ error: 'Food item not found' });
    }

    if (food.status !== 'available') {
      return res.status(400).json({ error: 'Food already claimed or expired' });
    }

    if (new Date(food.expiryTime) < new Date()) {
      food.status = 'expired';
      await food.save();
      return res.status(400).json({ error: 'Food has expired' });
    }

    food.status = 'claimed';
    food.claimedBy = req.user._id;
    food.claimedAt = new Date();
    await food.save();

    res.json({ message: 'Food claimed successfully! The restaurant will contact you for pickup.' });
  } catch (error) {
    console.error('Claim food error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get selected restaurant details and available foods
router.get('/restaurant/:restaurantId/foods', auth, ensureCharity, async (req, res) => {
  try {
    const restaurant = await User.findById(req.params.restaurantId);

    if (!restaurant || restaurant.role !== 'restaurant') {
      return res.status(404).json({ error: 'Restaurant not found' });
    }

    const now = new Date();
    const foods = await FoodItem.find({
      restaurantId: restaurant._id,
      status: 'available',
      expiryTime: { $gt: now }
    }).sort({ expiryTime: 1 });

    const mappedFoods = foods.map((food) => ({
      ...food.toObject(),
      id: food._id,
      quantity: food.quantityKg
    }));

    res.json({
      restaurant: {
        id: restaurant._id,
        name: restaurant.name,
        address: restaurant.address,
        restaurantType: restaurant.restaurantType,
        openingHours: restaurant.openingHours
      },
      foods: mappedFoods
    });
  } catch (error) {
    console.error('Restaurant foods error:', error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;