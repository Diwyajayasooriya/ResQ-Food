import React from 'react';
import { Link } from 'react-router-dom';
import './Post.css';

const Post = () => {
  return (
    <div className="post-page">
      <section className="hero-post">
        <h1>Post Surplus Food</h1>
        <p>Share your excess food with local charities and make a difference</p>
      </section>

      <div className="post-container">
        <div className="post-content">
          <h2>Ready to Make an Impact?</h2>
          <p>To post surplus food, you need to create a restaurant account first.</p>

          <div className="action-buttons">
            <Link to="/register" className="btn btn-primary">
              <i className="fas fa-user-plus"></i> Create Restaurant Account
            </Link>
            <Link to="/login" className="btn btn-secondary">
              <i className="fas fa-sign-in-alt"></i> Login to Existing Account
            </Link>
          </div>

          <div className="benefits">
            <h3>Benefits of Joining</h3>
            <ul>
              <li><i className="fas fa-leaf"></i> Reduce food waste and environmental impact</li>
              <li><i className="fas fa-heart"></i> Support local charities and communities</li>
              <li><i className="fas fa-handshake"></i> Build positive relationships with your community</li>
              <li><i className="fas fa-chart-line"></i> Track your sustainability contributions</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Post;