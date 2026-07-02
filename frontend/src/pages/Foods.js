import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './Foods.css';

const Foods = () => {
  const [foodListings, setFoodListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadFoodListings();
  }, []);

  const loadFoodListings = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/foods/listings');
      setFoodListings(response.data);
    } catch (error) {
      setError('Error loading food listings');
      console.error('Error loading food listings:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatExpiryTime = (expiryTime) => {
    const now = new Date();
    const expiry = new Date(expiryTime);
    const diffMs = expiry - now;
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffHours / 24);

    if (diffHours < 0) return 'Expired';
    if (diffDays > 0) return `${diffDays} days left`;
    if (diffHours > 0) return `${diffHours} hours left`;
    return 'Less than 1 hour left';
  };

  const getUrgencyClass = (hoursLeft) => {
    if (hoursLeft <= 2) return 'urgent';
    if (hoursLeft <= 6) return 'warning';
    return 'normal';
  };

  return (
    <div className="foods-page">
      {/* Page Header */}
      <section className="page-header">
        <h1>Available Food</h1>
        <p>Discover surplus food from local restaurants ready for pickup</p>
      </section>

      <div className="foods-container">
        {loading ? (
          <div className="loading">
            <i className="fas fa-spinner fa-spin"></i>
            <p>Loading available food...</p>
          </div>
        ) : error ? (
          <div className="error-message">
            <i className="fas fa-exclamation-triangle"></i>
            <p>{error}</p>
          </div>
        ) : foodListings.length === 0 ? (
          <div className="empty-state">
            <i className="fas fa-utensils"></i>
            <h3>No Food Available</h3>
            <p>Check back later for new surplus food listings from restaurants.</p>
          </div>
        ) : (
          <div className="food-grid">
            {foodListings.map(food => (
              <div key={food.id} className="food-card">
                <div className="food-header">
                  <div className="food-emoji">{food.emoji}</div>
                  <div className="food-basic-info">
                    <h3 className="food-name">{food.foodName}</h3>
                    <p className="restaurant-name">
                      <i className="fas fa-store"></i> {food.restaurantName}
                    </p>
                  </div>
                </div>

                <div className="food-details">
                  <div className="food-quantity">
                    <span className="quantity-badge">
                      {food.quantityKg} {food.quantityType}
                    </span>
                  </div>

                  <div className="food-description">
                    {food.description && <p>{food.description}</p>}
                  </div>

                  <div className="food-timing">
                    <div className={`expiry-info ${getUrgencyClass(food.hoursLeft)}`}>
                      <i className="fas fa-clock"></i>
                      <span>{formatExpiryTime(food.expiryTime)}</span>
                    </div>
                  </div>
                </div>

                <div className="food-actions">
                  <button className="btn-contact">
                    <i className="fas fa-phone"></i> Contact Restaurant
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Foods;