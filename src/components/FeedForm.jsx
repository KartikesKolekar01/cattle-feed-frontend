import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { feedAPI } from '../services/api';

const FeedForm = () => {
  const [formData, setFormData] = useState({
    name: '',
    quantity: '',
    pricePerUnit: '',
    minThreshold: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [isEdit, setIsEdit] = useState(false);

  const { id } = useParams();
  const navigate = useNavigate();

  useEffect(() => {
    if (id) {
      setIsEdit(true);
      fetchFeedById(id);
    }
  }, [id]);

  const fetchFeedById = async (feedId) => {
    try {
      setLoading(true);
      const response = await feedAPI.getById(feedId);
      setFormData({
        name: response.data.name || '',
        quantity: response.data.quantity || '',
        pricePerUnit: response.data.pricePerUnit || '',
        minThreshold: response.data.minThreshold || '',
      });
    } catch (err) {
      setError('Failed to fetch feed details');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // Validation
      if (!formData.name) {
        throw new Error('Please enter feed name');
      }

      if (formData.quantity < 0) {
        throw new Error('Quantity cannot be negative');
      }

      if (formData.pricePerUnit < 0) {
        throw new Error('Price cannot be negative');
      }

      if (formData.minThreshold < 0) {
        throw new Error('Minimum threshold cannot be negative');
      }

      const dataToSubmit = {
        ...formData,
        quantity: parseFloat(formData.quantity) || 0,
        pricePerUnit: parseFloat(formData.pricePerUnit) || 0,
        minThreshold: parseFloat(formData.minThreshold) || 0,
      };

      if (isEdit) {
        await feedAPI.update(id, dataToSubmit);
      } else {
        await feedAPI.create(dataToSubmit);
      }

      navigate('/feed');
    } catch (err) {
      setError(err.message || 'Failed to save feed');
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
        {isEdit ? 'Edit Feed' : 'Add New Feed'}
      </h2>

      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="mb-3">
          <label htmlFor="name" className="form-label">
            Feed Name <span className="text-danger">*</span>
          </label>
          <input
            type="text"
            className="form-control"
            id="name"
            name="name"
            value={formData.name}
            onChange={handleChange}
            required
            placeholder="Enter feed name"
          />
        </div>

        <div className="mb-3">
          <label htmlFor="quantity" className="form-label">
            Quantity (kg)
          </label>
          <input
            type="number"
            className="form-control"
            id="quantity"
            name="quantity"
            value={formData.quantity}
            onChange={handleChange}
            min="0"
            step="0.01"
            placeholder="Enter quantity"
          />
        </div>

        <div className="mb-3">
          <label htmlFor="pricePerUnit" className="form-label">
            Price Per Unit (₹)
          </label>
          <input
            type="number"
            className="form-control"
            id="pricePerUnit"
            name="pricePerUnit"
            value={formData.pricePerUnit}
            onChange={handleChange}
            min="0"
            step="0.01"
            placeholder="Enter price per unit"
          />
        </div>

        <div className="mb-4">
          <label htmlFor="minThreshold" className="form-label">
            Minimum Threshold (kg)
          </label>
          <input
            type="number"
            className="form-control"
            id="minThreshold"
            name="minThreshold"
            value={formData.minThreshold}
            onChange={handleChange}
            min="0"
            step="0.01"
            placeholder="Enter minimum threshold"
          />
          <small className="text-muted">
            Alert when stock falls below this level
          </small>
        </div>

        <div className="d-flex gap-2">
          <button
            type="submit"
            className="btn btn-primary flex-grow-1"
            disabled={loading}
          >
            {loading ? (
              <>
                <span className="spinner-border spinner-border-sm me-2"></span>
                Saving...
              </>
            ) : (
              isEdit ? 'Update Feed' : 'Save Feed'
            )}
          </button>
          
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => navigate('/feed')}
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
};

export default FeedForm;