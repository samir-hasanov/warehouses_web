import { ordersAPI } from '../config/axios';

// Order API calls
export const orderService = {
  // Get all orders with filters
  getAll: (params = {}) => ordersAPI.get('/orders', { params }),
  
  // Get order by ID
  getById: (id) => ordersAPI.get(`/orders/${id}`),
  
  // Get order by number
  getByNumber: (number) => ordersAPI.get(`/orders/number/${number}`),
  
  // Create order
  create: (data) => ordersAPI.post('/orders', data),
  
  // Update order
  update: (id, data) => ordersAPI.put(`/orders/${id}`, data),
  
  // Update order status
  updateStatus: (id, status) => 
    ordersAPI.patch(`/orders/${id}/status`, { status }),
  
  // Update payment status
  updatePaymentStatus: (id, paymentStatus) => 
    ordersAPI.patch(`/orders/${id}/payment-status`, { paymentStatus }),
  
  // Cancel order
  cancel: (id, reason) => 
    ordersAPI.post(`/orders/${id}/cancel`, { reason }),
  
  // Complete order
  complete: (id) => ordersAPI.post(`/orders/${id}/complete`),
  
  // Get orders by status
  getByStatus: (status) => ordersAPI.get(`/orders/status/${status}`),
  
  // Get orders by customer
  getByCustomer: (customerId) => ordersAPI.get(`/orders/customer/${customerId}`),
};
