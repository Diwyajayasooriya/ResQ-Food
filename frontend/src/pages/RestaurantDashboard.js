import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './RestaurantDashboard.css';

const RestaurantDashboard = () => {
  const [user, setUser] = useState(null);
  const [foodItems, setFoodItems] = useState([]);
  const [stats, setStats] = useState({
    totalItems: 0,
    totalKg: 0,
    totalPieces: 0,
    expiringSoon: 0
  });
  const [formData, setFormData] = useState({
    foodName: '',
    emoji: '🍽️',
    quantityType: 'kg',
    quantity: '',
    description: '',
    expiryTime: ''
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    checkAuth();
    loadFoodItems();
    setDefaultExpiry();
    
    const interval = setInterval(() => {
      removeExpiredItems();
    }, 60000);
    
    return () => clearInterval(interval);
  }, []);

  const checkAuth = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        navigate('/login');
        return;
      }

      const response = await axios.get('http://localhost:5000/api/auth/me', {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.data.role !== 'restaurant') {
        navigate('/login');
        return;
      }

      setUser(response.data);
    } catch (error) {
      navigate('/login');
    }
  };

  const loadFoodItems = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:5000/api/foods/restaurant', {
        headers: { Authorization: `Bearer ${token}` }
      });

      const activeItems = response.data.filter(item => {
        const expiryDate = new Date(item.expiryTime);
        const now = new Date();
        return expiryDate > now;
      });

      setFoodItems(activeItems);
      calculateStats(activeItems);
      
      const expiredItems = response.data.filter(item => {
        const expiryDate = new Date(item.expiryTime);
        const now = new Date();
        return expiryDate <= now;
      });
      
      if (expiredItems.length > 0) {
        await deleteExpiredItems(expiredItems);
      }
    } catch (error) {
      console.error('Error loading food items:', error);
    }
  };

  const deleteExpiredItems = async (expiredItems) => {
    const token = localStorage.getItem('token');
    for (const item of expiredItems) {
      try {
        await axios.delete(`http://localhost:5000/api/foods/restaurant/${item.id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
      } catch (error) {
        console.error(`Error removing expired item:`, error);
      }
    }
  };

  const removeExpiredItems = async () => {
    const now = new Date();
    const expiredItems = foodItems.filter(item => {
      const expiryDate = new Date(item.expiryTime);
      return expiryDate <= now;
    });

    if (expiredItems.length > 0) {
      const token = localStorage.getItem('token');
      for (const item of expiredItems) {
        try {
          await axios.delete(`http://localhost:5000/api/foods/restaurant/${item.id}`, {
            headers: { Authorization: `Bearer ${token}` }
          });
        } catch (error) {
          console.error(`Error removing expired item:`, error);
        }
      }
      loadFoodItems();
      
      setMessage(`${expiredItems.length} expired item(s) have been automatically removed.`);
      setTimeout(() => setMessage(''), 3000);
    }
  };

  const calculateStats = (items) => {
    const now = new Date();
    const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);

    let totalKg = 0;
    let totalPieces = 0;
    let expiringSoon = 0;

    items.forEach(item => {
      if (item.quantityType === 'kg') {
        totalKg += item.quantityKg;
      } else {
        totalPieces += item.quantityKg;
      }

      const expiryDate = new Date(item.expiryTime);
      if (expiryDate <= tomorrow && expiryDate > now) {
        expiringSoon++;
      }
    });

    setStats({
      totalItems: items.length,
      totalKg: totalKg.toFixed(1),
      totalPieces: totalPieces,
      expiringSoon
    });
  };

  const setDefaultExpiry = () => {
    const defaultDate = new Date();
    defaultDate.setHours(defaultDate.getHours() + 4);
    const formatted = defaultDate.toISOString().slice(0, 16);
    setFormData(prev => ({ ...prev, expiryTime: formatted }));
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleQuantityTypeChange = (type) => {
    setFormData(prev => ({ ...prev, quantityType: type }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    const selectedExpiry = new Date(formData.expiryTime);
    const now = new Date();
    if (selectedExpiry <= now) {
      setMessage('❌ Expiry time must be in the future!');
      setLoading(false);
      return;
    }

    try {
      const token = localStorage.getItem('token');
        await axios.post('http://localhost:5000/api/foods/restaurant', {
        foodName: formData.foodName,
        emoji: formData.emoji,
        quantityType: formData.quantityType,
        quantityKg: parseFloat(formData.quantity),
        description: formData.description,
        expiryTime: formData.expiryTime
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      setMessage('✅ Food item added successfully!');
      setFormData({
        foodName: '',
        emoji: '🍽️',
        quantityType: 'kg',
        quantity: '',
        description: '',
        expiryTime: formData.expiryTime
      });
      loadFoodItems();
      
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      setMessage(error.response?.data?.error || '❌ Error adding food item');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this item?')) return;

    try {
      const token = localStorage.getItem('token');
      await axios.delete(`http://localhost:5000/api/foods/restaurant/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      loadFoodItems();
      setMessage('✅ Item deleted successfully');
      setTimeout(() => setMessage(''), 2000);
    } catch (error) {
      setMessage('❌ Error deleting item');
    }
  };

  const getEmojiOptions = () => [
    { value: '🍕', label: '🍕 Pizza' },
    { value: '🍔', label: '🍔 Burger' },
    { value: '🍣', label: '🍣 Sushi' },
    { value: '🍛', label: '🍛 Curry' },
    { value: '🍝', label: '🍝 Pasta' },
    { value: '🥗', label: '🥗 Salad' },
    { value: '🍜', label: '🍜 Noodles' },
    { value: '🍚', label: '🍚 Rice' },
    { value: '🌮', label: '🌮 Taco' },
    { value: '🥪', label: '🥪 Sandwich' },
    { value: '🍲', label: '🍲 Soup' },
    { value: '🍰', label: '🍰 Dessert' },
    { value: '🍽️', label: '🍽️ General' }
  ];

  const getExpiryStatus = (expiryTime) => {
    const expiryDate = new Date(expiryTime);
    const now = new Date();
    const hoursLeft = (expiryDate - now) / (1000 * 60 * 60);
    
    if (hoursLeft <= 0) return { class: 'expired', text: '⚠️ EXPIRED' };
    if (hoursLeft <= 6) return { class: 'danger', text: `⚠️ ${Math.round(hoursLeft)}h left` };
    if (hoursLeft <= 24) return { class: 'warning', text: `${Math.round(hoursLeft)}h left` };
    return { class: 'normal', text: `${Math.round(hoursLeft)}h left` };
  };

  return (
    <div className="restaurant-dashboard">
      {/* Hero Section - Matching Home Page */}
      <section className="hero-dashboard">
        <div className="hero-content">
          <h1>Welcome, {user?.name}! 🍽️</h1>
          <p>Manage your surplus food inventory and make a difference</p>
        </div>
      </section>

      <div className="dashboard-container">
        {/* Stats Grid - Matching Home Page Stats */}
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon">📦</div>
            <div className="stat-number">{stats.totalItems}</div>
            <div className="stat-label">Total Items</div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">⚖️</div>
            <div className="stat-number">{stats.totalKg} kg</div>
            <div className="stat-label">Total Weight</div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">🔢</div>
            <div className="stat-number">{stats.totalPieces}</div>
            <div className="stat-label">Total Pieces</div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">⏰</div>
            <div className="stat-number">{stats.expiringSoon}</div>
            <div className="stat-label">Expiring in 24h</div>
          </div>
        </div>

        {/* Message Alert */}
        {message && (
          <div className={`alert ${message.includes('✅') ? 'alert-success' : 'alert-error'}`}>
            {message}
          </div>
        )}

        {/* Main Content - Two Columns */}
        <div className="two-columns">
          {/* Add Food Form Card */}
          <div className="card">
            <h3><i className="fas fa-plus-circle"></i> Add New Food Item</h3>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label><i className="fas fa-utensils"></i> Food Name *</label>
                <input
                  type="text"
                  name="foodName"
                  value={formData.foodName}
                  onChange={handleInputChange}
                  required
                  placeholder="e.g., Margherita Pizza, Butter Chicken"
                />
              </div>

              <div className="form-group">
                <label><i className="fas fa-smile"></i> Food Emoji</label>
                <select name="emoji" value={formData.emoji} onChange={handleInputChange}>
                  {getEmojiOptions().map(option => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label><i className="fas fa-balance-scale"></i> Quantity Type *</label>
                <div className="quantity-type">
                  <div
                    className={`quantity-option ${formData.quantityType === 'kg' ? 'selected' : ''}`}
                    onClick={() => handleQuantityTypeChange('kg')}
                  >
                    <i className="fas fa-weight-hanging"></i> Kilograms (kg)
                  </div>
                  <div
                    className={`quantity-option ${formData.quantityType === 'pieces' ? 'selected' : ''}`}
                    onClick={() => handleQuantityTypeChange('pieces')}
                  >
                    <i className="fas fa-pizza-slice"></i> Pieces (count)
                  </div>
                </div>
              </div>

              <div className="form-group">
                <label><i className="fas fa-chart-line"></i> Quantity *</label>
                <div className="quantity-input-group">
                  <input
                    type="number"
                    name="quantity"
                    value={formData.quantity}
                    onChange={handleInputChange}
                    step={formData.quantityType === 'kg' ? '0.1' : '1'}
                    required
                    placeholder={formData.quantityType === 'kg' ? 'e.g., 5.5' : 'e.g., 20'}
                  />
                  <span className="quantity-unit">
                    {formData.quantityType === 'kg' ? 'kg' : 'pieces'}
                  </span>
                </div>
              </div>

              <div className="form-group">
                <label><i className="fas fa-align-left"></i> Description</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  rows="2"
                  placeholder="Describe the food (ingredients, allergens, packaging, etc.)"
                ></textarea>
              </div>

              <div className="form-group">
                <label><i className="fas fa-clock"></i> Expiry Date & Time *</label>
                <input
                  type="datetime-local"
                  name="expiryTime"
                  value={formData.expiryTime}
                  onChange={handleInputChange}
                  required
                />
                <small className="form-hint">Must be set to a future date and time</small>
              </div>

              <button type="submit" className="btn-submit" disabled={loading}>
                <i className="fas fa-cloud-upload-alt"></i> {loading ? 'Posting...' : 'Post Surplus Food'}
              </button>
            </form>
          </div>

          {/* Food Items List - Card Grid View */}
          <div className="card">
            <h3><i className="fas fa-list"></i> My Food Items</h3>
            <div className="food-items-grid">
              {foodItems.length === 0 ? (
                <div className="empty-state">
                  <i className="fas fa-box-open"></i>
                  <p>No food items yet. Add your first surplus food item!</p>
                </div>
              ) : (
                foodItems.map(item => {
                  const expiryStatus = getExpiryStatus(item.expiryTime);
                  return (
                    <div key={item.id} className="food-item-card">
                      <div className="food-item-image">
                        <div className="food-item-emoji">{item.emoji || '🍽️'}</div>
                      </div>
                      <div className="food-item-content">
                        <div className="food-item-name">{item.foodName}</div>
                        <div className="food-item-description">
                          {item.description ? item.description.substring(0, 60) : 'No description'}
                        </div>
                        <div className="food-item-meta">
                          <span className={`food-badge ${item.quantityType === 'kg' ? 'badge-kg' : 'badge-pieces'}`}>
                            {item.quantityKg} {item.quantityType === 'kg' ? 'kg' : 'pieces'}
                          </span>
                          <span className={`expiry-badge ${expiryStatus.class}`}>
                            {expiryStatus.text}
                          </span>
                        </div>
                        <div className="food-item-actions">
                          <button
                            className="btn-icon btn-delete"
                            onClick={() => handleDelete(item.id)}
                          >
                            <i className="fas fa-trash"></i> Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RestaurantDashboard;