import { warehousesAPI } from '../config/axios';

// Product API calls
export const productService = {
  // Get all products with pagination and filters
  getAll: (params = {}) => warehousesAPI.get('/products', { params }),
  
  // Get product by ID
  getById: (id) => warehousesAPI.get(`/products/${id}`),
  
  // Get product by code
  getByCode: (code) => warehousesAPI.get(`/products/code/${code}`),
  
  // Get product by barcode
  getByBarcode: (barcode) => warehousesAPI.get(`/products/barcode/${barcode}`),
  
  // Create product
  create: (data) => warehousesAPI.post('/products', data),
  
  // Update product (TODO: implement in backend)
  update: (id, data) => warehousesAPI.put(`/products/${id}`, data),
  
  // Delete product (soft delete, TODO: implement in backend)
  delete: (id) => warehousesAPI.delete(`/products/${id}`),
  
  // Search products
  search: (query) => warehousesAPI.get('/products', { params: { q: query } }),
};
