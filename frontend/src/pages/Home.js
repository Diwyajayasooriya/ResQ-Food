import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

const Home = () => {
  const [stats, setStats] = useState({
    totalRestaurants: 0,
    totalCharities: 0,
    availableFood: 0,
    foodSaved: 0,
    mealsProvided: 0
  });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await axios.get('http://localhost:5000/api/stats');
        setStats({
          totalRestaurants: response.data.total_restaurants || 0,
          totalCharities: response.data.total_charities || 0,
          availableFood: response.data.available_food_items || 0,
          foodSaved: response.data.food_saved_kg || 0,
          mealsProvided: (response.data.food_saved_kg || 0) * 4
        });
      } catch (error) {
        console.error('Error fetching stats:', error);
      }
    };
    fetchStats();
  }, []);

  return (
    <div className="home">
      {/* Hero Section */}
      <section className="hero">
        <div className="hero-content">
          <h1>Good Food Shouldn't<br />Go to Waste</h1>
          <p>Connecting restaurants with charities to reduce food waste and feed those in need.</p>
          <div>
            <Link to="/register" className="btn btn-primary">Register Now →</Link>
          </div>
        </div>
      </section>

      {/* 📊 Our Impact So Far */}
      <section className="stats-section">
        <div className="section-header">
          <h2>📊 Our Impact So Far</h2>
          <p>Real numbers showing the difference we're making together</p>
        </div>
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon">🏪</div>
            <div className="stat-number">{stats.totalRestaurants}</div>
            <div className="stat-label">Restaurants Partnered</div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">💚</div>
            <div className="stat-number">{stats.totalCharities}</div>
            <div className="stat-label">Charities Registered</div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">📦</div>
            <div className="stat-number">{stats.availableFood}</div>
            <div className="stat-label">Available Right Now</div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">🌾</div>
            <div className="stat-number">{stats.foodSaved}</div>
            <div className="stat-label">Food Saved (kg)</div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">🤖</div>
            <div className="stat-number">64%</div>
            <div className="stat-label">AI Prediction Accuracy</div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">🍽️</div>
            <div className="stat-number">{stats.mealsProvided}</div>
            <div className="stat-label">Meals Provided</div>
          </div>
        </div>
      </section>

      {/* 🌍 The Impact We're Making */}
      <section className="impact-section">
        <div className="section-header">
          <h2>🌍 The Impact We're Making</h2>
          <p>Before vs After - See the real difference</p>
        </div>
        <div className="impact-container">
          <div className="impact-card">
            <img 
              className="impact-image" 
              src="https://images.pexels.com/photos/5632394/pexels-photo-5632394.jpeg?w=400" 
              alt="Food Waste Before" 
            />
            <div className="impact-content">
              <div className="impact-number">60%</div>
              <div className="impact-label">Food Waste Before</div>
              <div className="impact-desc">Restaurants struggling with excess food daily</div>
            </div>
          </div>
          <div className="impact-card">
            <img 
              className="impact-image" 
              src="https://images.pexels.com/photos/6646867/pexels-photo-6646867.jpeg?w=400" 
              alt="Food Donation After" 
            />
            <div className="impact-content">
              <div className="impact-number">85%</div>
              <div className="impact-label">Waste Reduction</div>
              <div className="impact-desc">After joining ResQ-Food platform</div>
            </div>
          </div>
        </div>
      </section>

      {/* ✨ How It Works */}
      <section className="features-section">
        <div className="section-header">
          <h2>✨ How It Works</h2>
          <p>Simple, smart, and effective solution to reduce food waste</p>
        </div>
        <div className="features-grid">
          <div className="feature-card">
            <div className="feature-icon">🤖</div>
            <h3>Smart Predictions</h3>
            <p>AI analyzes patterns to predict daily food surplus with 64% accuracy</p>
            <span className="feature-badge">Core Technology</span>
          </div>
          <div className="feature-card">
            <div className="feature-icon">📱</div>
            <h3>Real-time Listings</h3>
            <p>Restaurants post surplus food. Charities see it instantly</p>
            <span className="feature-badge">Instant Updates</span>
          </div>
          <div className="feature-card">
            <div className="feature-icon">🚚</div>
            <h3>Smart Matching</h3>
            <p>Connect with nearby charities for quick pickup</p>
            <span className="feature-badge">Fast Response</span>
          </div>
          <div className="feature-card">
            <div className="feature-icon">📊</div>
            <h3>Track Impact</h3>
            <p>Monitor food saved, meals provided, and CO₂ reduced</p>
            <span className="feature-badge">Measurable Results</span>
          </div>
        </div>
      </section>

      {/* 💬 What People Say */}
      <section className="testimonials-section">
        <div className="section-header">
          <h2>💬 What People Say</h2>
          <p>Trusted by restaurants and charities across the city</p>
        </div>
        <div className="testimonials-grid">
          <div className="testimonial-card">
            <div className="testimonial-quote-icon">“</div>
            <div className="testimonial-text">ResQ-Food helped us reduce waste by 70% in one month. The AI predictions are spot on!</div>
            <div className="testimonial-author">
              <div className="testimonial-avatar">
                <img src="https://randomuser.me/api/portraits/men/32.jpg" alt="Chef Marco" />
              </div>
              <div className="testimonial-info">
                <div className="testimonial-name">Chef Marco</div>
                <div className="testimonial-role">🍕 Pizza Paradise</div>
              </div>
            </div>
            <div className="testimonial-rating">
              <i className="fas fa-star"></i>
              <i className="fas fa-star"></i>
              <i className="fas fa-star"></i>
              <i className="fas fa-star"></i>
              <i className="fas fa-star"></i>
            </div>
          </div>

          <div className="testimonial-card featured">
            <div className="testimonial-quote-icon">“</div>
            <div className="testimonial-text">We've fed 500+ additional families thanks to this platform. A game-changer for our community!</div>
            <div className="testimonial-author">
              <div className="testimonial-avatar">
                <img src="https://randomuser.me/api/portraits/women/68.jpg" alt="Sarah Johnson" />
              </div>
              <div className="testimonial-info">
                <div className="testimonial-name">Sarah Johnson</div>
                <div className="testimonial-role">💚 City Food Bank</div>
              </div>
            </div>
            <div className="testimonial-rating">
              <i className="fas fa-star"></i>
              <i className="fas fa-star"></i>
              <i className="fas fa-star"></i>
              <i className="fas fa-star"></i>
              <i className="fas fa-star"></i>
            </div>
            <div className="featured-badge">Most Helpful</div>
          </div>

          <div className="testimonial-card">
            <div className="testimonial-quote-icon">“</div>
            <div className="testimonial-text">So easy to use. Our surplus gets picked up within 2 hours of posting.</div>
            <div className="testimonial-author">
              <div className="testimonial-avatar">
                <img src="https://randomuser.me/api/portraits/women/45.jpg" alt="Maria Chen" />
              </div>
              <div className="testimonial-info">
                <div className="testimonial-name">Maria Chen</div>
                <div className="testimonial-role">🍛 Indian Spice</div>
              </div>
            </div>
            <div className="testimonial-rating">
              <i className="fas fa-star"></i>
              <i className="fas fa-star"></i>
              <i className="fas fa-star"></i>
              <i className="fas fa-star"></i>
              <i className="fas fa-star-half-alt"></i>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta-section">
        <h2>Ready to Make a Difference?</h2>
        <p>Join restaurants and charities fighting food waste every day.</p>
        <Link to="/register" className="btn btn-primary btn-cta">Register Now →</Link>
      </section>

      <style jsx>{`
        /* Hero Section */
        .hero {
          min-height: 100vh;
          background: linear-gradient(rgba(0, 0, 0, 0.5), rgba(0, 0, 0, 0.5)), 
                      url('https://images.pexels.com/photos/1640772/pexels-photo-1640772.jpeg?w=1600');
          background-size: cover;
          background-position: center;
          background-attachment: fixed;
          display: flex;
          align-items: center;
          justify-content: center;
          text-align: center;
        }

        .hero-content {
          max-width: 800px;
          padding: 0 2rem;
        }

        .hero-content h1 {
          font-size: 4rem;
          font-weight: 800;
          color: white;
          margin-bottom: 1rem;
          line-height: 1.2;
          text-shadow: 2px 2px 4px rgba(0,0,0,0.3);
        }

        .hero-content p {
          font-size: 1.2rem;
          color: rgba(255,255,255,0.95);
          margin-bottom: 2rem;
          line-height: 1.6;
        }

        .btn {
          padding: 14px 40px;
          border: none;
          border-radius: 50px;
          font-size: 1.1rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s;
          text-decoration: none;
          display: inline-block;
        }

        .btn-primary {
          background: #F59E0B;
          color: white;
          box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
        }

        .btn-primary:hover {
          background: #D97706;
          transform: translateY(-3px);
        }

        /* Stats Section */
        .stats-section {
          padding: 5rem 5%;
          background: white;
        }

        .section-header {
          text-align: center;
          margin-bottom: 3rem;
        }

        .section-header h2 {
          font-size: 2.8rem;
          font-weight: 800;
          color: #1E293B;
        }

        .section-header p {
          color: #64748B;
          margin-top: 0.5rem;
          font-size: 1.1rem;
        }

        .stats-grid {
          display: grid;
          grid-template-columns: repeat(6, 1fr);
          gap: 1.5rem;
          max-width: 1300px;
          margin: 0 auto;
        }

        .stat-card {
          background: white;
          text-align: center;
          padding: 2rem 1rem;
          border-radius: 20px;
          transition: all 0.3s;
          border: 1px solid #E2E8F0;
          box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
        }

        .stat-card:hover {
          transform: translateY(-8px);
          box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1);
          border-color: #F59E0B;
        }

        .stat-icon {
          font-size: 2.5rem;
          margin-bottom: 0.75rem;
        }

        .stat-number {
          font-size: 2.5rem;
          font-weight: 800;
          color: #D97706;
        }

        .stat-label {
          font-size: 0.9rem;
          color: #64748B;
          font-weight: 500;
        }

        /* Impact Section */
        .impact-section {
          padding: 5rem 5%;
          background: #F8FAFC;
        }

        .impact-container {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 2rem;
          max-width: 1000px;
          margin: 0 auto;
        }

        .impact-card {
          background: white;
          border-radius: 24px;
          overflow: hidden;
          box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
          transition: all 0.3s;
        }

        .impact-card:hover {
          transform: translateY(-5px);
          box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1);
        }

        .impact-image {
          width: 100%;
          height: 220px;
          object-fit: cover;
        }

        .impact-content {
          padding: 1.8rem;
          text-align: center;
        }

        .impact-number {
          font-size: 3rem;
          font-weight: 800;
          color: #D97706;
        }

        .impact-label {
          font-size: 1.1rem;
          font-weight: 700;
          margin-top: 0.5rem;
        }

        .impact-desc {
          font-size: 0.85rem;
          color: #64748B;
          margin-top: 0.5rem;
        }

        /* Features Section */
        .features-section {
          padding: 5rem 5%;
          background: white;
        }

        .features-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 1.8rem;
          max-width: 1200px;
          margin: 0 auto;
        }

        .feature-card {
          background: #F8FAFC;
          padding: 1.8rem;
          border-radius: 20px;
          text-align: center;
          transition: all 0.3s;
        }

        .feature-card:hover {
          transform: translateY(-6px);
          background: white;
          box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
        }

        .feature-icon {
          font-size: 2.8rem;
          margin-bottom: 1rem;
        }

        .feature-card h3 {
          font-size: 1.2rem;
          font-weight: 700;
          margin-bottom: 0.5rem;
        }

        .feature-card p {
          font-size: 0.85rem;
          color: #64748B;
          line-height: 1.5;
        }

        .feature-badge {
          display: inline-block;
          background: rgba(245, 158, 11, 0.1);
          color: #D97706;
          padding: 0.2rem 0.7rem;
          border-radius: 20px;
          font-size: 0.7rem;
          font-weight: 600;
          margin-top: 0.75rem;
        }

        /* Testimonials Section */
        .testimonials-section {
          padding: 5rem 5%;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          position: relative;
        }

        .testimonials-section .section-header h2 {
          color: white;
        }

        .testimonials-section .section-header p {
          color: rgba(255, 255, 255, 0.85);
        }

        .testimonials-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 2rem;
          max-width: 1300px;
          margin: 3rem auto 0;
          position: relative;
          z-index: 1;
        }

        .testimonial-card {
          background: rgba(255, 255, 255, 0.98);
          backdrop-filter: blur(10px);
          padding: 2rem;
          border-radius: 28px;
          transition: all 0.3s;
          position: relative;
          box-shadow: 0 20px 35px -10px rgba(0, 0, 0, 0.2);
        }

        .testimonial-card:hover {
          transform: translateY(-8px);
          background: white;
        }

        .testimonial-card.featured {
          background: white;
          transform: scale(1.02);
          border: 2px solid #F59E0B;
        }

        .testimonial-quote-icon {
          font-size: 4rem;
          font-family: 'Georgia', serif;
          color: #F59E0B;
          opacity: 0.3;
          line-height: 1;
          margin-bottom: 0.5rem;
        }

        .testimonial-text {
          font-size: 1rem;
          line-height: 1.6;
          color: #1E293B;
          margin-bottom: 1.5rem;
          font-weight: 500;
        }

        .testimonial-author {
          display: flex;
          align-items: center;
          gap: 1rem;
          margin-bottom: 1rem;
        }

        .testimonial-avatar {
          width: 52px;
          height: 52px;
          border-radius: 50%;
          overflow: hidden;
          background: linear-gradient(135deg, #F59E0B, #D97706);
        }

        .testimonial-avatar img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .testimonial-info {
          flex: 1;
        }

        .testimonial-name {
          font-weight: 800;
          font-size: 1rem;
          color: #1E293B;
        }

        .testimonial-role {
          font-size: 0.8rem;
          color: #D97706;
          font-weight: 600;
          margin-top: 0.2rem;
        }

        .testimonial-rating {
          display: flex;
          gap: 0.25rem;
          margin-top: 0.5rem;
        }

        .testimonial-rating i {
          color: #FBBF24;
          font-size: 0.85rem;
        }

        .featured-badge {
          position: absolute;
          top: -12px;
          right: 20px;
          background: #F59E0B;
          color: white;
          padding: 0.25rem 1rem;
          border-radius: 50px;
          font-size: 0.7rem;
          font-weight: 700;
        }

        /* CTA Section */
        .cta-section {
          background: linear-gradient(135deg, #1E293B 0%, #334155 100%);
          padding: 4rem 5%;
          text-align: center;
          color: white;
        }

        .cta-section h2 {
          font-size: 2.2rem;
          font-weight: 700;
          margin-bottom: 0.5rem;
        }

        .cta-section p {
          margin-bottom: 1.5rem;
          opacity: 0.9;
        }

        .btn-cta {
          background: #F59E0B;
          color: white;
          padding: 12px 32px;
          font-weight: 700;
        }

        .btn-cta:hover {
          background: #D97706;
        }

        /* Responsive */
        @media (max-width: 1024px) {
          .stats-grid {
            grid-template-columns: repeat(3, 1fr);
          }
          .features-grid {
            grid-template-columns: repeat(2, 1fr);
          }
          .testimonials-grid {
            grid-template-columns: 1fr;
          }
        }

        @media (max-width: 768px) {
          .hero-content h1 {
            font-size: 2.2rem;
          }
          .stats-grid {
            grid-template-columns: repeat(2, 1fr);
          }
          .features-grid {
            grid-template-columns: 1fr;
          }
          .impact-container {
            grid-template-columns: 1fr;
          }
          .section-header h2 {
            font-size: 1.8rem;
          }
        }
      `}</style>
    </div>
  );
};

export default Home;