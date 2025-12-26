import { gatewayAPI } from '../config/axios';

// Stock Movement API calls - Gateway vasitəsilə
export const stockMovementService = {
  // Get all movements with filters
  getAll: (params = {}) => gatewayAPI.get('/api/1.1/stock-movements', { params }),
  
  // Get movement by ID
  getById: (id) => gatewayAPI.get(`/api/1.1/stock-movements/${id}`),
  
  // Get movement by number
  getByNumber: (number) => gatewayAPI.get(`/api/1.1/stock-movements/number/${number}`),
  
  // Create movement
  create: (data) => gatewayAPI.post('/api/1.1/stock-movements', data),
  
  // Update movement
  update: (id, data) => gatewayAPI.put(`/api/1.1/stock-movements/${id}`, data),
  
  // Approve movement
  approve: (id, approvedBy) => 
    gatewayAPI.post(`/api/1.1/stock-movements/${id}/approve`, { approvedBy }),
  
  // Complete movement
  complete: (id) => gatewayAPI.post(`/api/1.1/stock-movements/${id}/complete`),
  
  // Cancel movement
  cancel: (id, reason) => 
    gatewayAPI.post(`/api/1.1/stock-movements/${id}/cancel`, { reason }),
  
  // Get movements by warehouse
  getByWarehouse: (warehouseId, type) => {
    const params = type ? { type } : {};
    return gatewayAPI.get(`/api/1.1/stock-movements/warehouse/${warehouseId}`, { params });
  },
  
  // Add stock by barcode (STOCK_IN)
  addStockByBarcode: (data) => 
    gatewayAPI.post('/api/1.1/stock-movements/stock-in-by-barcode', data),
};
