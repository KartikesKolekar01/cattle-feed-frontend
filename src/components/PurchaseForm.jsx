import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { purchaseAPI, cattleAPI, feedAPI } from '../services/api';

const PurchaseForm = () => {
  const [formData, setFormData] = useState({
    cattleId: '',
    feedId: '',
    quantity: '',
    totalPrice: '',
  });
  const [cattleList, setCattleList] = useState([]);
  const [feedList, setFeedList] = useState([]);
  const [selectedFeed, setSelectedFeed] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isEdit, setIsEdit] = useState(false);

  const { id } = useParams();
  const navigate = useNavigate();

  useEffect(() => {
    fetchDropdownData();
    if (id) {
      setIsEdit(true);
      fetchPurchaseById(id);
    }
  }, [id]);

  const fetchDropdownData = async () => {
    try {
      setLoading(true);
      const [cattleRes, feedRes] = await Promise.all([
        cattleAPI.getAll(),
        feedAPI.getAll()
      ]);
      setCattleList(cattleRes.data);
      setFeedList(feedRes.data);
      setError('');
    } catch (err) {
      setError('Failed to load dropdown data');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchPurchaseById = async (purchaseId) => {
    try {
      setLoading(true);
      const response = await purchaseAPI.getById(purchaseId);
      const purchaseData = response.data;
      
      setFormData({
        cattleId: purchaseData.cattleId || '',
        feedId: purchaseData.feedId || '',
        quantity: purchaseData.quantity || '',
        totalPrice: purchaseData.totalPrice || '',
      });
      
      // Load selected feed details
      if (purchaseData.feedId) {
        try {
          const feedRes = await feedAPI.getById(purchaseData.feedId);
          setSelectedFeed(feedRes.data);
        } catch (feedErr) {
          console.error('Error fetching feed details:', feedErr);
        }
      }
      
      setError('');
    } catch (err) {
      setError('Failed to fetch purchase details');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    if (name === 'feedId') {
      const feed = feedList.find(f => f.id === parseInt(value));
      setSelectedFeed(feed);
      
      // Recalculate total price if quantity exists
      if (formData.quantity && feed) {
        const qty = parseFloat(formData.quantity) || 0;
        const total = qty * feed.pricePerUnit;
        setFormData({
          ...formData,
          feedId: value,
          totalPrice: total.toFixed(2),
        });
      } else {
        setFormData({
          ...formData,
          feedId: value,
          totalPrice: '',
        });
      }
    } else if (name === 'quantity') {
      const qty = parseFloat(value) || 0;
      if (selectedFeed) {
        const total = qty * selectedFeed.pricePerUnit;
        setFormData({
          ...formData,
          quantity: value,
          totalPrice: total.toFixed(2),
        });
      } else {
        setFormData({
          ...formData,
          quantity: value,
        });
      }
    } else {
      setFormData({
        ...formData,
        [name]: value,
      });
    }
  };

  const validateForm = () => {
    if (!formData.cattleId) {
      setError('Please select a cattle');
      return false;
    }
    if (!formData.feedId) {
      setError('Please select a feed');
      return false;
    }
    if (!formData.quantity || parseFloat(formData.quantity) <= 0) {
      setError('Please enter a valid quantity (greater than 0)');
      return false;
    }
    if (selectedFeed && parseFloat(formData.quantity) > selectedFeed.quantity) {
      setError(`Insufficient stock! Available: ${selectedFeed.quantity}kg`);
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    
    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      const dataToSubmit = {
        cattleId: parseInt(formData.cattleId),
        feedId: parseInt(formData.feedId),
        quantity: parseFloat(formData.quantity),
        totalPrice: parseFloat(formData.totalPrice),
      };

      if (isEdit) {
        await purchaseAPI.update(id, dataToSubmit);
        setSuccess('Purchase updated successfully!');
        setTimeout(() => navigate('/purchases'), 1500);
      } else {
        await purchaseAPI.create(dataToSubmit);
        setSuccess('Purchase recorded successfully!');
        setTimeout(() => navigate('/purchases'), 1500);
      }
    } catch (err) {
      setError(err.response?.data || err.message || 'Failed to save purchase');
      console.error('Submit error:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading && isEdit) {
    return (
      <div className="spinner-container">
        <div className="spinner-border" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="form-container">
      <h2 className="form-title">
        {isEdit ? '✏️ Edit Purchase' : '🛒 Record New Purchase'}
      </h2>

      {error && (
        <div className="alert alert-danger alert-dismissible fade show" role="alert">
          <strong>Error!</strong> {error}
          <button 
            type="button" 
            className="btn-close" 
            onClick={() => setError('')}
            aria-label="Close"
          ></button>
        </div>
      )}

      {success && (
        <div className="alert alert-success alert-dismissible fade show" role="alert">
          <strong>Success!</strong> {success}
          <button 
            type="button" 
            className="btn-close" 
            onClick={() => setSuccess('')}
            aria-label="Close"
          ></button>
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="mb-3">
          <label htmlFor="cattleId" className="form-label">
            🐄 Select Cattle <span className="text-danger">*</span>
          </label>
          <select
            className="form-select"
            id="cattleId"
            name="cattleId"
            value={formData.cattleId}
            onChange={handleChange}
            required
            disabled={loading}
          >
            <option value="">-- Choose cattle --</option>
            {cattleList.map((cattle) => (
              <option key={cattle.id} value={cattle.id}>
                {cattle.name} ({cattle.breed}) - Age: {cattle.age} years
              </option>
            ))}
          </select>
          {cattleList.length === 0 && !loading && (
            <small className="text-warning">
              No cattle found. Please add cattle first.
            </small>
          )}
        </div>

        <div className="mb-3">
          <label htmlFor="feedId" className="form-label">
            🌾 Select Feed <span className="text-danger">*</span>
          </label>
          <select
            className="form-select"
            id="feedId"
            name="feedId"
            value={formData.feedId}
            onChange={handleChange}
            required
            disabled={loading}
          >
            <option value="">-- Choose feed --</option>
            {feedList.map((feed) => (
              <option key={feed.id} value={feed.id}>
                {feed.name} - ₹{feed.pricePerUnit}/kg (Stock: {feed.quantity}kg)
              </option>
            ))}
          </select>
          {feedList.length === 0 && !loading && (
            <small className="text-warning">
              No feed found. Please add feed first.
            </small>
          )}
        </div>

        {selectedFeed && (
          <div className="alert alert-info mb-3">
            <div className="d-flex justify-content-between align-items-center">
              <div>
                <strong>📦 Selected Feed Details:</strong><br />
                Name: {selectedFeed.name}<br />
                Price: ₹{selectedFeed.pricePerUnit}/kg<br />
                Available Stock: <span className={selectedFeed.quantity < (formData.quantity || 0) ? 'text-danger fw-bold' : ''}>
                  {selectedFeed.quantity}kg
                </span>
              </div>
              {selectedFeed.quantity < (formData.quantity || 0) && (
                <span className="badge bg-danger">Insufficient Stock!</span>
              )}
            </div>
          </div>
        )}

        <div className="mb-3">
          <label htmlFor="quantity" className="form-label">
            ⚖️ Quantity (kg) <span className="text-danger">*</span>
          </label>
          <input
            type="number"
            className="form-control"
            id="quantity"
            name="quantity"
            value={formData.quantity}
            onChange={handleChange}
            required
            min="0.01"
            step="0.01"
            placeholder="Enter quantity in kg"
            disabled={loading || !selectedFeed}
          />
          {selectedFeed && (
            <small className="text-muted">
              Max available: {selectedFeed.quantity}kg
            </small>
          )}
        </div>

        <div className="mb-4">
          <label htmlFor="totalPrice" className="form-label">
            💰 Total Price (₹)
          </label>
          <div className="input-group">
            <span className="input-group-text">₹</span>
            <input
              type="number"
              className="form-control"
              id="totalPrice"
              name="totalPrice"
              value={formData.totalPrice}
              readOnly
              style={{ backgroundColor: '#f8f9fa', fontWeight: 'bold' }}
            />
          </div>
          <small className="text-muted">
            Auto-calculated based on quantity and feed price
          </small>
        </div>

        <div className="d-flex gap-2">
          <button
            type="submit"
            className="btn btn-primary flex-grow-1"
            disabled={loading || !formData.cattleId || !formData.feedId || !formData.quantity}
          >
            {loading ? (
              <>
                <span className="spinner-border spinner-border-sm me-2"></span>
                {isEdit ? 'Updating...' : 'Saving...'}
              </>
            ) : (
              <>
                {isEdit ? '✏️ Update Purchase' : '💾 Save Purchase'}
              </>
            )}
          </button>
          
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => navigate('/purchases')}
            disabled={loading}
          >
            ❌ Cancel
          </button>
        </div>
      </form>

      {/* Quick Tips */}
      <div className="mt-4 p-3 bg-light rounded">
        <h6>📝 Quick Tips:</h6>
        <ul className="small mb-0">
          <li>Select cattle and feed first</li>
          <li>Quantity cannot exceed available stock</li>
          <li>Total price calculates automatically</li>
          <li>Purchase will update feed inventory</li>
        </ul>
      </div>
    </div>
  );
};

export default PurchaseForm;