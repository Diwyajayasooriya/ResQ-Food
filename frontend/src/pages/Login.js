import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import './Login.css';

const Login = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await axios.post('http://localhost:5000/api/auth/login', formData);
      
      // Store token
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.user));
      
      // Redirect based on role
      if (response.data.user.role === 'restaurant') {
        navigate('/restaurant-dashboard');
      } else if (response.data.user.role === 'charity') {
        navigate('/charity-dashboard');
      } else {
        navigate('/dashboard');
      }
    } catch (error) {
      setError(error.response?.data?.error || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      {/* Hero Section */}
      <section className="hero-login">
        <h1>Welcome Back</h1>
        <p>Sign in to continue your journey with ResQ-Food</p>
      </section>

      <div className="login-container">
        <div className="login-wrapper">
          <div className="login-form-side">
            <div className="login-form-content">
              <h2 className="login-title">Sign In</h2>
              <p className="login-subtitle">Enter your credentials to access your account</p>

              {error && <div className="error-message">{error}</div>}

              <form onSubmit={handleSubmit}>
                <div className="form-group">
                  <label><i className="fas fa-envelope"></i> Email</label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    placeholder="Enter your email"
                  />
                </div>

                <div className="form-group">
                  <label><i className="fas fa-lock"></i> Password</label>
                  <input
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    required
                    placeholder="Enter your password"
                  />
                </div>

                <button type="submit" className="btn-login" disabled={loading}>
                  {loading ? 'Signing In...' : 'Sign In'}
                </button>
              </form>

              <p className="register-link">
                Don't have an account? <Link to="/register">Register here</Link>
              </p>
            </div>
          </div>

          <div className="login-image-side">
            <div className="login-image-content">
              <h3>Join the Movement</h3>
              <p>Every meal saved is a step towards a sustainable future. Together, we're making a difference.</p>
              <div className="login-features">
                <div className="feature">
                  <i className="fas fa-utensils"></i>
                  <span>Reduce Food Waste</span>
                </div>
                <div className="feature">
                  <i className="fas fa-heart"></i>
                  <span>Feed Communities</span>
                </div>
                <div className="feature">
                  <i className="fas fa-leaf"></i>
                  <span>Environmental Impact</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;