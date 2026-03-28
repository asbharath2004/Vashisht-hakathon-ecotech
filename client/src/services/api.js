import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://127.0.0.1:5000/api',
});


// Request interceptor to add auth token
api.interceptors.request.use((config) => {
  const storedUser = localStorage.getItem('foodBridgeUser');
  if (storedUser) {
    const { token } = JSON.parse(storedUser);
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor for better error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', error.response?.data?.message || error.message);
    return Promise.reject(error);
  }
);


export const foodService = {
  getFood: () => api.get('/food'),
  addFood: (data) => api.post('/food', data),
  pickFood: (id) => api.put(`/food/pick/${id}`),
  deliverFood: (id) => api.put(`/food/deliver/${id}`),
};

export const dashboardService = {
  getStats: () => api.get('/dashboard'),
};

export default api;
