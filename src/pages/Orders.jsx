import React, { useState, useEffect } from 'react';
import {
  Box,
  Button,
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
  TableContainer,
  Card,
  CardBody,
  Heading,
  HStack,
  Badge,
  IconButton,
  Select,
  Input,
  InputGroup,
  InputLeftElement,
  useDisclosure,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalCloseButton,
  useToast,
  Text,
  Spinner,
  Center,
  FormControl,
  FormLabel,
  Textarea,
  VStack,
  Divider,
} from '@chakra-ui/react';
import { FiPlus, FiEye, FiEdit, FiSearch, FiTrash2, FiX } from 'react-icons/fi';
import MainLayout from '../components/layout/MainLayout';
import { gatewayAPI } from '../config/axios';
import { warehouseService } from '../services/warehouseService';
import { productService } from '../services/productService';

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [filterStatus, setFilterStatus] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [warehouses, setWarehouses] = useState([]);
  const [products, setProducts] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  
  // Form state
  const [selectedWarehouseId, setSelectedWarehouseId] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [orderItems, setOrderItems] = useState([]);
  const [notes, setNotes] = useState('');
  
  // Order item form state
  const [selectedProductId, setSelectedProductId] = useState('');
  const [itemQuantity, setItemQuantity] = useState('');
  
  const { isOpen, onOpen, onClose } = useDisclosure();
  const toast = useToast();

  useEffect(() => {
    loadOrders();
    loadWarehouses();
    loadProducts();
  }, [filterStatus]);

  useEffect(() => {
    if (isOpen) {
      // Reset form when modal opens
      resetForm();
    }
  }, [isOpen]);

  const loadWarehouses = async () => {
    try {
      const response = await warehouseService.getAll();
      setWarehouses(response.data || []);
    } catch (error) {
      console.error('Anbarlar yüklənərkən xəta:', error);
    }
  };

  const loadProducts = async () => {
    try {
      const response = await productService.getAll();
      setProducts(response.data || []);
    } catch (error) {
      console.error('Məhsullar yüklənərkən xəta:', error);
    }
  };

  const resetForm = () => {
    setSelectedWarehouseId('');
    setCustomerName('');
    setCustomerEmail('');
    setCustomerPhone('');
    setDeliveryAddress('');
    setOrderItems([]);
    setNotes('');
    setSelectedProductId('');
    setItemQuantity('');
  };

  const addOrderItem = () => {
    if (!selectedProductId || !itemQuantity || Number(itemQuantity) <= 0) {
      toast({
        title: 'Xəta',
        description: 'Zəhmət olmasa məhsul və miqdar seçin',
        status: 'error',
        duration: 3000,
      });
      return;
    }

    const product = products.find(p => p.id === Number(selectedProductId));
    if (!product) {
      toast({
        title: 'Xəta',
        description: 'Məhsul tapılmadı',
        status: 'error',
        duration: 3000,
      });
      return;
    }

    // Check if product already exists in order items
    const existingItem = orderItems.find(item => item.productId === Number(selectedProductId));
    if (existingItem) {
      toast({
        title: 'Xəta',
        description: 'Bu məhsul artıq sifarişə əlavə edilib',
        status: 'error',
        duration: 3000,
      });
      return;
    }

    const newItem = {
      productId: Number(selectedProductId),
      quantity: Number(itemQuantity),
      productName: product.name,
      productCode: product.code,
      unit: product.unit,
    };

    setOrderItems([...orderItems, newItem]);
    setSelectedProductId('');
    setItemQuantity('');
  };

  const removeOrderItem = (index) => {
    setOrderItems(orderItems.filter((_, i) => i !== index));
  };

  const handleCreateOrder = async () => {
    if (!selectedWarehouseId) {
      toast({
        title: 'Xəta',
        description: 'Zəhmət olmasa anbar seçin',
        status: 'error',
        duration: 3000,
      });
      return;
    }

    if (orderItems.length === 0) {
      toast({
        title: 'Xəta',
        description: 'Zəhmət olmasa ən azı bir məhsul əlavə edin',
        status: 'error',
        duration: 3000,
      });
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        warehouseId: Number(selectedWarehouseId),
        customerName: customerName.trim() || null,
        customerEmail: customerEmail.trim() || null,
        customerPhone: customerPhone.trim() || null,
        deliveryAddress: deliveryAddress.trim() || null,
        orderItems: orderItems.map(item => ({
          productId: item.productId,
          quantity: item.quantity,
        })),
        currency: 'AZN',
        notes: notes.trim() || null,
      };

      const response = await gatewayAPI.post('/api/1.1/orders', payload);
      
      toast({
        title: 'Uğurlu! ✅',
        description: `Sifariş "${response.data.orderNumber || response.data.number}" uğurla yaradıldı`,
        status: 'success',
        duration: 3000,
      });

      onClose();
      resetForm();
      await loadOrders();
    } catch (error) {
      console.error('Sifariş yaradılarkən xəta:', error);
      const errorMessage = error.response?.data?.message || 
                          error.response?.data?.errors || 
                          'Sifariş yaradılarkən xəta baş verdi';
      toast({
        title: 'Xəta',
        description: typeof errorMessage === 'string' ? errorMessage : JSON.stringify(errorMessage),
        status: 'error',
        duration: 5000,
      });
    } finally {
      setSubmitting(false);
    }
  };

  const loadOrders = async () => {
    setLoading(true);
    try {
      let url = '/api/1.1/orders';
      const params = {};
      
      if (filterStatus) {
        params.status = filterStatus;
      }
      
      if (searchQuery.trim()) {
        params.q = searchQuery.trim();
      }

      const response = await gatewayAPI.get(url, { params });
      setOrders(response.data || []);
    } catch (error) {
      console.error('Sifarişlər yüklənərkən xəta:', error);
      setOrders([]);
      if (error.response?.status !== 404) {
        toast({
          title: 'Xəta',
          description: error.response?.data?.message || 'Sifarişlər yüklənərkən xəta baş verdi',
          status: 'error',
          duration: 3000,
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    loadOrders();
  };

  const getStatusColor = (status) => {
    const colors = {
      PENDING: 'yellow',
      CONFIRMED: 'blue',
      PROCESSING: 'orange',
      SHIPPED: 'purple',
      DELIVERED: 'green',
      COMPLETED: 'green',
      CANCELLED: 'red',
    };
    return colors[status] || 'gray';
  };

  const getStatusLabel = (status) => {
    const labels = {
      PENDING: 'Gözləyir',
      CONFIRMED: 'Təsdiqləndi',
      PROCESSING: 'İşlənir',
      SHIPPED: 'Göndərildi',
      DELIVERED: 'Çatdırıldı',
      COMPLETED: 'Tamamlandı',
      CANCELLED: 'Ləğv edildi',
    };
    return labels[status] || status;
  };

  const getPaymentStatusColor = (status) => {
    const colors = {
      PENDING: 'yellow',
      PARTIALLY_PAID: 'orange',
      PAID: 'green',
      FAILED: 'red',
      REFUNDED: 'gray',
    };
    return colors[status] || 'gray';
  };

  const getPaymentStatusLabel = (status) => {
    const labels = {
      PENDING: 'Gözləyir',
      PARTIALLY_PAID: 'Qismən ödənilib',
      PAID: 'Ödənilib',
      FAILED: 'Uğursuz',
      REFUNDED: 'Geri qaytarılıb',
    };
    return labels[status] || status;
  };

  return (
    <MainLayout>
      <Box>
        <Box mb={6}>
          <HStack justify="space-between" align="center" mb={4}>
          <Heading size="lg">Sifarişlər</Heading>
          </HStack>
          <HStack spacing={3} mb={4}>
            <InputGroup maxW="400px">
              <InputLeftElement pointerEvents="none" color="gray.400">
                <FiSearch />
              </InputLeftElement>
              <Input
                placeholder="Q Sifariş axtar..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyPress={(e) => {
                  if (e.key === 'Enter') {
                    handleSearch();
                  }
                }}
                bg="white"
              />
            </InputGroup>
            {searchQuery && (
              <Button
                size="md"
                variant="ghost"
                onClick={() => {
                  setSearchQuery('');
                  loadOrders();
                }}
              >
                Təmizlə
              </Button>
            )}
            <Select
              placeholder="Bütün statuslar"
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              maxW="200px"
              bg="white"
            >
              <option value="PENDING">Gözləyir</option>
              <option value="CONFIRMED">Təsdiqləndi</option>
              <option value="PROCESSING">İşlənir</option>
              <option value="SHIPPED">Göndərildi</option>
              <option value="DELIVERED">Çatdırıldı</option>
              <option value="COMPLETED">Tamamlandı</option>
              <option value="CANCELLED">Ləğv edildi</option>
            </Select>
            <Button leftIcon={<FiPlus />} colorScheme="blue" size="md" onClick={onOpen}>
              Yeni Sifariş
            </Button>
          </HStack>
        </Box>

        <Card>
          <CardBody>
            {loading ? (
              <Center py={8}>
                <Spinner size="xl" color="blue.500" />
              </Center>
            ) : orders.length === 0 ? (
              <Box textAlign="center" py={8}>
                <Text fontSize="lg" color="gray.500" mb={4}>
                  Hələ heç bir sifariş yoxdur
                </Text>
                <Button
                  leftIcon={<FiPlus />}
                  colorScheme="blue"
                  onClick={onOpen}
                >
                  İlk Sifarişi Yarat
                </Button>
              </Box>
            ) : (
            <TableContainer>
              <Table variant="simple">
                <Thead>
                  <Tr>
                    <Th>Sifariş №</Th>
                    <Th>Müştəri</Th>
                    <Th>Tarix</Th>
                    <Th>Status</Th>
                    <Th>Ödəniş</Th>
                    <Th>Məbləğ</Th>
                    <Th>Əməliyyatlar</Th>
                  </Tr>
                </Thead>
                <Tbody>
                  {orders.map((order) => (
                    <Tr key={order.id}>
                        <Td>
                          <Text fontWeight="semibold">
                            {order.orderNumber || order.number || `ORD-${order.id}`}
                          </Text>
                        </Td>
                        <Td>
                          {order.customerName || 
                           order.customer?.name || 
                           order.customerEmail || 
                           '-'}
                        </Td>
                        <Td>
                          {order.orderDate || order.createdAt
                            ? new Date(order.orderDate || order.createdAt).toLocaleDateString('az-AZ', {
                                year: 'numeric',
                                month: '2-digit',
                                day: '2-digit',
                              })
                            : '-'}
                        </Td>
                      <Td>
                          <Badge colorScheme={getStatusColor(order.status || order.orderStatus)}>
                            {getStatusLabel(order.status || order.orderStatus)}
                        </Badge>
                      </Td>
                      <Td>
                        <Badge colorScheme={getPaymentStatusColor(order.paymentStatus)}>
                            {getPaymentStatusLabel(order.paymentStatus)}
                        </Badge>
                      </Td>
                        <Td>
                          <Text fontWeight="semibold">
                            {order.totalAmount
                              ? `${Number(order.totalAmount).toLocaleString('az-AZ', {
                                  minimumFractionDigits: 2,
                                  maximumFractionDigits: 2,
                                })} AZN`
                              : '-'}
                          </Text>
                        </Td>
                      <Td>
                        <HStack spacing={2}>
                          <IconButton
                            icon={<FiEye />}
                            size="sm"
                              colorScheme="blue"
                              variant="ghost"
                            aria-label="Bax"
                          />
                          <IconButton
                            icon={<FiEdit />}
                            size="sm"
                            colorScheme="blue"
                              variant="ghost"
                            aria-label="Düzəlt"
                          />
                        </HStack>
                      </Td>
                    </Tr>
                  ))}
                </Tbody>
              </Table>
            </TableContainer>
            )}
          </CardBody>
        </Card>

        <Modal isOpen={isOpen} onClose={onClose} size="2xl" scrollBehavior="inside">
          <ModalOverlay />
          <ModalContent maxH="90vh">
            <ModalHeader>Yeni Sifariş</ModalHeader>
            <ModalCloseButton />
            <ModalBody pb={6}>
              <VStack spacing={4} align="stretch">
                {/* Anbar seçimi */}
                <FormControl isRequired>
                  <FormLabel>Anbar *</FormLabel>
                  <Select
                    placeholder="Anbar seçin"
                    value={selectedWarehouseId}
                    onChange={(e) => setSelectedWarehouseId(e.target.value)}
                    bg="white"
                  >
                    {warehouses.map((warehouse) => (
                      <option key={warehouse.id} value={warehouse.id}>
                        {warehouse.name} ({warehouse.code})
                      </option>
                    ))}
                  </Select>
                </FormControl>

                {/* Müştəri məlumatları */}
                <Box>
                  <Heading size="sm" mb={3} color="gray.700">
                    Müştəri Məlumatları
                  </Heading>
                  <HStack spacing={3} mb={3}>
                    <FormControl flex={1}>
                      <FormLabel>Ad</FormLabel>
                      <Input
                        placeholder="Müştəri adı"
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        bg="white"
                      />
                    </FormControl>
                    <FormControl flex={1}>
                      <FormLabel>Email</FormLabel>
                      <Input
                        type="email"
                        placeholder="email@example.com"
                        value={customerEmail}
                        onChange={(e) => setCustomerEmail(e.target.value)}
                        bg="white"
                      />
                    </FormControl>
                  </HStack>
                  <HStack spacing={3} mb={3}>
                    <FormControl flex={1}>
                      <FormLabel>Telefon</FormLabel>
                      <Input
                        type="tel"
                        placeholder="+994501234567"
                        value={customerPhone}
                        onChange={(e) => setCustomerPhone(e.target.value)}
                        bg="white"
                      />
                    </FormControl>
                    <FormControl flex={1}>
                      <FormLabel>Çatdırılma ünvanı</FormLabel>
                      <Input
                        placeholder="Ünvan"
                        value={deliveryAddress}
                        onChange={(e) => setDeliveryAddress(e.target.value)}
                        bg="white"
                      />
                    </FormControl>
                  </HStack>
                </Box>

                <Divider />

                {/* Sifariş məhsulları */}
                <Box>
                  <Heading size="sm" mb={3} color="gray.700">
                    Sifariş Məhsulları *
                  </Heading>
                  
                  {/* Məhsul əlavə et */}
                  <HStack spacing={2} mb={4}>
                    <FormControl flex={2}>
                      <Select
                        placeholder="Məhsul seçin"
                        value={selectedProductId}
                        onChange={(e) => setSelectedProductId(e.target.value)}
                        bg="white"
                      >
                        {products
                          .filter(p => !orderItems.find(item => item.productId === p.id))
                          .map((product) => (
                            <option key={product.id} value={product.id}>
                              {product.name} ({product.code}) - {product.unit}
                            </option>
                          ))}
                      </Select>
                    </FormControl>
                    <FormControl flex={1}>
                      <Input
                        type="number"
                        step="0.001"
                        min="0.001"
                        placeholder="Miqdar"
                        value={itemQuantity}
                        onChange={(e) => setItemQuantity(e.target.value)}
                        bg="white"
                      />
                    </FormControl>
                    <Button
                      colorScheme="green"
                      onClick={addOrderItem}
                      isDisabled={!selectedProductId || !itemQuantity}
                    >
                      Əlavə Et
                    </Button>
                  </HStack>

                  {/* Məhsul siyahısı */}
                  {orderItems.length > 0 ? (
                    <TableContainer>
                      <Table variant="simple" size="sm">
                        <Thead>
                          <Tr>
                            <Th>Məhsul</Th>
                            <Th>Miqdar</Th>
                            <Th>Vahid</Th>
                            <Th>Əməliyyat</Th>
                          </Tr>
                        </Thead>
                        <Tbody>
                          {orderItems.map((item, index) => (
                            <Tr key={index}>
                              <Td>
                                <Box>
                                  <Text fontWeight="semibold" fontSize="sm">
                                    {item.productName}
                                  </Text>
                                  <Text fontSize="xs" color="gray.500">
                                    {item.productCode}
                                  </Text>
                                </Box>
                              </Td>
                              <Td>{item.quantity}</Td>
                              <Td>{item.unit}</Td>
                              <Td>
                                <IconButton
                                  icon={<FiTrash2 />}
                                  size="sm"
                                  colorScheme="red"
                                  variant="ghost"
                                  aria-label="Sil"
                                  onClick={() => removeOrderItem(index)}
                                />
                              </Td>
                            </Tr>
                          ))}
                        </Tbody>
                      </Table>
                    </TableContainer>
                  ) : (
                    <Box textAlign="center" py={4} bg="gray.50" borderRadius="md">
                      <Text color="gray.500" fontSize="sm">
                        Hələ heç bir məhsul əlavə edilməyib
                      </Text>
                    </Box>
                  )}
                </Box>

                <Divider />

                {/* Qeydlər */}
                <FormControl>
                  <FormLabel>Qeydlər</FormLabel>
                  <Textarea
                    placeholder="Sifariş haqqında əlavə qeydlər..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    rows={3}
                    bg="white"
                  />
                </FormControl>
              </VStack>
            </ModalBody>
            <HStack justify="flex-end" p={4} borderTop="1px" borderColor="gray.200">
              <Button variant="ghost" mr={2} onClick={onClose} leftIcon={<FiX />}>
                Ləğv et
              </Button>
              <Button
                colorScheme="blue"
                onClick={handleCreateOrder}
                isLoading={submitting}
                leftIcon={<FiPlus />}
                isDisabled={!selectedWarehouseId || orderItems.length === 0}
              >
                Sifariş Yarat
              </Button>
            </HStack>
          </ModalContent>
        </Modal>
      </Box>
    </MainLayout>
  );
};

export default Orders;
