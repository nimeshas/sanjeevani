import React from 'react';

const Navbar = ({ session, currentView, onChangeView, onLogout, cartCount }) => {
  return (
    <nav className="navbar">
      <div className="logo">FocusFlow+</div>
      {session?.role === 'user' && (
        <div className="nav-links">
          <button
            className={currentView === 'dashboard' ? 'active' : ''}
            onClick={() => onChangeView('dashboard')}
          >
            Dashboard
          </button>
          <button
            className={currentView === 'properties' ? 'active' : ''}
            onClick={() => onChangeView('properties')}
          >
            Properties
          </button>
          <button
            className={currentView === 'cart' ? 'active' : ''}
            onClick={() => onChangeView('cart')}
          >
            Cart ({cartCount})
          </button>
          <button onClick={onLogout}>Logout</button>
        </div>
      )}
      {session?.role === 'admin' && (
        <div className="nav-links">
          <button className="active">Admin Dashboard</button>
          <button onClick={onLogout}>Logout</button>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
