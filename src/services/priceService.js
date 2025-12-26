import { gatewayAPI } from '../config/axios';

// Price API calls - Gateway vasitəsilə
export const priceService = {
  // Get all prices with filters
  getAll: (params = {}) => gatewayAPI.get('/api/1.1/prices', { params }),
  
  // Get price by ID
  getById: (id) => gatewayAPI.get(`/api/1.1/prices/${id}`),
  
  // Get prices by product
  getByProduct: (productId) => gatewayAPI.get(`/api/1.1/prices/product/${productId}`),
  
  // Get prices by warehouse
  getByWarehouse: (warehouseId) => gatewayAPI.get(`/api/1.1/prices/warehouse/${warehouseId}`),
  
  // Get current price for product
  getCurrentPrice: (productId, warehouseId, priceType = 'SELLING') => {
    const params = { priceType };
    if (warehouseId) params.warehouseId = warehouseId;
    return gatewayAPI.get(`/api/1.1/prices/product/${productId}/current`, { params });
  },
  
  // Create price
  create: (data) => gatewayAPI.post('/api/1.1/prices', data),
  
  // Update price
  update: (id, data) => gatewayAPI.put(`/api/1.1/prices/${id}`, data),
  
  // Delete price
  delete: (id) => gatewayAPI.delete(`/api/1.1/prices/${id}`),
  
  // Get price history
  getHistory: (productId, warehouseId) => {
    const params = {};
    if (warehouseId) params.warehouseId = warehouseId;
    return gatewayAPI.get(`/api/1.1/prices/product/${productId}/history`, { params });
  },
};
