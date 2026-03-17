import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { cattleAPI } from '../services/api';  // Make sure import is correct

const CattleForm = () => {
  const [formData, setFormData] = useState({
    name: '',
    age: '',
    breed: '',
    healthStatus: 'Healthy',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isEdit, setIsEdit] = useState(false);

  const { id } = useParams();
  const navigate = useNavigate();

  useEffect(() => {
    if (id) {
      setIsEdit(true);
      fetchCattleById(id);
    }
  }, [id]);

  const fetchCattleById = async (cattleId) => {
    try {
      setLoading(true);
      console.log('Fetching cattle with ID:', cattleId); // Debug log
      const response = await cattleAPI.getById(cattleId);
      console.log('API Response:', response.data); // Debug log
      
      setFormData({
        name: response.data.name || '',
        age: response.data.age || '',
        breed: response.data.breed || '',
        healthStatus: response.data.healthStatus || 'Healthy',
      });
      setError('');
    } catch (err) {
      console.error('Error fetching cattle:', err);
      setError('Failed to fetch cattle details. Please try again.');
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
    setSuccess('');
    setLoading(true);

    try {
      // Validation
      if (!formData.name.trim()) {
        throw new Error('Please enter cattle name');
      }
      if (!formData.age || formData.age < 0) {
        throw new Error('Please enter valid age');
      }
      if (!formData.breed.trim()) {
        throw new Error('Please enter breed');
      }

      const dataToSubmit = {
        name: formData.name.trim(),
        age: parseInt(formData.age),
        breed: formData.breed.trim(),
        healthStatus: formData.healthStatus,
      };

      console.log('Submitting data:', dataToSubmit); // Debug log

      let response;
      if (isEdit) {
        response = await cattleAPI.update(id, dataToSubmit);
        console.log('Update response:', response.data); // Debug log
        setSuccess('Cattle updated successfully!');
      } else {
        response = await cattleAPI.create(dataToSubmit);
        console.log('Create response:', response.data); // Debug log
        setSuccess('Cattle added successfully!');
      }

      // Redirect after 1.5 seconds
      setTimeout(() => {
        navigate('/cattle');
      }, 1500);

    } catch (err) {
      console.error('Submit error:', err);
      setError(err.response?.data || err.message || 'Failed to save cattle');
    } finally {
      setLoading(false);
    }
  };

  if (loading && isEdit) {
    return (
      <div className="spinner-container text-center py-5">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
        <p className="mt-3">Loading cattle data...</p>
      </div>
    );
  }

  return (
    <div className="form-container" style={{ maxWidth: '600px', margin: '0 auto', padding: '20px' }}>
      <h2 className="form-title text-center mb-4">
        {isEdit ? '✏️ Edit Cattle' : '➕ Add New Cattle'}
      </h2>

      {error && (
        <div className="alert alert-danger alert-dismissible fade show" role="alert">
          <strong>Error!</strong> {error}
          <button type="button" className="btn-close" onClick={() => setError('')}></button>
        </div>
      )}

      {success && (
        <div className="alert alert-success alert-dismissible fade show" role="alert">
          <strong>Success!</strong> {success}
          <button type="button" className="btn-close" onClick={() => setSuccess('')}></button>
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-light p-4 rounded">
        <div className="mb-3">
          <label htmlFor="name" className="form-label fw-bold">
            🐄 Name <span className="text-danger">*</span>
          </label>
          <input
            type="text"
            className="form-control"
            id="name"
            name="name"
            value={formData.name}
            onChange={handleChange}
            required
            placeholder="Enter cattle name"
            disabled={loading}
          />
        </div>

        <div className="mb-3">
          <label htmlFor="age" className="form-label fw-bold">
            📅 Age (years) <span className="text-danger">*</span>
          </label>
          <input
            type="number"
            className="form-control"
            id="age"
            name="age"
            value={formData.age}
            onChange={handleChange}
            required
            min="0"
            step="1"
            placeholder="Enter age"
            disabled={loading}
          />
        </div>

        <div className="mb-3">
          <label htmlFor="breed" className="form-label fw-bold">
            🧬 Breed <span className="text-danger">*</span>
          </label>
          <input
            type="text"
            className="form-control"
            id="breed"
            name="breed"
            value={formData.breed}
            onChange={handleChange}
            required
            placeholder="Enter breed"
            disabled={loading}
          />
        </div>

        <div className="mb-4">
          <label htmlFor="healthStatus" className="form-label fw-bold">
            💚 Health Status
          </label>
          <select
            className="form-select"
            id="healthStatus"
            name="healthStatus"
            value={formData.healthStatus}
            onChange={handleChange}
            disabled={loading}
          >
            <option value="Healthy">Healthy</option>
            <option value="Sick">Sick</option>
            <option value="Under Treatment">Under Treatment</option>
            <option value="Recovering">Recovering</option>
          </select>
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
                {isEdit ? 'Updating...' : 'Saving...'}
              </>
            ) : (
              isEdit ? '✏️ Update Cattle' : '💾 Save Cattle'
            )}
          </button>
          
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => navigate('/cattle')}
            disabled={loading}
          >
            ❌ Cancel
          </button>
        </div>
      </form>
    </div>
  );
};

export default CattleForm;