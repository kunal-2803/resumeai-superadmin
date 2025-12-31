import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getUserById, updateUserPlan, deleteUser, type UserDetailData } from '../services/adminApi';
import './UserDetail.css';

const UserDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [user, setUser] = useState<UserDetailData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedPlanId, setSelectedPlanId] = useState<string | null>(null);
  const [updatingPlan, setUpdatingPlan] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  useEffect(() => {
    const fetchUser = async () => {
      if (!id) return;

      try {
        setLoading(true);
        setError(null);
        const response = await getUserById(id);

        if (response.success && response.data) {
          setUser(response.data);
          setSelectedPlanId(response.data.currentPlanId);
        } else {
          setError(response.error || 'Failed to load user');
        }
      } catch (err) {
        setError('An unexpected error occurred');
        console.error('Error fetching user:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, [id]);

  const handlePlanChange = async () => {
    if (!id || !selectedPlanId || selectedPlanId === user?.currentPlanId) return;

    try {
      setUpdatingPlan(true);
      const response = await updateUserPlan(id, selectedPlanId);

      if (response.success) {
        // Refresh user data
        const userResponse = await getUserById(id);
        if (userResponse.success && userResponse.data) {
          setUser(userResponse.data);
        }
        alert('User plan updated successfully!');
      } else {
        alert(response.error || 'Failed to update user plan');
      }
    } catch (err) {
      alert('An unexpected error occurred');
      console.error('Error updating plan:', err);
    } finally {
      setUpdatingPlan(false);
    }
  };

  const handleDelete = async () => {
    if (!id) return;

    try {
      setDeleting(true);
      const response = await deleteUser(id);

      if (response.success) {
        alert('User deleted successfully!');
        navigate('/users');
      } else {
        alert(response.error || 'Failed to delete user');
        setShowDeleteConfirm(false);
      }
    } catch (err) {
      alert('An unexpected error occurred');
      console.error('Error deleting user:', err);
      setShowDeleteConfirm(false);
    } finally {
      setDeleting(false);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatPlanStatus = (status: string) => {
    const statusMap: Record<string, { label: string; className: string }> = {
      free: { label: 'Free', className: 'plan-status-free' },
      pro: { label: 'Pro', className: 'plan-status-pro' },
      premium: { label: 'Premium', className: 'plan-status-premium' },
      Free: { label: 'Free', className: 'plan-status-free' },
      Pro: { label: 'Pro', className: 'plan-status-pro' },
      Premium: { label: 'Premium', className: 'plan-status-premium' },
    };

    const planInfo = statusMap[status] || { label: status, className: 'plan-status-free' };
    return (
      <span className={`plan-status ${planInfo.className}`}>
        {planInfo.label}
      </span>
    );
  };

  if (loading) {
    return (
      <div className="user-detail-container">
        <div className="user-detail-loading">
          <div className="loading-spinner"></div>
          <p>Loading user details...</p>
        </div>
      </div>
    );
  }

  if (error || !user) {
    return (
      <div className="user-detail-container">
        <div className="user-detail-error">
          <p>{error || 'User not found'}</p>
          <button onClick={() => navigate('/users')}>Back to Users</button>
        </div>
      </div>
    );
  }

  return (
    <div className="user-detail-container">
      <div className="user-detail-header">
        <button className="back-button" onClick={() => navigate('/users')}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M19 12H5M12 19l-7-7 7-7" />
          </svg>
          Back to Users
        </button>
        <h1>User Details</h1>
      </div>

      <div className="user-detail-content">
        <div className="user-info-card">
          <h2>User Information</h2>
          <div className="info-row">
            <span className="info-label">Email:</span>
            <span className="info-value">{user.email}</span>
          </div>
          <div className="info-row">
            <span className="info-label">Created At:</span>
            <span className="info-value">{formatDate(user.createdAt)}</span>
          </div>
          <div className="info-row">
            <span className="info-label">Current Plan:</span>
            <span className="info-value">{formatPlanStatus(user.planStatus)}</span>
          </div>
        </div>

        <div className="user-plan-card">
          <h2>Change Plan</h2>
          <div className="plan-select-wrapper">
            <select
              className="plan-select"
              value={selectedPlanId || ''}
              onChange={(e) => setSelectedPlanId(e.target.value)}
              disabled={updatingPlan}
            >
              {user.availablePlans.map((plan) => (
                <option key={plan.id} value={plan.id}>
                  {plan.name} - ₹{plan.price}
                </option>
              ))}
            </select>
            <button
              className="update-plan-button"
              onClick={handlePlanChange}
              disabled={updatingPlan || selectedPlanId === user.currentPlanId}
            >
              {updatingPlan ? 'Updating...' : 'Update Plan'}
            </button>
          </div>
        </div>

        <div className="user-delete-card">
          <h2>Danger Zone</h2>
          <p className="danger-warning">
            Deleting a user will permanently remove all their data including resumes, subscriptions, and usage history.
            This action cannot be undone.
          </p>
          {!showDeleteConfirm ? (
            <button
              className="delete-button"
              onClick={() => setShowDeleteConfirm(true)}
            >
              Delete User
            </button>
          ) : (
            <div className="delete-confirm">
              <p>Are you sure you want to delete this user?</p>
              <div className="delete-actions">
                <button
                  className="confirm-delete-button"
                  onClick={handleDelete}
                  disabled={deleting}
                >
                  {deleting ? 'Deleting...' : 'Yes, Delete'}
                </button>
                <button
                  className="cancel-delete-button"
                  onClick={() => setShowDeleteConfirm(false)}
                  disabled={deleting}
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default UserDetail;
