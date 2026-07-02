import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import './RestaurantFoods.css';

const RestaurantFoods = () => {
  const [restaurant, setRestaurant] = useState(null);
  const [foods, setFoods] = useState([]);
  const [selectedIds, setSelectedIds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const navigate = useNavigate();
  const { restaurantId } = useParams();

  const loadRestaurantFoods = useCallback(async () => {
    setLoading(true);
    setError('');
    setMessage('');

    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(
        `http://localhost:5000/api/charity/restaurant/${restaurantId}/foods`,
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      setRestaurant(response.data.restaurant);
      setFoods(response.data.foods || []);
      setSelectedIds([]);
    } catch (error) {
      console.error('Error loading restaurant foods:', error);
      setError(error.response?.data?.error || 'Unable to load restaurant food items.');
    } finally {
      setLoading(false);
    }
  }, [restaurantId]);

  useEffect(() => {
    loadRestaurantFoods();
  }, [loadRestaurantFoods]);

  const formatExpiryTime = (expiryTime) => {
    const expiryDate = new Date(expiryTime);
    const now = new Date();
    const diffMs = expiryDate - now;
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffHours / 24);

    if (diffHours < 0) {
      return 'Expired';
    }
    if (diffDays > 0) {
      return `${diffDays} days left`;
    }
    if (diffHours > 0) {
      return `${diffHours} hours left`;
    }
    return 'Less than 1 hour left';
  };

  const getUrgencyClass = (expiryTime) => {
    const expiryDate = new Date(expiryTime);
    const now = new Date();
    const diffHours = (expiryDate - now) / (1000 * 60 * 60);

    if (diffHours <= 0) return 'expired';
    if (diffHours <= 2) return 'urgent';
    if (diffHours <= 6) return 'warning';
    return 'normal';
  };

  const toggleSelection = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const selectAll = () => {
    setSelectedIds(foods.map((food) => food.id));
  };

  const clearSelection = () => {
    setSelectedIds([]);
  };

  const claimSelected = async () => {
    if (selectedIds.length === 0) {
      setMessage('Please select at least one food item to claim.');
      return;
    }

    if (!window.confirm(`Claim ${selectedIds.length} selected item(s)?`)) return;

    try {
      const token = localStorage.getItem('token');
      await Promise.all(
        selectedIds.map((id) =>
          axios.post(
            `http://localhost:5000/api/charity/claim/${id}`,
            {},
            {
              headers: { Authorization: `Bearer ${token}` }
            }
          )
        )
      );

      setMessage('✅ Selected items have been claimed successfully.');
      setSelectedIds([]);
      loadRestaurantFoods();
    } catch (error) {
      console.error('Error claiming selected items:', error);
      setError(error.response?.data?.error || 'Error claiming selected items.');
    }
  };

  const claimItem = async (id) => {
    if (!window.confirm('Claim this food item?')) return;

    try {
      const token = localStorage.getItem('token');
      await axios.post(`http://localhost:5000/api/charity/claim/${id}`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });

      setMessage('✅ Food item claimed successfully.');
      setSelectedIds((prev) => prev.filter((item) => item !== id));
      loadRestaurantFoods();
    } catch (error) {
      console.error('Error claiming food item:', error);
      setError(error.response?.data?.error || 'Error claiming food item.');
    }
  };

  return (
    <div className="restaurant-foods-page">
      <section className="hero-restaurant-foods">
        <div className="hero-content">
          <div>
            <p className="eyebrow">Charity Dashboard</p>
            <h1>Available Foods from {restaurant?.name || 'the Restaurant'}</h1>
            <p>Pick the surplus items you need and claim them with a confident, polished workflow.</p>
          </div>
          <button className="btn-secondary" onClick={() => navigate('/charity-dashboard')}>
            ← Back to Nearby Restaurants
          </button>
        </div>
      </section>

      <div className="restaurant-foods-container">
        {loading ? (
          <div className="loading-panel">
            <div className="loader"></div>
            <p>Loading restaurant details and available food...</p>
          </div>
        ) : error ? (
          <div className="error-panel">
            <h3>Unable to load this page</h3>
            <p>{error}</p>
            <button className="btn-primary" onClick={() => navigate('/charity-dashboard')}>
              Return to Restaurants
            </button>
          </div>
        ) : (
          <>
            <div className="restaurant-summary-panel">
              <div>
                <span className="restaurant-type-badge">{restaurant?.restaurantType || 'Restaurant'}</span>
                <h2>{restaurant?.name}</h2>
                <p>{restaurant?.address || 'Address not specified'}</p>
              </div>
              <div className="restaurant-stats">
                <div>
                  <span>Opening Hours</span>
                  <strong>{restaurant?.openingHours || 'Not specified'}</strong>
                </div>
                <div>
                  <span>Available Items</span>
                  <strong>{foods.length}</strong>
                </div>
              </div>
            </div>

            <div className="selection-toolbar">
              <div>
                <p className="toolbar-label">Selected Items</p>
                <h3>{selectedIds.length} item(s) selected</h3>
              </div>
              <div className="toolbar-actions">
                <button className="btn-tertiary" onClick={selectAll}>
                  Select All
                </button>
                <button className="btn-tertiary" onClick={clearSelection}>
                  Clear Selection
                </button>
                <button
                  className="btn-primary"
                  onClick={claimSelected}
                  disabled={selectedIds.length === 0}
                >
                  Claim Selected
                </button>
              </div>
            </div>

            {message && <div className="message success">{message}</div>}
            {selectedIds.length > 0 && <div className="message info">You can also claim items individually with the card buttons.</div>}

            {foods.length === 0 ? (
              <div className="empty-state">
                <h3>No available food items</h3>
                <p>This restaurant currently has no surplus food ready for claiming.</p>
              </div>
            ) : (
              <div className="foods-grid">
                {foods.map((food) => {
                  const expiryClass = getUrgencyClass(food.expiryTime);
                  return (
                    <article
                      key={food.id}
                      className={`food-card ${selectedIds.includes(food.id) ? 'selected' : ''}`}
                    >
                      <label className="food-card-select">
                        <input
                          type="checkbox"
                          checked={selectedIds.includes(food.id)}
                          onChange={() => toggleSelection(food.id)}
                        />
                        <span>Select</span>
                      </label>

                      <div className="food-card-top">
                        <div className="food-emoji">{food.emoji || '🍽️'}</div>
                        <div>
                          <h3>{food.foodName}</h3>
                          <p className="food-restaurant">{restaurant?.name}</p>
                        </div>
                      </div>

                      <p className="food-description">{food.description || 'No description provided.'}</p>

                      <div className="food-meta-row">
                        <span className="food-badge">{food.quantityKg} {food.quantityType}</span>
                        <span className={`expiry-pill ${expiryClass}`}>{formatExpiryTime(food.expiryTime)}</span>
                      </div>

                      <div className="food-card-footer">
                        <button className="btn-primary" onClick={() => claimItem(food.id)}>
                          Claim This Item
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default RestaurantFoods;
