import { useState, useEffect } from 'react';
import { getDashboardStats, type DashboardStats } from '../services/adminApi';
import './AdminDashboard.css';

const AdminDashboard = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await getDashboardStats();

        if (response.success && response.data) {
          setStats(response.data);
        } else {
          setError(response.error || 'Failed to load dashboard statistics');
        }
      } catch (err) {
        setError('An unexpected error occurred');
        console.error('Error fetching dashboard stats:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  if (loading) {
    return (
      <div className="dashboard-container">
        <div className="dashboard-loading">
          <div className="loading-spinner"></div>
          <p>Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="dashboard-container">
        <div className="dashboard-error">
          <p>{error}</p>
          <button onClick={() => window.location.reload()}>Retry</button>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h1>Dashboard</h1>
        <p className="dashboard-subtitle">Overview of your platform statistics</p>
      </div>

      <div className="dashboard-stats-grid">
        <div className="stat-card stat-card-primary">
          <div className="stat-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
              <circle cx="9" cy="7" r="4"></circle>
              <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
              <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
            </svg>
          </div>
          <div className="stat-content">
            <h3 className="stat-label">Total Users</h3>
            <p className="stat-value">{stats?.totalUsers.toLocaleString() || 0}</p>
          </div>
        </div>

        <div className="stat-card stat-card-success">
          <div className="stat-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M20 6L9 17l-5-5"></path>
            </svg>
          </div>
          <div className="stat-content">
            <h3 className="stat-label">Paid Users</h3>
            <p className="stat-value">{stats?.totalPaidUsers.toLocaleString() || 0}</p>
          </div>
        </div>

        <div className="stat-card stat-card-warning">
          <div className="stat-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="12" y1="1" x2="12" y2="23"></line>
              <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>
            </svg>
          </div>
          <div className="stat-content">
            <h3 className="stat-label">Total Revenue</h3>
            <p className="stat-value">{stats ? formatCurrency(stats.totalRevenue) : formatCurrency(0)}</p>
          </div>
        </div>

        <div className="stat-card stat-card-info">
          <div className="stat-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 2L2 7l10 5 10-5-10-5z"></path>
              <path d="M2 17l10 5 10-5"></path>
              <path d="M2 12l10 5 10-5"></path>
            </svg>
          </div>
          <div className="stat-content">
            <h3 className="stat-label">OpenAI Usage (Monthly)</h3>
            <p className="stat-value">
              {stats?.monthlyOpenAIUsage?.totalTokens.toLocaleString() || 0} tokens
            </p>
            <p className="stat-subvalue">
              Cost: ${stats?.monthlyOpenAIUsage?.totalCost.toFixed(2) || '0.00'}
            </p>
          </div>
        </div>
      </div>

      <div className="dashboard-insights">
        <div className="insight-card">
          <h3>Conversion Rate</h3>
          <p className="insight-value">
            {stats && stats.totalUsers > 0
              ? ((stats.totalPaidUsers / stats.totalUsers) * 100).toFixed(2)
              : 0}
            %
          </p>
          <p className="insight-description">
            {stats?.totalPaidUsers || 0} out of {stats?.totalUsers || 0} users have a paid subscription
          </p>
        </div>

        <div className="insight-card">
          <h3>Average Revenue per User</h3>
          <p className="insight-value">
            {stats && stats.totalPaidUsers > 0
              ? formatCurrency(stats.totalRevenue / stats.totalPaidUsers)
              : formatCurrency(0)}
          </p>
          <p className="insight-description">
            Average revenue generated per paid user
          </p>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
