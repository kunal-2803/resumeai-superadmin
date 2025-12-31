import { useState, useEffect } from 'react';
import { getAllPlans, createPlan, updatePlan, deletePlan, type PlanData, type CreatePlanRequest, type UpdatePlanRequest } from '../services/adminApi';
import './Plans.css';

const Plans = () => {
  const [plans, setPlans] = useState<PlanData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingPlan, setEditingPlan] = useState<PlanData | null>(null);
  const [deletingPlanId, setDeletingPlanId] = useState<string | null>(null);

  // Form state
  const [formData, setFormData] = useState<CreatePlanRequest>({
    name: '',
    type: 'free',
    price: 0,
    currency: 'INR',
    maxResumes: 0,
    maxATSChecks: 0,
    features: {
      aiRewriteSuggestions: false,
      priorityProcessing: false,
      resumeVersions: false,
    },
    isActive: true,
  });

  useEffect(() => {
    fetchPlans();
  }, []);

  const fetchPlans = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await getAllPlans();

      if (response.success && response.data) {
        setPlans(response.data);
      } else {
        setError(response.error || 'Failed to load plans');
      }
    } catch (err) {
      setError('An unexpected error occurred');
      console.error('Error fetching plans:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await createPlan(formData);
      if (response.success) {
        setShowCreateModal(false);
        resetForm();
        fetchPlans();
        alert('Plan created successfully!');
      } else {
        alert(response.error || 'Failed to create plan');
      }
    } catch (err) {
      alert('An unexpected error occurred');
      console.error('Error creating plan:', err);
    }
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPlan) return;

    try {
      const updateData: UpdatePlanRequest = {
        name: formData.name,
        price: formData.price,
        currency: formData.currency,
        maxResumes: formData.maxResumes,
        maxATSChecks: formData.maxATSChecks,
        features: formData.features,
        isActive: formData.isActive,
      };

      const response = await updatePlan(editingPlan.id, updateData);
      if (response.success) {
        setEditingPlan(null);
        resetForm();
        fetchPlans();
        alert('Plan updated successfully!');
      } else {
        alert(response.error || 'Failed to update plan');
      }
    } catch (err) {
      alert('An unexpected error occurred');
      console.error('Error updating plan:', err);
    }
  };

  const handleDelete = async (planId: string) => {
    if (!confirm('Are you sure you want to delete this plan?')) return;

    try {
      setDeletingPlanId(planId);
      const response = await deletePlan(planId);
      if (response.success) {
        fetchPlans();
        alert('Plan deleted successfully!');
      } else {
        alert(response.error || 'Failed to delete plan');
      }
    } catch (err) {
      alert('An unexpected error occurred');
      console.error('Error deleting plan:', err);
    } finally {
      setDeletingPlanId(null);
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      type: 'free',
      price: 0,
      currency: 'INR',
      maxResumes: 0,
      maxATSChecks: 0,
      features: {
        aiRewriteSuggestions: false,
        priorityProcessing: false,
        resumeVersions: false,
      },
      isActive: true,
    });
  };

  const openEditModal = (plan: PlanData) => {
    setEditingPlan(plan);
    setFormData({
      name: plan.name,
      type: plan.type,
      price: plan.price,
      currency: plan.currency,
      maxResumes: plan.maxResumes,
      maxATSChecks: plan.maxATSChecks,
      features: plan.features,
      isActive: plan.isActive,
    });
  };

  const closeModals = () => {
    setShowCreateModal(false);
    setEditingPlan(null);
    resetForm();
  };

  const formatPlanType = (type: string) => {
    return type.charAt(0).toUpperCase() + type.slice(1);
  };

  if (loading) {
    return (
      <div className="plans-page">
        <div className="plans-loading">
          <div className="loading-spinner"></div>
          <p>Loading plans...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="plans-page">
      <div className="plans-header">
        <div>
          <h1>Plans</h1>
          <p className="plans-subtitle">Manage subscription plans</p>
        </div>
        <button className="create-plan-button" onClick={() => setShowCreateModal(true)}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="12" y1="5" x2="12" y2="19"></line>
            <line x1="5" y1="12" x2="19" y2="12"></line>
          </svg>
          Create Plan
        </button>
      </div>

      {error && (
        <div className="plans-error">
          <p>{error}</p>
          <button onClick={fetchPlans}>Retry</button>
        </div>
      )}

      <div className="plans-grid">
        {plans.map((plan) => (
          <div key={plan.id} className={`plan-card ${!plan.isActive ? 'plan-inactive' : ''}`}>
            <div className="plan-card-header">
              <div>
                <h3>{plan.name}</h3>
                <span className="plan-type">{formatPlanType(plan.type)}</span>
              </div>
              <span className={`plan-status-badge ${plan.isActive ? 'active' : 'inactive'}`}>
                {plan.isActive ? 'Active' : 'Inactive'}
              </span>
            </div>

            <div className="plan-price">
              <span className="currency">{plan.currency}</span>
              <span className="amount">{plan.price}</span>
            </div>

            <div className="plan-features">
              <div className="feature-item">
                <span className="feature-label">Max Resumes:</span>
                <span className="feature-value">{plan.maxResumes}</span>
              </div>
              <div className="feature-item">
                <span className="feature-label">Max ATS Checks:</span>
                <span className="feature-value">{plan.maxATSChecks}</span>
              </div>
              <div className="feature-item">
                <span className="feature-label">AI Rewrite:</span>
                <span className="feature-value">{plan.features.aiRewriteSuggestions ? 'Yes' : 'No'}</span>
              </div>
              <div className="feature-item">
                <span className="feature-label">Priority Processing:</span>
                <span className="feature-value">{plan.features.priorityProcessing ? 'Yes' : 'No'}</span>
              </div>
              <div className="feature-item">
                <span className="feature-label">Resume Versions:</span>
                <span className="feature-value">{plan.features.resumeVersions ? 'Yes' : 'No'}</span>
              </div>
            </div>

            <div className="plan-actions">
              <button className="edit-button" onClick={() => openEditModal(plan)}>
                Edit
              </button>
              <button
                className="delete-button"
                onClick={() => handleDelete(plan.id)}
                disabled={deletingPlanId === plan.id}
              >
                {deletingPlanId === plan.id ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Create/Edit Modal */}
      {(showCreateModal || editingPlan) && (
        <div className="modal-overlay" onClick={closeModals}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editingPlan ? 'Edit Plan' : 'Create New Plan'}</h2>
              <button className="modal-close" onClick={closeModals}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="18" y1="6" x2="6" y2="18"></line>
                  <line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
              </button>
            </div>

            <form onSubmit={editingPlan ? handleUpdate : handleCreate} className="plan-form">
              <div className="form-row">
                <div className="form-group">
                  <label>Plan Name *</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Plan Type *</label>
                  <select
                    value={formData.type}
                    onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                    required
                    disabled={!!editingPlan}
                  >
                    <option value="free">Free</option>
                    <option value="pro">Pro</option>
                    <option value="premium">Premium</option>
                  </select>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Price *</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: parseFloat(e.target.value) || 0 })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Currency *</label>
                  <input
                    type="text"
                    value={formData.currency}
                    onChange={(e) => setFormData({ ...formData, currency: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Max Resumes *</label>
                  <input
                    type="number"
                    min="0"
                    value={formData.maxResumes}
                    onChange={(e) => setFormData({ ...formData, maxResumes: parseInt(e.target.value) || 0 })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Max ATS Checks *</label>
                  <input
                    type="number"
                    min="0"
                    value={formData.maxATSChecks}
                    onChange={(e) => setFormData({ ...formData, maxATSChecks: parseInt(e.target.value) || 0 })}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Features</label>
                <div className="features-checkboxes">
                  <label className="checkbox-label">
                    <input
                      type="checkbox"
                      checked={formData.features?.aiRewriteSuggestions || false}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          features: { ...formData.features!, aiRewriteSuggestions: e.target.checked },
                        })
                      }
                    />
                    AI Rewrite Suggestions
                  </label>
                  <label className="checkbox-label">
                    <input
                      type="checkbox"
                      checked={formData.features?.priorityProcessing || false}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          features: { ...formData.features!, priorityProcessing: e.target.checked },
                        })
                      }
                    />
                    Priority Processing
                  </label>
                  <label className="checkbox-label">
                    <input
                      type="checkbox"
                      checked={formData.features?.resumeVersions || false}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          features: { ...formData.features!, resumeVersions: e.target.checked },
                        })
                      }
                    />
                    Resume Versions
                  </label>
                </div>
              </div>

              <div className="form-group">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={formData.isActive}
                    onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                  />
                  Active Plan
                </label>
              </div>

              <div className="form-actions">
                <button type="button" className="cancel-button" onClick={closeModals}>
                  Cancel
                </button>
                <button type="submit" className="submit-button">
                  {editingPlan ? 'Update Plan' : 'Create Plan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Plans;
