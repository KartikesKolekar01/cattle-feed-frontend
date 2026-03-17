import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-custom">
      <div className="container">
        <NavLink className="navbar-brand" to="/">
          🐄 CattleFeed Manager
        </NavLink>
        
        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarNav"
        >
          <span className="navbar-toggler-icon"></span>
        </button>
        
        <div className="collapse navbar-collapse" id="navbarNav">
          <ul className="navbar-nav me-auto">
            <li className="nav-item">
              <NavLink className="nav-link" to="/dashboard">
                Dashboard
              </NavLink>
            </li>
            
            {/* ✅ NEW: Analytics Link */}
            <li className="nav-item">
              <NavLink className="nav-link" to="/analytics">
                📊 Analytics
              </NavLink>
            </li>
            
            <li className="nav-item">
              <NavLink className="nav-link" to="/cattle">
                🐄 Cattle
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink className="nav-link" to="/feed">
                🌾 Feed
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink className="nav-link" to="/purchases">
                🛒 Purchases
              </NavLink>
            </li>
            {isAdmin() && (
              <li className="nav-item">
                <NavLink className="nav-link" to="/users">
                  👥 Users
                </NavLink>
              </li>
            )}
          </ul>
          
          <ul className="navbar-nav">
            <li className="nav-item">
              <span className="nav-link">
                👤 {user?.name} ({user?.role})
              </span>
            </li>
            <li className="nav-item">
              <button className="btn btn-outline-light" onClick={handleLogout}>
                Logout
              </button>
            </li>
          </ul>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;