import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import './Navbar.css';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <Link to="/" className="logo">
        <span>🍽️</span> ResQ-Food
      </Link>

      <ul className="nav-links">
        <li><Link to="/"><i className="fas fa-home"></i> Home</Link></li>
        <li><Link to="/foods"><i className="fas fa-utensils"></i> Available Food</Link></li>
        
        {user?.role === 'restaurant' && (
          <li><Link to="/restaurant-dashboard"><i className="fas fa-tachometer-alt"></i> Dashboard</Link></li>
        )}
        {user?.role === 'charity' && (
          <li><Link to="/charity-dashboard"><i className="fas fa-tachometer-alt"></i> Dashboard</Link></li>
        )}
        
        {!user ? (
          <>
            <li><Link to="/login"><i className="fas fa-sign-in-alt"></i> Login</Link></li>
            <li><Link to="/register" className="btn-register-nav">Register</Link></li>
          </>
        ) : (
          <>
            <li><span className="user-greeting">Hello, {user.name}</span></li>
            <li><button onClick={handleLogout} className="btn-logout">Logout</button></li>
          </>
        )}
      </ul>
    </nav>
  );
};

export default Navbar;