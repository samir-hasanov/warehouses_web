import { warehousesAPI } from '../config/axios';

// Category API calls
export const categoryService = {
  // Get all active categories
  getAll: () => warehousesAPI.get('/api/1.1/categories'),
  
  // Get category by ID
  getById: (id) => warehousesAPI.get(`/api/1.1/categories/${id}`),
  
  // Get category by code
  getByCode: (code) => warehousesAPI.get(`/api/1.1/categories/code/${code}`),
  
  // Search categories
  search: (query) => warehousesAPI.get('/api/1.1/categories/search', { params: { q: query } }),
  
  // Create category
  create: (data) => warehousesAPI.post('/api/1.1/categories', data),
  
  // Update category
  update: (id, data) => warehousesAPI.put(`/api/1.1/categories/${id}`, data),
  
  // Delete category
  delete: (id) => warehousesAPI.delete(`/api/1.1/categories/${id}`),
};
