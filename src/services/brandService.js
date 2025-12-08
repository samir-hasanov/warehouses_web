import { warehousesAPI } from '../config/axios';

// Brand API calls
export const brandService = {
  // Get all active brands
  getAll: () => warehousesAPI.get('/api/1.1/brands'),
  
  // Get brand by ID
  getById: (id) => warehousesAPI.get(`/api/1.1/brands/${id}`),
  
  // Get brand by code
  getByCode: (code) => warehousesAPI.get(`/api/1.1/brands/code/${code}`),
  
  // Search brands
  search: (query) => warehousesAPI.get('/api/1.1/brands/search', { params: { q: query } }),
  
  // Create brand
  create: (data) => warehousesAPI.post('/api/1.1/brands', data),
  
  // Update brand
  update: (id, data) => warehousesAPI.put(`/api/1.1/brands/${id}`, data),
  
  // Delete brand
  delete: (id) => warehousesAPI.delete(`/api/1.1/brands/${id}`),
};
