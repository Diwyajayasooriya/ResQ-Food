const mongoose = require('mongoose');

const foodItemSchema = new mongoose.Schema({
  restaurantId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  foodName: {
    type: String,
    required: true,
    trim: true
  },
  emoji: {
    type: String,
    default: '🍽️'
  },
  quantityType: {
    type: String,
    default: 'kg',
    enum: ['kg', 'lbs', 'pieces', 'servings']
  },
  quantityKg: {
    type: Number,
    required: true,
    min: 0
  },
  description: {
    type: String,
    trim: true
  },
  expiryTime: {
    type: Date,
    required: true
  },
  status: {
    type: String,
    enum: ['available', 'claimed', 'expired'],
    default: 'available'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Virtual for hours left until expiry
foodItemSchema.virtual('hoursLeft').get(function() {
  const now = new Date();
  const diff = (this.expiryTime - now) / (1000 * 60 * 60);
  return diff > 0 ? Math.round(diff * 10) / 10 : 0;
});

// Ensure virtual fields are serialized
foodItemSchema.set('toJSON', { virtuals: true });
foodItemSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('FoodItem', foodItemSchema);