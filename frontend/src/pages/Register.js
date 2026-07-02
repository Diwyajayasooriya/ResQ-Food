import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import './Register.css';

const Register = () => {
  const navigate = useNavigate();
  const [selectedRole, setSelectedRole] = useState('restaurant');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  
  // Form data state
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    address: '',
    role: 'restaurant',
    restaurantType: '',
    openingHours: '',
    charityRegistration: '',
    missionStatement: ''
  });

  // Time slots state
  const [timeSlots, setTimeSlots] = useState({
    weekdaysClosed: false,
    weekdaysOpen: '09:00',
    weekdaysClose: '21:00',
    weekendClosed: false,
    weekendOpen: '10:00',
    weekendClose: '18:00'
  });

  const handleRoleSelect = (role) => {
    setSelectedRole(role);
    setFormData({ ...formData, role });
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleTimeSlotChange = (e) => {
    const { id, value, type, checked } = e.target;
    if (type === 'checkbox') {
      setTimeSlots({ ...timeSlots, [id]: checked });
    } else {
      setTimeSlots({ ...timeSlots, [id]: value });
    }
  };

  const getFormattedOpeningHours = () => {
    const { weekdaysClosed, weekdaysOpen, weekdaysClose, weekendClosed, weekendOpen, weekendClose } = timeSlots;
    
    if (weekdaysClosed && weekendClosed) {
      return 'Closed All Days';
    } else if (weekdaysClosed) {
      return `Weekend: ${weekendOpen} - ${weekendClose}`;
    } else if (weekendClosed) {
      return `Weekdays: ${weekdaysOpen} - ${weekdaysClose}`;
    } else {
      return `Weekdays: ${weekdaysOpen} - ${weekdaysClose} | Weekend: ${weekendOpen} - ${weekendClose}`;
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: '', text: '' });

    const submitData = {
      ...formData,
      opening_hours: selectedRole === 'restaurant' ? getFormattedOpeningHours() : ''
    };

    // Validation
    if (!submitData.name || !submitData.email || !submitData.password || !submitData.address) {
      setMessage({ type: 'error', text: 'Please fill all required fields!' });
      setLoading(false);
      return;
    }

    if (selectedRole === 'charity' && !submitData.charityRegistration) {
      setMessage({ type: 'error', text: 'Charity Registration Number is required!' });
      setLoading(false);
      return;
    }

    try {
      const response = await axios.post('http://localhost:5000/api/auth/register', submitData);
      
      if (response.status === 201 || response.status === 200) {
        setMessage({ type: 'success', text: 'Registration successful! You can now login.' });
        setTimeout(() => {
          navigate('/login');
        }, 2000);
      }
    } catch (error) {
      setMessage({ 
        type: 'error', 
        text: error.response?.data?.error || 'Registration failed. Please try again.' 
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="register-page">
      {/* Hero Section */}
      <section className="hero-register">
        <h1>Join the Movement</h1>
        <p>Be part of the solution to reduce food waste and feed communities</p>
      </section>

      <div className="register-container">
        {/* Role Selection Cards */}
        <div className="role-selector">
          <div
            className={`role-card ${selectedRole === 'restaurant' ? 'selected' : ''}`}
            onClick={() => handleRoleSelect('restaurant')}
          >
            <div className="role-icon">🏪</div>
            <h3>Register as Restaurant</h3>
            <p>Post surplus food, reduce waste, and help your community</p>
            {selectedRole === 'restaurant' && <div className="selected-badge">✓ Selected</div>}
          </div>
          <div
            className={`role-card ${selectedRole === 'charity' ? 'selected' : ''}`}
            onClick={() => handleRoleSelect('charity')}
          >
            <div className="role-icon">💚</div>
            <h3>Register as Charity</h3>
            <p>Claim surplus food and feed those in need</p>
            {selectedRole === 'charity' && <div className="selected-badge">✓ Selected</div>}
          </div>
        </div>

        {/* Form with Image Side */}
        <div className="form-wrapper">
          <div className="form-side">
            <div className="form-title" id="formTitle">
              {selectedRole === 'restaurant' ? '🏪 Restaurant Registration' : '💚 Charity Registration'}
            </div>
            <div className="form-subtitle" id="formSubtitle">
              {selectedRole === 'restaurant' 
                ? 'Fill out the details below to join as a restaurant partner'
                : 'Fill out the details below to join as a charity partner'}
            </div>

            {message.text && (
              <div className={`alert-${message.type}`}>
                {message.type === 'success' ? '✅ ' : '❌ '}{message.text}
              </div>
            )}

            <form id="registerForm" onSubmit={handleSubmit}>
              {/* Common Fields */}
              <div className="form-group">
                <label><i className="fas fa-user"></i> {selectedRole === 'restaurant' ? 'Restaurant Name *' : 'Organization Name *'}</label>
                <input type="text" name="name" value={formData.name} onChange={handleChange} required placeholder="Your name or organization name" />
              </div>

              <div className="form-group">
                <label><i className="fas fa-envelope"></i> Email *</label>
                <input type="email" name="email" value={formData.email} onChange={handleChange} required placeholder="contact@example.com" />
              </div>

              <div className="form-group">
                <label><i className="fas fa-phone"></i> Phone Number</label>
                <input type="tel" name="phone" value={formData.phone} onChange={handleChange} placeholder="+1 234 567 8900" />
              </div>

              <div className="form-group">
                <label><i className="fas fa-lock"></i> Password *</label>
                <input type="password" name="password" value={formData.password} onChange={handleChange} required placeholder="Create a strong password" />
              </div>

              <div className="form-group">
                <label><i className="fas fa-map-marker-alt"></i> Address *</label>
                <input type="text" name="address" value={formData.address} onChange={handleChange} required placeholder="Street address, city, postal code" />
              </div>

              {/* Restaurant Specific Fields */}
              {selectedRole === 'restaurant' && (
                <div id="restaurantFields">
                  <div className="form-group">
                    <label><i className="fas fa-utensils"></i> Restaurant Type *</label>
                    <select name="restaurantType" value={formData.restaurantType} onChange={handleChange}>
                      <option value="Pizza">🍕 Pizza Restaurant</option>
                      <option value="Sushi">🍣 Sushi Restaurant</option>
                      <option value="Burger">🍔 Burger Joint</option>
                      <option value="Indian">🍛 Indian Cuisine</option>
                      <option value="Italian">🍝 Italian Ristorante</option>
                      <option value="Chinese">🥢 Chinese Restaurant</option>
                      <option value="Mexican">🌮 Mexican Taqueria</option>
                      <option value="Cafe">☕ Cafe / Bakery</option>
                      <option value="Other">🍽️ Other</option>
                    </select>
                  </div>

                  {/* Opening Hours with Weekday/Weekend Slots */}
                  <div className="form-group">
                    <label><i className="fas fa-clock"></i> Opening Hours</label>
                    
                    {/* Weekday Hours */}
                    <div className="time-slot-group">
                      <div className="time-slot-title">📅 Weekdays (Monday - Friday)</div>
                      <div className="checkbox-group">
                        <input type="checkbox" id="weekdaysClosed" checked={timeSlots.weekdaysClosed} onChange={handleTimeSlotChange} />
                        <label htmlFor="weekdaysClosed">Closed on weekdays</label>
                      </div>
                      <div id="weekdaysHours" style={{ opacity: timeSlots.weekdaysClosed ? '0.5' : '1' }}>
                        <div className="time-row">
                          <div className="time-input">
                            <div className="time-label">Open Time</div>
                            <input type="time" id="weekdaysOpen" value={timeSlots.weekdaysOpen} onChange={handleTimeSlotChange} disabled={timeSlots.weekdaysClosed} />
                          </div>
                          <div className="time-input">
                            <div className="time-label">Close Time</div>
                            <input type="time" id="weekdaysClose" value={timeSlots.weekdaysClose} onChange={handleTimeSlotChange} disabled={timeSlots.weekdaysClosed} />
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    {/* Weekend Hours */}
                    <div className="time-slot-group">
                      <div className="time-slot-title">📅 Weekend (Saturday - Sunday)</div>
                      <div className="checkbox-group">
                        <input type="checkbox" id="weekendClosed" checked={timeSlots.weekendClosed} onChange={handleTimeSlotChange} />
                        <label htmlFor="weekendClosed">Closed on weekends</label>
                      </div>
                      <div id="weekendHours" style={{ opacity: timeSlots.weekendClosed ? '0.5' : '1' }}>
                        <div className="time-row">
                          <div className="time-input">
                            <div className="time-label">Open Time</div>
                            <input type="time" id="weekendOpen" value={timeSlots.weekendOpen} onChange={handleTimeSlotChange} disabled={timeSlots.weekendClosed} />
                          </div>
                          <div className="time-input">
                            <div className="time-label">Close Time</div>
                            <input type="time" id="weekendClose" value={timeSlots.weekendClose} onChange={handleTimeSlotChange} disabled={timeSlots.weekendClosed} />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Charity Specific Fields */}
              {selectedRole === 'charity' && (
                <div id="charityFields">
                  <div className="form-group">
                    <label><i className="fas fa-id-card"></i> Charity Registration # *</label>
                    <input type="text" name="charityRegistration" value={formData.charityRegistration} onChange={handleChange} placeholder="e.g., CH-12345 / NGO-67890" />
                  </div>
                  <div className="form-group">
                    <label><i className="fas fa-heart"></i> Mission Statement</label>
                    <textarea name="missionStatement" value={formData.missionStatement} onChange={handleChange} rows="2" placeholder="Describe your charity's mission and the communities you serve..."></textarea>
                  </div>
                  <div className="form-group">
                    <label><i className="fas fa-users"></i> Approximate People Served Monthly</label>
                    <input type="text" name="peopleServed" value={formData.peopleServed} onChange={handleChange} placeholder="e.g., 500+ families" />
                  </div>
                </div>
              )}

              <button type="submit" className="btn-submit" disabled={loading}>
                {loading ? '⏳ Registering...' : (selectedRole === 'restaurant' ? '🏪 Register as Restaurant →' : '💚 Register as Charity →')}
              </button>
            </form>

            <div className="back-link">
              <Link to="/">← Back to Home</Link>
            </div>
          </div>

          <div className="image-side">
            <div className="image-side-content">
              <h3 id="imageTitle">{selectedRole === 'restaurant' ? '🍽️ Join as a Restaurant' : '💚 Join as a Charity'}</h3>
              <p id="imageText">
                {selectedRole === 'restaurant' 
                  ? 'Help reduce food waste by posting your surplus food. Connect with local charities and make a difference in your community.'
                  : 'Claim surplus food from local restaurants and help feed those in need in your community.'}
              </p>
              <div className="image-stats">
                <div className="image-stat">
                  <div className="image-stat-number">5+</div>
                  <div className="image-stat-label">Restaurants</div>
                </div>
                <div className="image-stat">
                  <div className="image-stat-number">3+</div>
                  <div className="image-stat-label">Charities</div>
                </div>
                <div className="image-stat">
                  <div className="image-stat-number">500+</div>
                  <div className="image-stat-label">Meals Saved</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;