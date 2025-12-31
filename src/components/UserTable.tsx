import { useNavigate } from 'react-router-dom';
import { type UserData } from '../services/adminApi';
import './UserTable.css';

interface UserTableProps {
  users: UserData[];
  loading?: boolean;
}

const UserTable = ({ users, loading = false }: UserTableProps) => {
  const navigate = useNavigate();

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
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

  const formatTokens = (tokens: number) => {
    if (tokens >= 1000000) {
      return `${(tokens / 1000000).toFixed(2)}M`;
    }
    if (tokens >= 1000) {
      return `${(tokens / 1000).toFixed(2)}K`;
    }
    return tokens.toLocaleString();
  };

  if (loading) {
    return (
      <div className="user-table-loading">
        <div className="loading-spinner"></div>
        <p>Loading users...</p>
      </div>
    );
  }

  if (users.length === 0) {
    return (
      <div className="user-table-empty">
        <p>No users found</p>
      </div>
    );
  }

  return (
    <div className="user-table-container">
      <table className="user-table">
        <thead>
          <tr>
            <th>Email</th>
            <th>Created At</th>
            <th>Plan Status</th>
            <th>Total Resumes</th>
            <th>OpenAI Usage</th>
          </tr>
        </thead>
        <tbody>
          {users.map((user) => (
            <tr
              key={user.id}
              className="user-table-row"
              onClick={() => navigate(`/users/${user.id}`)}
            >
              <td className="user-email">{user.email}</td>
              <td className="user-date">{formatDate(user.createdAt)}</td>
              <td className="user-plan">{formatPlanStatus(user.planStatus)}</td>
              <td className="user-resumes">{user.totalResumes}</td>
              <td className="user-usage">
                <div className="usage-info">
                  <span className="usage-tokens">{formatTokens(user.totalOpenAIUsage)} tokens</span>
                  <span className="usage-cost">${user.totalOpenAICost.toFixed(2)}</span>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default UserTable;

