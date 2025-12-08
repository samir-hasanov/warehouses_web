import { warehousesAPI } from '../config/axios';

// Stock Movement API calls
export const stockMovementService = {
  // Get all movements with filters
  getAll: (params = {}) => warehousesAPI.get('/stock-movements', { params }),
  
  // Get movement by ID
  getById: (id) => warehousesAPI.get(`/stock-movements/${id}`),
  
  // Get movement by number
  getByNumber: (number) => warehousesAPI.get(`/stock-movements/number/${number}`),
  
  // Create movement
  create: (data) => warehousesAPI.post('/stock-movements', data),
  
  // Update movement
  update: (id, data) => warehousesAPI.put(`/stock-movements/${id}`, data),
  
  // Approve movement
  approve: (id, approvedBy) => 
    warehousesAPI.post(`/stock-movements/${id}/approve`, { approvedBy }),
  
  // Complete movement
  complete: (id) => warehousesAPI.post(`/stock-movements/${id}/complete`),
  
  // Cancel movement
  cancel: (id, reason) => 
    warehousesAPI.post(`/stock-movements/${id}/cancel`, { reason }),
  
  // Get movements by warehouse
  getByWarehouse: (warehouseId, type) => {
    const params = type ? { type } : {};
    return warehousesAPI.get(`/stock-movements/warehouse/${warehouseId}`, { params });
  },
  
  // Add stock by barcode (STOCK_IN)
  addStockByBarcode: (data) => 
    warehousesAPI.post('/stock-movements/stock-in-by-barcode', data),
};
