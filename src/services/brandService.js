import { gatewayAPI } from '../config/axios';

// Brand API calls - Gateway vasitəsilə
export const brandService = {
  // Get all active brands
  getAll: () => gatewayAPI.get('/api/1.1/brands'),
  
  // Get brand by ID
  getById: (id) => gatewayAPI.get(`/api/1.1/brands/${id}`),
  
  // Get brand by code
  getByCode: (code) => gatewayAPI.get(`/api/1.1/brands/code/${code}`),
  
  // Search brands
  search: (query) => gatewayAPI.get('/api/1.1/brands/search', { params: { q: query } }),
  
  // Create brand
  create: (data) => gatewayAPI.post('/api/1.1/brands', data),
  
  // Update brand
  update: (id, data) => gatewayAPI.put(`/api/1.1/brands/${id}`, data),
  
  // Delete brand
  delete: (id) => gatewayAPI.delete(`/api/1.1/brands/${id}`),
};
