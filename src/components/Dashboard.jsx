import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { cattleAPI, feedAPI } from '../services/api';

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalCattle: 0,
    healthyCattle: 0,
    totalFeed: 0,
    lowStockFeed: 0,
  });
  const [lowStockFeeds, setLowStockFeeds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  const navigate = useNavigate();

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      
      const [totalRes, healthyRes, feedTotalRes, lowStockCountRes, lowStockListRes] = await Promise.all([
        cattleAPI.getTotal(),
        cattleAPI.getHealthy(),
        feedAPI.getTotalQuantity(),
        feedAPI.getLowStockCount(),
        feedAPI.getLowStockList()
      ]);

      setStats({
        totalCattle: totalRes.data || 0,
        healthyCattle: healthyRes.data || 0,
        totalFeed: feedTotalRes.data || 0,
        lowStockFeed: lowStockCountRes.data || 0,
      });

      setLowStockFeeds(lowStockListRes.data || []);
      setError('');
      
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      setError('Failed to load dashboard data. Please try again.');
      
      // Fallback to hardcoded values if API fails
      setStats({
        totalCattle: 0,
        healthyCattle: 0,
        totalFeed: 1500,
        lowStockFeed: 3,
      });
    } finally {
      setLoading(false);
    }
  };

  const getStockStatusColor = (quantity, threshold) => {
    if (quantity <= 0) return 'danger';
    if (quantity < threshold) return 'warning';
    return 'success';
  };

  const getStockStatusText = (quantity, threshold) => {
    if (quantity <= 0) return 'Out of Stock';
    if (quantity < threshold) return 'Low Stock';
    return 'In Stock';
  };

  if (loading) {
    return (
      <div className="spinner-container">
        <div className="spinner-border" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
        <p className="mt-3">Loading dashboard data...</p>
      </div>
    );
  }

  return (
    <div className="dashboard fade-in">
      {/* Header Section */}
      <div className="d-flex flex-column flex-sm-row justify-content-between align-items-center mb-4">
        <h2 className="mb-3 mb-sm-0">📊 Farm Dashboard</h2>
        <button 
          className="btn btn-primary w-100 w-sm-auto"
          onClick={fetchDashboardData}
          disabled={loading}
        >
          🔄 Refresh Data
        </button>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="alert alert-danger alert-dismissible fade show" role="alert">
          <strong>Error!</strong> {error}
          <button type="button" className="btn-close" onClick={() => setError('')}></button>
        </div>
      )}

      {/* Stats Cards - Fully Responsive Grid */}
      <div className="row g-3 g-md-4 mb-4">
        <div className="col-12 col-sm-6 col-md-3">
          <div className="dashboard-card card-primary h-100">
            <h5>🐄 Total Cattle</h5>
            <h2>{stats.totalCattle}</h2>
            <i className="fas fa-cow"></i>
          </div>
        </div>

        <div className="col-12 col-sm-6 col-md-3">
          <div className="dashboard-card card-success h-100">
            <h5>💚 Healthy Cattle</h5>
            <h2>{stats.healthyCattle}</h2>
            <i className="fas fa-heartbeat"></i>
          </div>
        </div>

        <div className="col-12 col-sm-6 col-md-3">
          <div className={`dashboard-card ${stats.lowStockFeed > 0 ? 'card-warning' : 'card-info'} h-100`}>
            <h5>🌾 Total Feed</h5>
            <h2>{stats.totalFeed?.toFixed(1) || 0} kg</h2>
            <i className="fas fa-weight"></i>
          </div>
        </div>

        <div className="col-12 col-sm-6 col-md-3">
          <div className={`dashboard-card ${stats.lowStockFeed > 0 ? 'card-danger' : 'card-info'} h-100`}>
            <h5>⚠️ Low Stock Items</h5>
            <h2>{stats.lowStockFeed}</h2>
            <i className="fas fa-exclamation-triangle"></i>
          </div>
        </div>
      </div>

      {/* Low Stock Alerts Section */}
      {lowStockFeeds.length > 0 && (
        <div className="row mt-4">
          <div className="col-12">
            <div className="table-container border-danger">
              <div className="d-flex flex-column flex-sm-row justify-content-between align-items-center mb-3">
                <h5 className="text-danger mb-2 mb-sm-0">
                  🚨 Low Stock Alert - खरेदी करा लवकर!
                </h5>
                <span className="badge badge-danger">{lowStockFeeds.length} Items</span>
              </div>
              
              <div className="table-responsive">
                <table className="table table-hover">
                  <thead className="table-light">
                    <tr>
                      <th>Feed Name</th>
                      <th>Current Stock</th>
                      <th>Min Threshold</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {lowStockFeeds.map(feed => (
                      <tr key={feed.id}>
                        <td>
                          <div className="d-flex align-items-center">
                            <span className="fw-bold">{feed.name}</span>
                          </div>
                        </td>
                        <td>
                          <span className="text-danger fw-bold">{feed.quantity} kg</span>
                        </td>
                        <td>{feed.minThreshold} kg</td>
                        <td>
                          <span className={`badge badge-${getStockStatusColor(feed.quantity, feed.minThreshold)}`}>
                            {getStockStatusText(feed.quantity, feed.minThreshold)}
                          </span>
                        </td>
                        <td>
                          <button 
                            className="btn btn-sm btn-primary w-100 w-sm-auto"
                            onClick={() => navigate('/purchases/new', { state: { feedId: feed.id } })}
                          >
                            🛒 खरेदी करा
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* No Low Stock Message */}
      {lowStockFeeds.length === 0 && stats.totalFeed > 0 && (
        <div className="row mt-4">
          <div className="col-12">
            <div className="alert alert-success text-center">
              <i className="fas fa-check-circle me-2"></i>
              ✅ सर्व चाऱ्याचा स्टॉक पुरेसा आहे. All feed stocks are adequate.
            </div>
          </div>
        </div>
      )}

      {/* Coming Soon Sections */}
      <div className="row g-3 mt-4">
        <div className="col-12 col-md-6">
          <div className="table-container h-100">
            <h5 className="mb-3">
              <i className="fas fa-clock me-2"></i>
              📋 Recent Cattle
            </h5>
            <div className="text-center py-4">
              <p className="text-muted mb-0">Coming soon...</p>
              <small className="text-muted">Recent cattle additions will appear here</small>
            </div>
          </div>
        </div>
        
        <div className="col-12 col-md-6">
          <div className="table-container h-100">
            <h5 className="mb-3">
              <i className="fas fa-shopping-cart me-2"></i>
              🛒 Recent Purchases
            </h5>
            <div className="text-center py-4">
              <p className="text-muted mb-0">Coming soon...</p>
              <small className="text-muted">Recent feed purchases will appear here</small>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;