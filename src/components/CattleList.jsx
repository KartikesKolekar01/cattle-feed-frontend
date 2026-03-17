import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { cattleAPI } from '../services/api';

const CattleList = () => {
  const [cattle, setCattle] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleteId, setDeleteId] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  
  const navigate = useNavigate();

  useEffect(() => {
    fetchCattle();
  }, []);

  const fetchCattle = async () => {
    try {
      setLoading(true);
      const response = await cattleAPI.getAll();
      setCattle(response.data);
      setError('');
    } catch (err) {
      setError('Failed to fetch cattle data');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    try {
      await cattleAPI.delete(deleteId);
      setShowDeleteModal(false);
      fetchCattle();
    } catch (err) {
      setError('Failed to delete cattle');
      console.error(err);
    }
  };

  // ✅ Health Status Badge - पूर्वीप्रमाणेच
  const getHealthStatusBadge = (status) => {
    const statusLower = status?.toLowerCase() || '';
    if (statusLower === 'healthy') {
      return <span className="badge badge-success">Healthy</span>;
    } else if (statusLower === 'sick') {
      return <span className="badge badge-danger">Sick</span>;
    } else if (statusLower === 'under treatment') {
      return <span className="badge badge-warning">Under Treatment</span>;
    } else if (statusLower === 'recovering') {
      return <span className="badge badge-info">Recovering</span>;
    } else {
      return <span className="badge badge-secondary">{status}</span>;
    }
  };

  // Filter cattle based on search and health status
  const filteredCattle = cattle.filter(c => {
    const matchesSearch = c.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         c.breed?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'all' || 
                         c.healthStatus?.toLowerCase() === filterStatus.toLowerCase();
    return matchesSearch && matchesStatus;
  });

  if (loading) {
    return (
      <div className="spinner-container">
        <div className="spinner-border" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
        <p className="mt-3">Loading cattle data...</p>
      </div>
    );
  }

  return (
    <div className="cattle-list fade-in">
      {/* Header Section */}
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-center mb-4">
        <h2 className="mb-3 mb-md-0">
          <i className="fas fa-cow me-2"></i>
          Cattle Management
        </h2>
        <button
          className="btn btn-primary w-100 w-md-auto"
          onClick={() => navigate('/cattle/new')}
        >
          <i className="fas fa-plus me-2"></i>
          Add New Cattle
        </button>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="alert alert-danger alert-dismissible fade show" role="alert">
          <i className="fas fa-exclamation-circle me-2"></i>
          {error}
          <button type="button" className="btn-close" onClick={() => setError('')}></button>
        </div>
      )}

      {/* Search and Filter Bar */}
      <div className="row g-3 mb-4">
        <div className="col-12 col-md-6">
          <div className="input-group">
            <span className="input-group-text bg-white">
              <i className="fas fa-search text-muted"></i>
            </span>
            <input
              type="text"
              className="form-control"
              placeholder="Search by name or breed..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
        <div className="col-12 col-md-4">
          <select
            className="form-select"
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
          >
            <option value="all">All Health Status</option>
            <option value="healthy">Healthy Only</option>
            <option value="sick">Sick Only</option>
            <option value="under treatment">Under Treatment</option>
            <option value="recovering">Recovering</option>
          </select>
        </div>
        <div className="col-12 col-md-2">
          <button 
            className="btn btn-outline-secondary w-100"
            onClick={() => {
              setSearchTerm('');
              setFilterStatus('all');
            }}
          >
            <i className="fas fa-times me-2"></i>
            Clear
          </button>
        </div>
      </div>

      {/* Stats Summary */}
      <div className="row g-3 mb-4">
        <div className="col-6 col-md-3">
          <div className="bg-light p-3 rounded text-center">
            <h6 className="text-muted mb-1">Total Cattle</h6>
            <h4 className="mb-0 text-primary">{cattle.length}</h4>
          </div>
        </div>
        <div className="col-6 col-md-3">
          <div className="bg-light p-3 rounded text-center">
            <h6 className="text-muted mb-1">Healthy</h6>
            <h4 className="mb-0 text-success">
              {cattle.filter(c => c.healthStatus?.toLowerCase() === 'healthy').length}
            </h4>
          </div>
        </div>
        <div className="col-6 col-md-3">
          <div className="bg-light p-3 rounded text-center">
            <h6 className="text-muted mb-1">Sick</h6>
            <h4 className="mb-0 text-danger">
              {cattle.filter(c => c.healthStatus?.toLowerCase() === 'sick').length}
            </h4>
          </div>
        </div>
        <div className="col-6 col-md-3">
          <div className="bg-light p-3 rounded text-center">
            <h6 className="text-muted mb-1">Filtered</h6>
            <h4 className="mb-0 text-info">{filteredCattle.length}</h4>
          </div>
        </div>
      </div>

      {/* Cattle Table */}
      <div className="table-container">
        {filteredCattle.length === 0 ? (
          <div className="text-center py-5">
            <i className="fas fa-cow fa-3x text-muted mb-3"></i>
            <h5 className="text-muted">No cattle found</h5>
            <p className="text-muted mb-3">
              {searchTerm || filterStatus !== 'all' 
                ? 'Try adjusting your search or filters' 
                : 'Add your first cattle to get started'}
            </p>
            <button
              className="btn btn-primary"
              onClick={() => navigate('/cattle/new')}
            >
              <i className="fas fa-plus me-2"></i>
              Add Your First Cattle
            </button>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table table-hover align-middle">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Age</th>
                  <th>Breed</th>
                  <th>Health Status</th>
                  <th>Created At</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredCattle.map((c) => (
                  <tr key={c.id}>
                    <td>
                      <span className="badge bg-light text-dark">#{c.id}</span>
                    </td>
                    <td>
                      <div className="d-flex align-items-center">
                        <i className="fas fa-cow text-primary me-2"></i>
                        <span className="fw-bold">{c.name}</span>
                      </div>
                    </td>
                    <td>
                      <span className="badge bg-info text-white">{c.age} years</span>
                    </td>
                    <td>{c.breed}</td>
                    <td>{getHealthStatusBadge(c.healthStatus)}</td>
                    <td>
                      <small className="text-muted">
                        {new Date(c.createdAt).toLocaleDateString()}
                      </small>
                    </td>
                    <td>
                      {/* ✅ Edit and Delete Buttons - पूर्वीप्रमाणेच */}
                      <div className="d-flex gap-2">
                        <button
                          className="btn btn-sm btn-outline-primary action-btn"
                          onClick={() => navigate(`/cattle/edit/${c.id}`)}
                          title="Edit Cattle"
                        >
                          <i className="fas fa-edit"></i> Edit
                        </button>
                        <button
                          className="btn btn-sm btn-outline-danger action-btn"
                          onClick={() => {
                            setDeleteId(c.id);
                            setShowDeleteModal(true);
                          }}
                          title="Delete Cattle"
                        >
                          <i className="fas fa-trash"></i> Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Table Footer with Count */}
        {filteredCattle.length > 0 && (
          <div className="d-flex justify-content-between align-items-center mt-3 pt-2 border-top">
            <small className="text-muted">
              Showing {filteredCattle.length} of {cattle.length} cattle
            </small>
            <button 
              className="btn btn-sm btn-outline-primary"
              onClick={fetchCattle}
            >
              <i className="fas fa-sync-alt me-1"></i>
              Refresh
            </button>
          </div>
        )}
      </div>

      {/* ✅ Delete Confirmation Modal - पूर्वीप्रमाणेच */}
      {showDeleteModal && (
        <div className="modal fade show" style={{ display: 'block', backgroundColor: 'rgba(0,0,0,0.5)' }} tabIndex="-1">
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header bg-danger text-white">
                <h5 className="modal-title">
                  <i className="fas fa-exclamation-triangle me-2"></i>
                  Confirm Delete
                </h5>
                <button
                  type="button"
                  className="btn-close btn-close-white"
                  onClick={() => setShowDeleteModal(false)}
                ></button>
              </div>
              <div className="modal-body text-center py-4">
                <i className="fas fa-cow fa-4x text-danger mb-3"></i>
                <h5>Are you sure you want to delete this cattle?</h5>
                <p className="text-muted mb-0">
                  Cattle: <strong>{cattle.find(c => c.id === deleteId)?.name}</strong>
                </p>
                <p className="text-danger small mt-3">
                  <i className="fas fa-exclamation-circle me-1"></i>
                  This action cannot be undone!
                </p>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowDeleteModal(false)}
                >
                  <i className="fas fa-times me-2"></i>
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn btn-danger"
                  onClick={handleDelete}
                >
                  <i className="fas fa-trash me-2"></i>
                  Delete Permanently
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CattleList;