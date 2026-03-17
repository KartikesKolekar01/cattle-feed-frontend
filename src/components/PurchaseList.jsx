import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { purchaseAPI, cattleAPI, feedAPI } from '../services/api';

const PurchaseList = () => {
  const [purchases, setPurchases] = useState([]);
  const [cattle, setCattle] = useState({});
  const [feed, setFeed] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleteId, setDeleteId] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    fetchAllData();
  }, []);

  const fetchAllData = async () => {
    try {
      setLoading(true);
      
      // Fetch all purchases
      const purchasesRes = await purchaseAPI.getAll();
      setPurchases(purchasesRes.data);

      // Fetch cattle and feed for reference
      const [cattleRes, feedRes] = await Promise.all([
        cattleAPI.getAll(),
        feedAPI.getAll()
      ]);

      // Create lookup objects
      const cattleMap = {};
      cattleRes.data.forEach(c => {
        cattleMap[c.id] = c;
      });
      setCattle(cattleMap);

      const feedMap = {};
      feedRes.data.forEach(f => {
        feedMap[f.id] = f;
      });
      setFeed(feedMap);

      setError('');
    } catch (err) {
      setError('Failed to fetch purchase data');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    try {
      await purchaseAPI.delete(deleteId);
      setShowDeleteModal(false);
      fetchAllData();
    } catch (err) {
      setError('Failed to delete purchase');
      console.error(err);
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
    <div className="purchase-list">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>Purchase Records</h2>
        <button
          className="btn btn-primary"
          onClick={() => navigate('/purchases/new')}
        >
          + New Purchase
        </button>
      </div>

      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}

      <div className="table-container">
        {purchases.length === 0 ? (
          <div className="text-center py-5">
            <h5 className="text-muted">No purchase records found</h5>
            <button
              className="btn btn-primary mt-3"
              onClick={() => navigate('/purchases/new')}
            >
              Record Your First Purchase
            </button>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table table-hover">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Cattle</th>
                  <th>Feed</th>
                  <th>Quantity (kg)</th>
                  <th>Total Price (₹)</th>
                  <th>Purchased At</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {purchases.map((p) => (
                  <tr key={p.id}>
                    <td>{p.id}</td>
                    <td>
                      {cattle[p.cattleId]?.name || `Cattle #${p.cattleId}`}
                    </td>
                    <td>
                      {feed[p.feedId]?.name || `Feed #${p.feedId}`}
                    </td>
                    <td>{p.quantity}</td>
                    <td>₹{p.totalPrice?.toFixed(2)}</td>
                    <td>{new Date(p.purchasedAt).toLocaleString()}</td>
                    <td>
                      <button
                        className="btn btn-sm btn-info action-btn"
                        onClick={() => navigate(`/purchases/edit/${p.id}`)}
                        title="Edit"
                      >
                        ✏️
                      </button>
                      <button
                        className="btn btn-sm btn-danger action-btn"
                        onClick={() => {
                          setDeleteId(p.id);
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
                <p>Are you sure you want to delete this purchase record?</p>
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

export default PurchaseList;