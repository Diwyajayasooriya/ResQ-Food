import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const Dashboard = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('user'));
    if (user) {
      if (user.role === 'restaurant') {
        navigate('/restaurant-dashboard');
      } else if (user.role === 'charity') {
        navigate('/charity-dashboard');
      }
    } else {
      navigate('/login');
    }
  }, [navigate]);

  return <div>Redirecting...</div>;
};

export default Dashboard;