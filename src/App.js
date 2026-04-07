import React, { useEffect, useState } from 'react';
import './App.css';
import AuthPage from './components/Auth/AuthPage';
import Navbar from './components/Layout/Navbar';
import FocusDashboard from './components/Dashboard/FocusDashboard';
import PropertiesPage from './components/Properties/PropertiesPage';
import CartPage from './components/Shop/CartPage';
import AdminDashboard from './components/Admin/AdminDashboard';
import {
  addActivity,
  addToCart,
  createUser,
  deleteUser,
  getActivityByUser,
  getSession,
  getUserById,
  getUserData,
  getUsers,
  loginUser,
  logout,
  removeFromCart,
  resetUserData,
  saveFocusSession,
  saveHabitForDate,
  saveMoodForDate,
  saveOrder,
  saveReview,
  toggleWishlistItem
} from './utils/storage';

const App = () => {
  const [session, setSession] = useState(getSession());
  const [users, setUsers] = useState(getUsers());
  const [view, setView] = useState('dashboard');
  const [userData, setUserData] = useState(null);
  const currentUser = session?.role === 'user' ? getUserById(session.userId) : null;

  useEffect(() => {
    if (currentUser) {
      setUserData(getUserData(currentUser.id));
    } else {
      setUserData(null);
    }
  }, [currentUser]);

  const handleLogin = ({ email, password }) => {
    const result = loginUser({ email, password });
    if (!result.ok) {
      return result;
    }

    setSession(getSession());
    setUsers(getUsers());
    setView(result.session.role === 'admin' ? 'admin' : 'dashboard');
    return { ok: true, message: 'Login successful.' };
  };

  const handleSignUp = ({ name, email, password }) => {
    if (!name || !email || !password) {
      return { ok: false, message: 'Please fill all fields.' };
    }
    const result = createUser({ name, email, password });
    setUsers(getUsers());
    return {
      ok: result.ok,
      message: result.ok ? 'Account created. Please login.' : result.message
    };
  };

  const handleLogout = () => {
    if (currentUser) {
      addActivity({ userId: currentUser.id, type: 'auth_logout', text: `${currentUser.name} logged out` });
    }
    logout();
    setSession(null);
    setView('dashboard');
    setUserData(null);
  };

  const logUserActivity = (type, text, meta = {}) => {
    if (!currentUser) return;
    addActivity({ userId: currentUser.id, type, text, meta });
  };

  const refreshUserData = () => {
    if (!currentUser) return;
    setUserData(getUserData(currentUser.id));
  };

  const handleSaveSession = (sessionType, durationSec) => {
    if (!currentUser) return;
    const dateKey = new Date().toISOString().slice(0, 10);
    saveFocusSession(currentUser.id, {
      id: Date.now(),
      sessionType,
      durationSec,
      dateKey,
      createdAt: new Date().toISOString()
    });
    logUserActivity('focus_complete', `Completed ${sessionType} session`, { durationSec });
    refreshUserData();
  };

  const handleSaveHabit = (dateKey, payload) => {
    if (!currentUser) return;
    saveHabitForDate(currentUser.id, dateKey, payload);
    logUserActivity('habit_update', 'Updated lifestyle habits', payload);
    refreshUserData();
  };

  const handleSaveMood = (dateKey, mood) => {
    if (!currentUser) return;
    saveMoodForDate(currentUser.id, dateKey, mood);
    logUserActivity('mood_update', `Selected mood: ${mood}`);
    refreshUserData();
  };

  const handleWishlist = (property) => {
    if (!currentUser) return;
    const { isAdded } = toggleWishlistItem(currentUser.id, property);
    logUserActivity(
      'wishlist',
      `${isAdded ? 'Added to' : 'Removed from'} wishlist: ${property.title}`,
      { propertyId: property.id }
    );
    refreshUserData();
  };

  const handleAddCart = (property) => {
    if (!currentUser) return;
    addToCart(currentUser.id, property);
    logUserActivity('cart_add', `Added to cart: ${property.title}`, { propertyId: property.id });
    refreshUserData();
    setView('cart');
  };

  const handleRemoveCart = (propertyId) => {
    if (!currentUser) return;
    removeFromCart(currentUser.id, propertyId);
    logUserActivity('cart_remove', `Removed cart item ID: ${propertyId}`);
    refreshUserData();
  };

  const handleSaveReview = (propertyId, reviewForm) => {
    if (!currentUser) return;
    const review = {
      id: Date.now(),
      userName: currentUser.name,
      rating: reviewForm.rating,
      comment: reviewForm.comment,
      createdAt: new Date().toISOString()
    };
    saveReview(currentUser.id, propertyId, review);
    logUserActivity('review_add', `Posted review for property ID: ${propertyId}`, review);
    refreshUserData();
  };

  const handleCheckout = (order) => {
    if (!currentUser) return;
    saveOrder(currentUser.id, order);
    logUserActivity('checkout', `Placed order #${order.id}`, { total: order.total });
    refreshUserData();
  };

  const handleDeleteUser = (userId) => {
    deleteUser(userId);
    setUsers(getUsers());
  };

  const handleResetUser = (userId) => {
    resetUserData(userId);
    setUsers(getUsers());
  };

  if (!session) {
    return <AuthPage onLogin={handleLogin} onSignUp={handleSignUp} />;
  }

  if (session.role === 'admin') {
    return (
      <div className="app-shell">
        <Navbar session={session} onLogout={handleLogout} />
        <main className="main-content">
          <AdminDashboard
            users={users}
            onDeleteUser={handleDeleteUser}
            onResetUserData={handleResetUser}
          />
        </main>
      </div>
    );
  }

  if (!currentUser || !userData) {
    return <p className="loading-screen">Loading user data...</p>;
  }

  const userActivities = getActivityByUser(currentUser.id);

  return (
    <div className="app-shell">
      <Navbar
        session={session}
        currentView={view}
        onChangeView={setView}
        onLogout={handleLogout}
        cartCount={userData.cart.reduce((sum, item) => sum + item.quantity, 0)}
      />

      <main className="main-content">
        {view === 'dashboard' && (
          <FocusDashboard
            user={currentUser}
            userData={userData}
            onSaveSession={handleSaveSession}
            onSaveHabit={handleSaveHabit}
            onSaveMood={handleSaveMood}
            activities={userActivities}
          />
        )}

        {view === 'properties' && (
          <PropertiesPage
            userData={userData}
            onAddWishlist={handleWishlist}
            onAddCart={handleAddCart}
            onSaveReview={handleSaveReview}
            onLogActivity={logUserActivity}
          />
        )}

        {view === 'cart' && (
          <CartPage
            cart={userData.cart}
            onRemoveItem={handleRemoveCart}
            onCheckout={handleCheckout}
            orders={userData.orders}
          />
        )}
      </main>
    </div>
  );
};

export default App;
