const USERS_KEY = 'focusflow_users';
const SESSION_KEY = 'focusflow_session';
const ACTIVITY_KEY = 'focusflow_activity';
const ADMIN_CREDENTIALS = { email: 'admin@focusflow.com', password: 'admin123' };

const safeParse = (value, fallback) => {
  try {
    return value ? JSON.parse(value) : fallback;
  } catch (error) {
    return fallback;
  }
};

const read = (key, fallback) => safeParse(localStorage.getItem(key), fallback);
const write = (key, value) => localStorage.setItem(key, JSON.stringify(value));

export const getUsers = () => read(USERS_KEY, []);

export const findUserByEmail = (email) =>
  getUsers().find((user) => user.email.toLowerCase() === email.toLowerCase());

export const createUser = ({ name, email, password }) => {
  const users = getUsers();
  const exists = findUserByEmail(email);

  if (exists) {
    return { ok: false, message: 'Email already exists.' };
  }

  const newUser = {
    id: Date.now(),
    name,
    email,
    password,
    createdAt: new Date().toISOString()
  };

  write(USERS_KEY, [...users, newUser]);
  return { ok: true, user: newUser };
};

export const loginUser = ({ email, password }) => {
  if (
    email.toLowerCase() === ADMIN_CREDENTIALS.email &&
    password === ADMIN_CREDENTIALS.password
  ) {
    const session = { role: 'admin' };
    write(SESSION_KEY, session);
    return { ok: true, session };
  }

  const user = getUsers().find(
    (item) => item.email.toLowerCase() === email.toLowerCase() && item.password === password
  );

  if (!user) {
    return { ok: false, message: 'Invalid email or password.' };
  }

  const session = { role: 'user', userId: user.id };
  write(SESSION_KEY, session);
  addActivity({
    userId: user.id,
    type: 'auth_login',
    text: `${user.name} logged in`
  });

  return { ok: true, session, user };
};

export const logout = () => localStorage.removeItem(SESSION_KEY);
export const getSession = () => read(SESSION_KEY, null);

export const getUserById = (userId) => getUsers().find((user) => user.id === userId);

const userDataKey = (userId) => `focusflow_userdata_${userId}`;

const defaultUserData = {
  focusSessions: [],
  habits: {},
  moods: {},
  wishlist: [],
  cart: [],
  reviews: {},
  orders: []
};

export const getUserData = (userId) => {
  const existing = read(userDataKey(userId), null);
  if (existing) {
    return existing;
  }
  write(userDataKey(userId), defaultUserData);
  return defaultUserData;
};

export const updateUserData = (userId, updater) => {
  const current = getUserData(userId);
  const updated = typeof updater === 'function' ? updater(current) : updater;
  write(userDataKey(userId), updated);
  return updated;
};

export const addActivity = ({ userId, type, text, meta = {} }) => {
  const activity = read(ACTIVITY_KEY, []);
  const item = {
    id: Date.now() + Math.floor(Math.random() * 1000),
    userId,
    type,
    text,
    meta,
    createdAt: new Date().toISOString()
  };
  write(ACTIVITY_KEY, [item, ...activity]);
  return item;
};

export const getAllActivity = () => read(ACTIVITY_KEY, []);
export const getActivityByUser = (userId) => getAllActivity().filter((item) => item.userId === userId);

export const saveHabitForDate = (userId, dateKey, payload) => {
  return updateUserData(userId, (current) => ({
    ...current,
    habits: {
      ...current.habits,
      [dateKey]: payload
    }
  }));
};

export const saveMoodForDate = (userId, dateKey, mood) => {
  return updateUserData(userId, (current) => ({
    ...current,
    moods: {
      ...current.moods,
      [dateKey]: mood
    }
  }));
};

export const saveFocusSession = (userId, session) => {
  return updateUserData(userId, (current) => ({
    ...current,
    focusSessions: [session, ...current.focusSessions]
  }));
};

export const toggleWishlistItem = (userId, property) => {
  let isAdded = false;
  const updated = updateUserData(userId, (current) => {
    const exists = current.wishlist.some((item) => item.id === property.id);
    if (exists) {
      return {
        ...current,
        wishlist: current.wishlist.filter((item) => item.id !== property.id)
      };
    }
    isAdded = true;
    return {
      ...current,
      wishlist: [
        ...current.wishlist,
        {
          id: property.id,
          title: property.title,
          price: property.price,
          image: property.images[0]
        }
      ]
    };
  });
  return { updated, isAdded };
};

export const addToCart = (userId, property) => {
  return updateUserData(userId, (current) => {
    const existing = current.cart.find((item) => item.id === property.id);
    if (existing) {
      return {
        ...current,
        cart: current.cart.map((item) =>
          item.id === property.id ? { ...item, quantity: item.quantity + 1 } : item
        )
      };
    }
    return {
      ...current,
      cart: [
        ...current.cart,
        {
          id: property.id,
          title: property.title,
          price: property.price,
          image: property.images[0],
          quantity: 1
        }
      ]
    };
  });
};

export const removeFromCart = (userId, propertyId) => {
  return updateUserData(userId, (current) => ({
    ...current,
    cart: current.cart.filter((item) => item.id !== propertyId)
  }));
};

export const saveReview = (userId, propertyId, review) => {
  return updateUserData(userId, (current) => {
    const list = current.reviews[propertyId] || [];
    return {
      ...current,
      reviews: {
        ...current.reviews,
        [propertyId]: [review, ...list]
      }
    };
  });
};

export const saveOrder = (userId, order) => {
  return updateUserData(userId, (current) => ({
    ...current,
    orders: [order, ...current.orders],
    cart: []
  }));
};

export const deleteUser = (userId) => {
  const users = getUsers().filter((user) => user.id !== userId);
  write(USERS_KEY, users);
  localStorage.removeItem(userDataKey(userId));
  const activity = getAllActivity().filter((item) => item.userId !== userId);
  write(ACTIVITY_KEY, activity);
};

export const resetUserData = (userId) => {
  write(userDataKey(userId), defaultUserData);
  const activity = getAllActivity().filter((item) => item.userId !== userId);
  write(ACTIVITY_KEY, activity);
};

export const getUsageStats = () => {
  const users = getUsers();
  const activity = getAllActivity();

  const totals = users.reduce(
    (acc, user) => {
      const data = getUserData(user.id);
      acc.focusSessions += data.focusSessions.length;
      acc.orders += data.orders.length;
      acc.cartItems += data.cart.reduce((sum, item) => sum + item.quantity, 0);
      acc.wishlistItems += data.wishlist.length;
      return acc;
    },
    { focusSessions: 0, orders: 0, cartItems: 0, wishlistItems: 0 }
  );

  return {
    totalUsers: users.length,
    totalActivities: activity.length,
    ...totals
  };
};

export const adminCredentials = ADMIN_CREDENTIALS;
