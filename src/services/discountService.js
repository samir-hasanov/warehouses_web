import { gatewayAPI } from '../config/axios';

// Discount API calls - Gateway vasitəsilə
export const discountService = {
  // Get all discounts
  getAll: (params = {}) => gatewayAPI.get('/api/1.1/discounts', { params }),
  
  // Get discount by ID
  getById: (id) => gatewayAPI.get(`/api/1.1/discounts/${id}`),
  
  // Get discount by code
  getByCode: (code) => gatewayAPI.get(`/api/1.1/discounts/code/${code}`),
  
  // Get active discounts
  getActive: () => gatewayAPI.get('/api/1.1/discounts/active'),
  
  // Create discount
  create: (data) => gatewayAPI.post('/api/1.1/discounts', data),
  
  // Update discount
  update: (id, data) => gatewayAPI.put(`/api/1.1/discounts/${id}`, data),
  
  // Delete discount
  delete: (id) => gatewayAPI.delete(`/api/1.1/discounts/${id}`),
  
  // Validate discount code
  validate: (code, orderAmount) => 
    gatewayAPI.post('/api/1.1/discounts/validate', { code, orderAmount }),
  
  // Search discounts
  search: (query) => gatewayAPI.get('/api/1.1/discounts/search', { params: { q: query } }),
};
