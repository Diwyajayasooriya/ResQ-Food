import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './CharityDashboard.css';

const CharityDashboard = () => {
  const [user, setUser] = useState(null);
  const [restaurants, setRestaurants] = useState([]);
  const [stats, setStats] = useState({
    totalClaimed: 0,
    totalClaimedKg: 0,
    mealsProvided: 0
  });
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    checkAuth();
    loadNearbyRestaurants();
    loadCharityStats();
  }, []);

 
  const checkAuth = useCallback(async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        navigate('/login');
        return;
      }

      const response = await axios.get('http://localhost:5000/api/auth/me', {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.data.role !== 'charity') {
        navigate('/login');
        return;
      }

      setUser(response.data);
    } catch (error) {
      navigate('/login');
    }
  }, [navigate]);

  const loadNearbyRestaurants = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:5000/api/charity/nearest-restaurants', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setRestaurants(response.data);
    } catch (error) {
      console.error('Error loading restaurants:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadCharityStats = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:5000/api/charity/stats', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setStats(response.data);
    } catch (error) {
      console.error('Error loading stats:', error);
    }
  };

  const getDistanceColor = (distance) => {
    if (!distance || distance === 'Unknown') return '#64748B';
    const value = parseFloat(distance);
    if (value <= 2) return '#10B981';
    if (value <= 5) return '#F59E0B';
    return '#EF4444';
  };

  const getExpiryStatus = (expiryTime) => {
    const expiryDate = new Date(expiryTime);
    const now = new Date();
    const hoursLeft = (expiryDate - now) / (1000 * 60 * 60);
    
    if (hoursLeft <= 6) return { class: 'danger', text: `⚠️ ${Math.round(hoursLeft)}h left` };
    if (hoursLeft <= 24) return { class: 'warning', text: `${Math.round(hoursLeft)}h left` };
    return { class: 'normal', text: `${Math.round(hoursLeft)}h left` };
  };

  return (
    <div className="charity-dashboard">
      {/* Hero Section - Matching Home Page */}
      <section className="hero-charity">
        <div className="hero-content">
          <h1>Welcome, {user?.name}! 🤝</h1>
          <p>Find and claim surplus food from restaurants near you</p>
        </div>
      </section>

      <div className="dashboard-container">
        {/* Stats Grid */}
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon">📦</div>
            <div className="stat-number">{stats.totalClaimed}</div>
            <div className="stat-label">Items Claimed</div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">🌾</div>
            <div className="stat-number">{stats.totalClaimedKg} kg</div>
            <div className="stat-label">Food Saved</div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">🍽️</div>
            <div className="stat-number">{stats.mealsProvided}</div>
            <div className="stat-label">Meals Provided</div>
          </div>
        </div>

        {/* Message Alert */}
        {message && (
          <div className={`alert ${message.includes('✅') ? 'alert-success' : 'alert-error'}`}>
            {message}
          </div>
        )}

        {/* Nearest Restaurants Section */}
        <div className="section-header">
          <h2>📍 Restaurants Near You</h2>
          <p>Sorted by distance - AI-powered location matching</p>
        </div>

        {loading ? (
          <div className="loading-spinner">Loading nearby restaurants...</div>
        ) : restaurants.length === 0 ? (
          <div className="empty-state">
            <i className="fas fa-store-slash"></i>
            <p>No restaurants found nearby. Check back later!</p>
          </div>
        ) : (
          <div className="restaurants-grid">
            {restaurants.map(restaurant => (
              <div 
                key={restaurant.id} 
                className="restaurant-card"
                onClick={() => navigate(`/charity-dashboard/restaurant/${restaurant.id}`)}
              >
                <div className="restaurant-header">
                  <div className="restaurant-icon">🏪</div>
                  <div className="restaurant-info">
                    <h3>{restaurant.name}</h3>
                    <p className="restaurant-type">{restaurant.restaurantType || 'Restaurant'}</p>
                  </div>
                  <div 
                    className="restaurant-distance"
                    style={{ color: getDistanceColor(restaurant.distance) }}
                  >
                    <i className="fas fa-location-dot"></i> {restaurant.distance}
                  </div>
                </div>
                <div className="restaurant-body">
                  <div className="restaurant-address">
                    <i className="fas fa-map-marker-alt"></i> {restaurant.address || 'Address not specified'}
                  </div>
                  <div className="restaurant-hours">
                    <i className="fas fa-clock"></i> {restaurant.openingHours || 'Hours not specified'}
                  </div>
                  <div className="restaurant-food-count">
                    <i className="fas fa-utensils"></i> {restaurant.availableFoodCount} items available
                  </div>
                </div>
                <div className="restaurant-footer">
                  <button className="view-food-btn">
                    View Available Food <i className="fas fa-arrow-right"></i>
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

export default CharityDashboard;