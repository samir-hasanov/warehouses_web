import axios from 'axios';

// Gateway API base URL - bütün sorğular gateway vasitəsilə gedir
const GATEWAY_BASE_URL = process.env.REACT_APP_GATEWAY_URL || 'http://localhost:8085';

// Gateway API instance - bütün mikroservislərə gateway vasitəsilə müraciət
export const gatewayAPI = axios.create({
  baseURL: GATEWAY_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Köhnə API instance-lar (backward compatibility üçün saxlanılır)
// Lakin indi onlar da gateway-ə yönləndirilir
const WAREHOUSES_API_BASE_URL = process.env.REACT_APP_WAREHOUSES_API_URL || GATEWAY_BASE_URL;
const ORDERS_API_BASE_URL = process.env.REACT_APP_ORDERS_API_URL || GATEWAY_BASE_URL;

export const warehousesAPI = axios.create({
  baseURL: WAREHOUSES_API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const ordersAPI = axios.create({
  baseURL: ORDERS_API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor - token əlavə etmək üçün (əgər authentication varsa)
const addAuthToken = (config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
};

gatewayAPI.interceptors.request.use(
  addAuthToken,
  (error) => Promise.reject(error)
);

warehousesAPI.interceptors.request.use(
  addAuthToken,
  (error) => Promise.reject(error)
);

ordersAPI.interceptors.request.use(
  addAuthToken,
  (error) => Promise.reject(error)
);

// Response interceptor - error handling
const handleResponseError = (error) => {
  if (error.response?.status === 401) {
    // Unauthorized - token yeniləmə və ya login-ə yönləndirmə
    localStorage.removeItem('token');
    // Login səhifəsi varsa yönləndir
    // window.location.href = '/login';
  }
  return Promise.reject(error);
};

gatewayAPI.interceptors.response.use(
  (response) => response,
  handleResponseError
);

warehousesAPI.interceptors.response.use(
  (response) => response,
  handleResponseError
);

ordersAPI.interceptors.response.use(
  (response) => response,
  handleResponseError
);

export default { gatewayAPI, warehousesAPI, ordersAPI };
