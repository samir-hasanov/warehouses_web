import { gatewayAPI } from '../config/axios';

// Warehouse API calls - Gateway vasitəsilə
export const warehouseService = {
  // Get all warehouses
  getAll: () => gatewayAPI.get('/api/1.1/warehouses'),
  
  // Get warehouse by ID
  getById: (id) => gatewayAPI.get(`/api/1.1/warehouses/${id}`),
  
  // Get warehouse by code
  getByCode: (code) => gatewayAPI.get(`/api/1.1/warehouses/code/${code}`),
  
  // Create warehouse
  create: (data) => gatewayAPI.post('/api/1.1/warehouses', data),
  
  // Update warehouse
  update: (id, data) => gatewayAPI.put(`/api/1.1/warehouses/${id}`, data),
  
  // Delete warehouse (soft delete)
  delete: (id) => gatewayAPI.delete(`/api/1.1/warehouses/${id}`),
  
  // Get warehouse stocks
  getStocks: (id) => gatewayAPI.get(`/api/1.1/warehouses/${id}/stocks`),
  
  // Get warehouse movements
  getMovements: (id, type) => {
    const params = type ? { type } : {};
    return gatewayAPI.get(`/api/1.1/warehouses/${id}/movements`, { params });
  },
};
