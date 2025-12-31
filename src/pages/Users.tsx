import { useState, useEffect, useMemo } from 'react';
import { getAllUsers, type UserData } from '../services/adminApi';
import UserTable from '../components/UserTable';
import './Users.css';

const Users = () => {
  const [users, setUsers] = useState<UserData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await getAllUsers();

        if (response.success && response.data) {
          setUsers(response.data);
        } else {
          setError(response.error || 'Failed to load users');
        }
      } catch (err) {
        setError('An unexpected error occurred');
        console.error('Error fetching users:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, []);

  // Filter users based on search query
  const filteredUsers = useMemo(() => {
    if (!searchQuery.trim()) {
      return users;
    }

    const query = searchQuery.toLowerCase().trim();
    return users.filter((user) =>
      user.email.toLowerCase().includes(query)
    );
  }, [users, searchQuery]);

  return (
    <div className="users-page">
      <div className="users-header">
        <h1>Users</h1>
        <p className="users-subtitle">Manage and view all platform users</p>
      </div>

      {error && (
        <div className="users-error">
          <p>{error}</p>
          <button onClick={() => window.location.reload()}>Retry</button>
        </div>
      )}

      <div className="users-search-container">
        <div className="users-search-wrapper">
          <svg
            className="search-icon"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="11" cy="11" r="8"></circle>
            <path d="m21 21-4.35-4.35"></path>
          </svg>
          <input
            type="text"
            className="users-search-input"
            placeholder="Search users by email..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          {searchQuery && (
            <button
              className="search-clear-button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <line x1="18" y1="6" x2="6" y2="18"></line>
                <line x1="6" y1="6" x2="18" y2="18"></line>
              </svg>
            </button>
          )}
        </div>
        {searchQuery && (
          <div className="search-results-info">
            Showing {filteredUsers.length} of {users.length} users
          </div>
        )}
      </div>

      <UserTable users={filteredUsers} loading={loading} />
    </div>
  );
};

export default Users;
