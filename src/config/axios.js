import axios from 'axios';

// API base URLs - backend servislərinizin portlarını burada təyin edin
const WAREHOUSES_API_BASE_URL = process.env.REACT_APP_WAREHOUSES_API_URL || 'http://localhost:8087';
const ORDERS_API_BASE_URL = process.env.REACT_APP_ORDERS_API_URL || 'http://localhost:8086';

// Warehouses Management Service API instance
export const warehousesAPI = axios.create({
  baseURL: WAREHOUSES_API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Orders Service API instance
export const ordersAPI = axios.create({
  baseURL: ORDERS_API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor - token əlavə etmək üçün (əgər authentication varsa)
warehousesAPI.interceptors.request.use(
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

ordersAPI.interceptors.request.use(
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

// Response interceptor - error handling
warehousesAPI.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Unauthorized - token yeniləmə və ya login-ə yönləndirmə
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

ordersAPI.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default { warehousesAPI, ordersAPI };
