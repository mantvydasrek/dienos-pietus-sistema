import axios from 'axios';

const API_URL = 'https://dienos-pietus-backend.onrender.com/api';

// Sukuriame axios instance su default nustatymais
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Pridedame interceptor, kad automatiškai pridėtų token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Autentifikacija
export const login = (username, password) => {
  return api.post('/login', { username, password });
};

export const register = (username, password, role = 'user') => {
  return api.post('/register', { username, password, role });
};

// Pietūs (Meals)
export const getMeals = (date = null) => {
  const params = date ? { date } : {};
  return api.get('/meals', { params });
};

export const getMeal = (id) => {
  return api.get(`/meals/${id}`);
};

export const createMeal = (mealData) => {
  return api.post('/meals', mealData);
};

export const updateMeal = (id, mealData) => {
  return api.put(`/meals/${id}`, mealData);
};

export const deleteMeal = (id) => {
  return api.delete(`/meals/${id}`);
};

// Užsakymai (Orders)
export const getOrders = () => {
  return api.get('/orders');
};

export const createOrder = (meal_id, quantity = 1) => {
  return api.post('/orders', { meal_id, quantity });
};

export const updateOrderStatus = (id, status) => {
  return api.put(`/orders/${id}/status`, { status });
};

// Įvertinimai (Ratings)
export const getRatings = (meal_id) => {
  return api.get(`/ratings/meal/${meal_id}`);
};

export const createRating = (meal_id, rating, comment = '') => {
  return api.post('/ratings', { meal_id, rating, comment });
};

export default api;
