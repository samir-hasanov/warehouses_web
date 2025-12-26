import { gatewayAPI } from '../config/axios';

// Stock API calls - Gateway vasitəsilə
export const stockService = {
  // Get all stocks with filters
  getAll: (params = {}) => gatewayAPI.get('/api/1.1/stocks', { params }),
  
  // Get stock by ID
  getById: (id) => gatewayAPI.get(`/api/1.1/stocks/${id}`),
  
  // Get stocks by warehouse
  getByWarehouse: (warehouseId) => gatewayAPI.get(`/api/1.1/stocks/warehouse/${warehouseId}`),
  
  // Get stocks by product
  getByProduct: (productId) => gatewayAPI.get(`/api/1.1/stocks/product/${productId}`),
  
  // Get low stock alerts
  getLowStock: () => gatewayAPI.get('/api/1.1/stocks/low-stock'),
  
  // Update stock
  update: (id, data) => gatewayAPI.put(`/api/1.1/stocks/${id}`, data),
  
  // Adjust stock quantity
  adjust: (id, quantity, notes) => 
    gatewayAPI.post(`/api/1.1/stocks/${id}/adjust`, { quantity, notes }),
};
