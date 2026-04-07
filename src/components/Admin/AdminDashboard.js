import React from 'react';
import { getActivityByUser, getUserData, getUsageStats } from '../../utils/storage';

const AdminDashboard = ({ users, onDeleteUser, onResetUserData }) => {
  const stats = getUsageStats();

  return (
    <div className="dashboard-grid">
      <section className="card">
        <h2>Admin Dashboard</h2>
        <p className="muted">Hardcoded admin mode for academic project controls.</p>
      </section>

      <section className="card">
        <h3>Total Usage Statistics</h3>
        <div className="stats-grid">
          <div>
            <strong>{stats.totalUsers}</strong>
            <p>Total Users</p>
          </div>
          <div>
            <strong>{stats.totalActivities}</strong>
            <p>Total Activities</p>
          </div>
          <div>
            <strong>{stats.focusSessions}</strong>
            <p>Focus Sessions</p>
          </div>
          <div>
            <strong>{stats.orders}</strong>
            <p>Total Orders</p>
          </div>
        </div>
      </section>

      <section className="card full-width">
        <h3>All Users</h3>
        {users.length === 0 && <p className="muted">No registered users yet.</p>}

        {users.map((user) => {
          const data = getUserData(user.id);
          const activity = getActivityByUser(user.id).slice(0, 5);

          return (
            <div key={user.id} className="admin-user-card">
              <div className="admin-row">
                <div>
                  <h4>{user.name}</h4>
                  <p>{user.email}</p>
                  <small>Joined: {new Date(user.createdAt).toLocaleString()}</small>
                </div>
                <div className="button-row">
                  <button className="outline" onClick={() => onResetUserData(user.id)}>
                    Reset Data
                  </button>
                  <button className="danger" onClick={() => onDeleteUser(user.id)}>
                    Delete User
                  </button>
                </div>
              </div>

              <div className="stats-grid">
                <div>
                  <strong>{data.focusSessions.length}</strong>
                  <p>Focus Sessions</p>
                </div>
                <div>
                  <strong>{data.wishlist.length}</strong>
                  <p>Wishlist</p>
                </div>
                <div>
                  <strong>{data.cart.length}</strong>
                  <p>Cart Items</p>
                </div>
                <div>
                  <strong>{data.orders.length}</strong>
                  <p>Orders</p>
                </div>
              </div>

              <h5>Recent Activity</h5>
              {activity.length === 0 && <p className="muted">No recent activity.</p>}
              {activity.map((item) => (
                <div key={item.id} className="activity-row">
                  <span>{item.text}</span>
                  <small>{new Date(item.createdAt).toLocaleString()}</small>
                </div>
              ))}
            </div>
          );
        })}
      </section>
    </div>
  );
};

export default AdminDashboard;
