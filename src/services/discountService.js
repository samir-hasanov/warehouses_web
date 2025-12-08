import { ordersAPI } from '../config/axios';

// Discount API calls
export const discountService = {
  // Get all discounts
  getAll: (params = {}) => ordersAPI.get('/discounts', { params }),
  
  // Get discount by ID
  getById: (id) => ordersAPI.get(`/discounts/${id}`),
  
  // Get discount by code
  getByCode: (code) => ordersAPI.get(`/discounts/code/${code}`),
  
  // Get active discounts
  getActive: () => ordersAPI.get('/discounts/active'),
  
  // Create discount
  create: (data) => ordersAPI.post('/discounts', data),
  
  // Update discount
  update: (id, data) => ordersAPI.put(`/discounts/${id}`, data),
  
  // Delete discount
  delete: (id) => ordersAPI.delete(`/discounts/${id}`),
  
  // Validate discount code
  validate: (code, orderAmount) => 
    ordersAPI.post('/discounts/validate', { code, orderAmount }),
  
  // Apply discount to order
  apply: (orderId, discountId) => 
    ordersAPI.post(`/orders/${orderId}/discounts`, { discountId }),
};
