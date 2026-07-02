const express = require('express');
const { body, validationResult } = require('express-validator');
const FoodItem = require('../models/FoodItem');
const User = require('../models/User');
const auth = require('../middleware/auth');

const router = express.Router();

// Get restaurant's food items
router.get('/restaurant', auth, async (req, res) => {
  try {
    if (req.user.role !== 'restaurant') {
      return res.status(403).json({ error: 'Access denied' });
    }

    const foods = await FoodItem.find({
      restaurantId: req.user._id,
      status: 'available'
    }).sort({ expiryTime: 1 });

    res.json(foods);
  } catch (error) {
    console.error('Get restaurant foods error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Add food item
router.post('/restaurant', [
  auth,
  body('foodName').trim().isLength({ min: 1 }).withMessage('Food name is required'),
  body('quantityKg').isFloat({ min: 0.1 }).withMessage('Quantity must be greater than 0'),
  body('expiryTime').isISO8601().withMessage('Valid expiry time required')
], async (req, res) => {
  try {
    if (req.user.role !== 'restaurant') {
      return res.status(403).json({ error: 'Access denied' });
    }

    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { foodName, emoji, quantityType, quantityKg, description, expiryTime } = req.body;

    const foodItem = new FoodItem({
      restaurantId: req.user._id,
      foodName,
      emoji: emoji || '🍽️',
      quantityType: quantityType || 'kg',
      quantityKg: parseFloat(quantityKg),
      description,
      expiryTime: new Date(expiryTime)
    });

    await foodItem.save();
    res.status(201).json(foodItem);
  } catch (error) {
    console.error('Add food item error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Update food item
router.put('/restaurant/:id', auth, async (req, res) => {
  try {
    if (req.user.role !== 'restaurant') {
      return res.status(403).json({ error: 'Access denied' });
    }

    const foodItem = await FoodItem.findOne({
      _id: req.params.id,
      restaurantId: req.user._id
    });

    if (!foodItem) {
      return res.status(404).json({ error: 'Food item not found' });
    }

    const updates = {};
    const allowedUpdates = ['foodName', 'emoji', 'quantityType', 'quantityKg', 'description', 'expiryTime'];

    allowedUpdates.forEach(field => {
      if (req.body[field] !== undefined) {
        updates[field] = field === 'expiryTime' ? new Date(req.body[field]) : req.body[field];
      }
    });

    Object.assign(foodItem, updates);
    await foodItem.save();

    res.json(foodItem);
  } catch (error) {
    console.error('Update food item error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Delete food item
router.delete('/restaurant/:id', auth, async (req, res) => {
  try {
    if (req.user.role !== 'restaurant') {
      return res.status(403).json({ error: 'Access denied' });
    }

    const foodItem = await FoodItem.findOneAndDelete({
      _id: req.params.id,
      restaurantId: req.user._id
    });

    if (!foodItem) {
      return res.status(404).json({ error: 'Food item not found' });
    }

    res.json({ message: 'Food item deleted successfully' });
  } catch (error) {
    console.error('Delete food item error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get all available food listings (public)
router.get('/listings', async (req, res) => {
  try {
    const now = new Date();
    const foods = await FoodItem.find({
      status: 'available',
      expiryTime: { $gt: now }
    }).populate('restaurantId', 'name').sort({ expiryTime: 1 });

    const result = foods.map(food => ({
      id: food._id,
      foodName: food.foodName,
      emoji: food.emoji,
      quantityType: food.quantityType,
      quantityKg: food.quantityKg,
      description: food.description,
      expiryTime: food.expiryTime.toISOString(),
      hoursLeft: food.hoursLeft,
      status: food.status,
      restaurantName: food.restaurantId?.name || 'Unknown'
    }));

    res.json(result);
  } catch (error) {
    console.error('Get food listings error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get food items for a specific restaurant (for charities to view)
router.get('/restaurant/:restaurantId', async (req, res) => {
  try {
    const { restaurantId } = req.params;
    const now = new Date();

    const foods = await FoodItem.find({
      restaurantId,
      status: 'available',
      expiryTime: { $gt: now }
    })
      .sort({ expiryTime: 1 })
      .lean();

    const mappedFoods = foods.map((food) => ({
      ...food,
      id: food._id,
      quantity: food.quantityKg
    }));

    res.json(mappedFoods);
  } catch (error) {
    console.error('Get restaurant foods error:', error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;