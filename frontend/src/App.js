import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import RestaurantDashboard from './pages/RestaurantDashboard';
import CharityDashboard from './pages/CharityDashboard';
import RestaurantFoods from './pages/RestaurantFoods';
import Foods from './pages/Foods';
import Post from './pages/Post';
import './App.css';


function App() {
  return (
    <Router>
      <div className="App">
        <Navbar />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route
            path="/restaurant-dashboard"
            element={
              <ProtectedRoute allowedRoles={['restaurant']}>
                <RestaurantDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/charity-dashboard"
            element={
              <ProtectedRoute allowedRoles={['charity']}>
                <CharityDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/charity-dashboard/restaurant/:restaurantId"
            element={
              <ProtectedRoute allowedRoles={['charity']}>
                <RestaurantFoods />
              </ProtectedRoute>
            }
          />
          <Route path="/foods" element={<Foods />} />
          <Route path="/post" element={<Post />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;