import { warehousesAPI } from '../config/axios';

// Stock API calls
export const stockService = {
  // Get all stocks with filters
  getAll: (params = {}) => warehousesAPI.get('/stocks', { params }),
  
  // Get stock by ID
  getById: (id) => warehousesAPI.get(`/stocks/${id}`),
  
  // Get stocks by warehouse
  getByWarehouse: (warehouseId) => warehousesAPI.get(`/stocks/warehouse/${warehouseId}`),
  
  // Get stocks by product
  getByProduct: (productId) => warehousesAPI.get(`/stocks/product/${productId}`),
  
  // Get low stock alerts
  getLowStock: () => warehousesAPI.get('/stocks/low-stock'),
  
  // Update stock
  update: (id, data) => warehousesAPI.put(`/stocks/${id}`, data),
  
  // Adjust stock quantity
  adjust: (id, quantity, notes) => 
    warehousesAPI.post(`/stocks/${id}/adjust`, { quantity, notes }),
};
