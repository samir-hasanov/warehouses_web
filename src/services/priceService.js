import { ordersAPI } from '../config/axios';

// Price API calls
export const priceService = {
  // Get all prices with filters
  getAll: (params = {}) => ordersAPI.get('/prices', { params }),
  
  // Get price by ID
  getById: (id) => ordersAPI.get(`/prices/${id}`),
  
  // Get prices by product
  getByProduct: (productId) => ordersAPI.get(`/prices/product/${productId}`),
  
  // Get prices by warehouse
  getByWarehouse: (warehouseId) => ordersAPI.get(`/prices/warehouse/${warehouseId}`),
  
  // Get current price for product
  getCurrentPrice: (productId, warehouseId, priceType = 'SELLING') => {
    const params = { priceType };
    if (warehouseId) params.warehouseId = warehouseId;
    return ordersAPI.get(`/prices/product/${productId}/current`, { params });
  },
  
  // Create price
  create: (data) => ordersAPI.post('/prices', data),
  
  // Update price
  update: (id, data) => ordersAPI.put(`/prices/${id}`, data),
  
  // Delete price
  delete: (id) => ordersAPI.delete(`/prices/${id}`),
  
  // Get price history
  getHistory: (productId, warehouseId) => {
    const params = {};
    if (warehouseId) params.warehouseId = warehouseId;
    return ordersAPI.get(`/prices/product/${productId}/history`, { params });
  },
};
