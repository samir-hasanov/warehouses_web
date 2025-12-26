import { gatewayAPI } from '../config/axios';

// Product API calls - Gateway vasitəsilə
export const productService = {
  // Get all products with pagination and filters
  getAll: (params = {}) => gatewayAPI.get('/api/1.1/products', { params }),
  
  // Get product by ID
  getById: (id) => gatewayAPI.get(`/api/1.1/products/${id}`),
  
  // Get product by code
  getByCode: (code) => gatewayAPI.get(`/api/1.1/products/code/${code}`),
  
  // Get product by barcode
  getByBarcode: (barcode) => gatewayAPI.get(`/api/1.1/products/barcode/${barcode}`),
  
  // Create product
  create: (data) => gatewayAPI.post('/api/1.1/products', data),
  
  // Update product
  update: (id, data) => gatewayAPI.put(`/api/1.1/products/${id}`, data),
  
  // Delete product (soft delete)
  delete: (id) => gatewayAPI.delete(`/api/1.1/products/${id}`),
  
  // Search products
  search: (query) => gatewayAPI.get('/api/1.1/products/search', { params: { q: query } }),
};
