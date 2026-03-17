import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { feedAPI } from '../services/api';

const FeedList = () => {
  const [feed, setFeed] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleteId, setDeleteId] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    fetchFeed();
  }, []);

  const fetchFeed = async () => {
    try {
      setLoading(true);
      const response = await feedAPI.getAll();
      setFeed(response.data);
      setError('');
    } catch (err) {
      setError('Failed to fetch feed data');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    try {
      await feedAPI.delete(deleteId);
      setShowDeleteModal(false);
      fetchFeed();
    } catch (err) {
      setError('Failed to delete feed');
      console.error(err);
    }
  };

  const getStockStatus = (quantity, threshold) => {
    if (quantity <= 0) {
      return <span className="badge-danger">Out of Stock</span>;
    } else if (quantity <= threshold) {
      return <span className="badge-warning">Low Stock</span>;
    } else {
      return <span className="badge-success">In Stock</span>;
    }
  };

  if (loading) {
    return (
      <div className="spinner-container">
        <div className="spinner-border" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="feed-list">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>Feed Management</h2>
        <button
          className="btn btn-primary"
          onClick={() => navigate('/feed/new')}
        >
          + Add New Feed
        </button>
      </div>

      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}

      <div className="table-container">
        {feed.length === 0 ? (
          <div className="text-center py-5">
            <h5 className="text-muted">No feed found</h5>
            <button
              className="btn btn-primary mt-3"
              onClick={() => navigate('/feed/new')}
            >
              Add Your First Feed
            </button>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table table-hover">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Quantity (kg)</th>
                  <th>Price/Unit (₹)</th>
                  <th>Min Threshold</th>
                  <th>Status</th>
                  <th>Created At</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {feed.map((f) => (
                  <tr key={f.id}>
                    <td>{f.id}</td>
                    <td>{f.name}</td>
                    <td>{f.quantity}</td>
                    <td>₹{f.pricePerUnit}</td>
                    <td>{f.minThreshold} kg</td>
                    <td>{getStockStatus(f.quantity, f.minThreshold)}</td>
                    <td>{new Date(f.createdAt).toLocaleDateString()}</td>
                    <td>
                      <button
                        className="btn btn-sm btn-info action-btn"
                        onClick={() => navigate(`/feed/edit/${f.id}`)}
                        title="Edit"
                      >
                        ✏️
                      </button>
                      <button
                        className="btn btn-sm btn-danger action-btn"
                        onClick={() => {
                          setDeleteId(f.id);
                          setShowDeleteModal(true);
                        }}
                        title="Delete"
                      >
                        🗑️
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="modal fade show" style={{ display: 'block' }} tabIndex="-1">
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Confirm Delete</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setShowDeleteModal(false)}
                ></button>
              </div>
              <div className="modal-body">
                <p>Are you sure you want to delete this feed?</p>
                <p className="text-danger">This action cannot be undone!</p>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowDeleteModal(false)}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn btn-danger"
                  onClick={handleDelete}
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FeedList;