import { warehousesAPI } from '../config/axios';

// Warehouse API calls
export const warehouseService = {
  // Get all warehouses
  getAll: () => warehousesAPI.get('/warehouses'),
  
  // Get warehouse by ID
  getById: (id) => warehousesAPI.get(`/warehouses/${id}`),
  
  // Create warehouse
  create: (data) => warehousesAPI.post('/warehouses', data),
  
  // Update warehouse
  update: (id, data) => warehousesAPI.put(`/warehouses/${id}`, data),
  
  // Delete warehouse (soft delete)
  delete: (id) => warehousesAPI.delete(`/warehouses/${id}`),
  
  // Get warehouse stocks
  getStocks: (id) => warehousesAPI.get(`/warehouses/${id}/stocks`),
  
  // Get warehouse movements
  getMovements: (id, type) => {
    const params = type ? { type } : {};
    return warehousesAPI.get(`/warehouses/${id}/movements`, { params });
  },
  
  // Get warehouse by code (for barcode scanning)
  getByCode: (code) => warehousesAPI.get(`/warehouses/code/${code}`),
};
