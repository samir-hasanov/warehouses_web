import { gatewayAPI } from '../config/axios';

// Category API calls - Gateway vasitəsilə
export const categoryService = {
  // Get all active categories
  getAll: () => gatewayAPI.get('/api/1.1/categories'),
  
  // Get category by ID
  getById: (id) => gatewayAPI.get(`/api/1.1/categories/${id}`),
  
  // Get category by code
  getByCode: (code) => gatewayAPI.get(`/api/1.1/categories/code/${code}`),
  
  // Search categories
  search: (query) => gatewayAPI.get('/api/1.1/categories/search', { params: { q: query } }),
  
  // Create category
  create: (data) => gatewayAPI.post('/api/1.1/categories', data),
  
  // Update category
  update: (id, data) => gatewayAPI.put(`/api/1.1/categories/${id}`, data),
  
  // Delete category
  delete: (id) => gatewayAPI.delete(`/api/1.1/categories/${id}`),
};
