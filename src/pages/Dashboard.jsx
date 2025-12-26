import React, { useState, useEffect } from 'react';
import {
  Box,
  Grid,
  GridItem,
  Stat,
  StatLabel,
  StatNumber,
  StatHelpText,
  Card,
  CardBody,
  Heading,
  Text,
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
  TableContainer,
  Badge,
  HStack,
  Icon,
  Spinner,
  Center,
  useToast,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalCloseButton,
  useDisclosure,
  VStack,
  Divider,
} from '@chakra-ui/react';
import { FiPackage, FiBox, FiShoppingCart, FiAlertTriangle, FiTrendingDown } from 'react-icons/fi';
import MainLayout from '../components/layout/MainLayout';
import { warehouseService } from '../services/warehouseService';
import { productService } from '../services/productService';
import { stockService } from '../services/stockService';
import { gatewayAPI } from '../config/axios';

const Dashboard = () => {
  const [stats, setStats] = useState({
    warehouses: 0,
    products: 0,
    activeOrders: 0,
    lowStockItems: 0,
  });
  const [lowStockItems, setLowStockItems] = useState([]);
  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [warehouses, setWarehouses] = useState([]);
  const [products, setProducts] = useState([]);
  const [selectedWarehouse, setSelectedWarehouse] = useState(null);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const { isOpen: isWarehouseModalOpen, onOpen: onWarehouseModalOpen, onClose: onWarehouseModalClose } = useDisclosure();
  const { isOpen: isProductModalOpen, onOpen: onProductModalOpen, onClose: onProductModalClose } = useDisclosure();
  const toast = useToast();

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      // Paralel olaraq bütün məlumatları yüklə
      const [warehousesRes, productsRes, ordersRes, lowStockRes] = await Promise.allSettled([
        warehouseService.getAll(),
        productService.getAll(),
        gatewayAPI.get('/api/1.1/orders/status/PENDING').catch(() => ({ data: [] })),
        stockService.getLowStock(),
      ]);

      // Anbarlar
      const warehousesData = warehousesRes.status === 'fulfilled' 
        ? (warehousesRes.value?.data || [])
        : [];
      const warehousesCount = warehousesData.length;
      setWarehouses(warehousesData);

      // Məhsullar
      const productsData = productsRes.status === 'fulfilled'
        ? (productsRes.value?.data || [])
        : [];
      const productsCount = productsData.length;
      setProducts(productsData);

      // Aktiv sifarişlər
      const activeOrdersCount = ordersRes.status === 'fulfilled'
        ? (ordersRes.value?.data?.length || 0)
        : 0;

      // Aşağı stok
      const lowStockData = lowStockRes.status === 'fulfilled'
        ? (lowStockRes.value?.data || [])
        : [];
      const lowStockCount = lowStockData.length;

      setStats({
        warehouses: warehousesCount,
        products: productsCount,
        activeOrders: activeOrdersCount,
        lowStockItems: lowStockCount,
      });

      // Aşağı stok məhsulları (ilk 5-i)
      setLowStockItems(lowStockData.slice(0, 5));

      // Son sifarişlər (bütün sifarişlərdən ilk 5-i)
      try {
        const allOrdersRes = await gatewayAPI.get('/api/1.1/orders');
        const allOrders = allOrdersRes?.data || [];
        // Tarixə görə sırala (ən yeni üstə)
        const sortedOrders = allOrders
          .sort((a, b) => new Date(b.createdAt || b.orderDate) - new Date(a.createdAt || a.orderDate))
          .slice(0, 5);
        setRecentOrders(sortedOrders);
      } catch (error) {
        console.error('Sifarişlər yüklənərkən xəta:', error);
        setRecentOrders([]);
      }

    } catch (error) {
      console.error('Dashboard data yüklənərkən xəta:', error);
      toast({
        title: 'Xəta',
        description: 'Dashboard məlumatları yüklənərkən xəta baş verdi',
        status: 'error',
        duration: 3000,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleWarehouseClick = () => {
    // Bütün anbarları göstər
    setSelectedWarehouse(null);
    onWarehouseModalOpen();
  };

  const handleProductClick = () => {
    // Bütün məhsulları göstər
    setSelectedProduct(null);
    onProductModalOpen();
  };

  const statCards = [
    {
      label: 'Anbarlar',
      value: stats.warehouses,
      icon: FiBox,
      color: 'blue',
      bgGradient: 'linear(to-br, blue.400, blue.600)',
      onClick: handleWarehouseClick,
    },
    {
      label: 'Məhsullar',
      value: stats.products,
      icon: FiPackage,
      color: 'green',
      bgGradient: 'linear(to-br, green.400, green.600)',
      onClick: handleProductClick,
    },
    {
      label: 'Aktiv Sifarişlər',
      value: stats.activeOrders,
      icon: FiShoppingCart,
      color: 'orange',
      bgGradient: 'linear(to-br, orange.400, orange.600)',
    },
    {
      label: 'Aşağı Stok',
      value: stats.lowStockItems,
      icon: FiAlertTriangle,
      color: 'red',
      bgGradient: 'linear(to-br, red.400, red.600)',
    },
  ];

  const getOrderStatusColor = (status) => {
    const colors = {
      PENDING: 'yellow',
      PROCESSING: 'blue',
      COMPLETED: 'green',
      CANCELLED: 'red',
      SHIPPED: 'purple',
    };
    return colors[status] || 'gray';
  };

  const getOrderStatusLabel = (status) => {
    const labels = {
      PENDING: 'Gözləyir',
      PROCESSING: 'İşlənir',
      COMPLETED: 'Tamamlandı',
      CANCELLED: 'Ləğv edildi',
      SHIPPED: 'Göndərildi',
    };
    return labels[status] || status;
  };

  return (
    <MainLayout>
      <Box p={4}>
        <Heading mb={6} size="lg" color="gray.700">
          Dashboard
        </Heading>

        {loading ? (
          <Center py={12}>
            <Spinner size="xl" color="blue.500" />
          </Center>
        ) : (
          <>
            <Grid templateColumns={{ base: '1fr', md: 'repeat(2, 1fr)', lg: 'repeat(4, 1fr)' }} gap={6} mb={8}>
          {statCards.map((stat, index) => (
            <GridItem key={index}>
                  <Card
                    bgGradient={stat.bgGradient}
                    color="white"
                    boxShadow="lg"
                    _hover={{ transform: 'translateY(-4px)', transition: 'all 0.2s', cursor: stat.onClick ? 'pointer' : 'default' }}
                    onClick={stat.onClick}
                  >
                <CardBody>
                      <HStack justify="space-between" align="flex-start">
                        <Box>
                  <Stat>
                            <StatLabel color="whiteAlpha.800" fontSize="sm" fontWeight="medium">
                              {stat.label}
                            </StatLabel>
                            <StatNumber fontSize="3xl" fontWeight="bold" color="white">
                              {stat.value}
                            </StatNumber>
                  </Stat>
                        </Box>
                        <Icon
                          as={stat.icon}
                          boxSize={10}
                          color="whiteAlpha.800"
                        />
                      </HStack>
                </CardBody>
              </Card>
            </GridItem>
          ))}
        </Grid>

            <Grid templateColumns={{ base: '1fr', lg: 'repeat(2, 1fr)' }} gap={6}>
          <GridItem>
                <Card boxShadow="md" borderRadius="lg">
              <CardBody>
                    <HStack justify="space-between" mb={4}>
                      <Heading size="md" color="gray.700">
                  Aşağı Stok Xəbərdarlıqları
                </Heading>
                      {lowStockItems.length > 0 && (
                        <Badge colorScheme="red" fontSize="sm">
                          {lowStockItems.length}
                        </Badge>
                      )}
                    </HStack>
                    {lowStockItems.length === 0 ? (
                      <Box textAlign="center" py={8}>
                        <Icon as={FiTrendingDown} boxSize={12} color="green.400" mb={2} />
                        <Text color="gray.500" fontSize="sm">
                          Aşağı stok xəbərdarlığı yoxdur
                        </Text>
                      </Box>
                    ) : (
                <TableContainer>
                  <Table variant="simple" size="sm">
                    <Thead>
                      <Tr>
                        <Th>Məhsul</Th>
                        <Th>Anbar</Th>
                        <Th>Stok</Th>
                        <Th>Min. Səviyyə</Th>
                      </Tr>
                    </Thead>
                    <Tbody>
                            {lowStockItems.map((item) => (
                              <Tr key={item.id}>
                                <Td>
                                  <Box>
                                    <Text fontWeight="semibold" fontSize="sm">
                                      {item.product?.code || item.productCode}
                                    </Text>
                                    <Text fontSize="xs" color="gray.500">
                                      {item.product?.name || item.productName}
                                    </Text>
                                  </Box>
                                </Td>
                                <Td>{item.warehouse?.name || item.warehouseName}</Td>
                        <Td>
                                  <Badge colorScheme="red" fontSize="sm">
                                    {item.availableQuantity || item.quantity || 0}
                                  </Badge>
                        </Td>
                                <Td>{item.minStockLevel || item.minLevel || '-'}</Td>
                      </Tr>
                            ))}
                    </Tbody>
                  </Table>
                </TableContainer>
                    )}
              </CardBody>
            </Card>
          </GridItem>

          <GridItem>
                <Card boxShadow="md" borderRadius="lg">
              <CardBody>
                    <HStack justify="space-between" mb={4}>
                      <Heading size="md" color="gray.700">
                  Son Sifarişlər
                </Heading>
                      {recentOrders.length > 0 && (
                        <Badge colorScheme="blue" fontSize="sm">
                          {recentOrders.length}
                        </Badge>
                      )}
                    </HStack>
                    {recentOrders.length === 0 ? (
                      <Box textAlign="center" py={8}>
                        <Icon as={FiShoppingCart} boxSize={12} color="gray.400" mb={2} />
                        <Text color="gray.500" fontSize="sm">
                          Hələ heç bir sifariş yoxdur
                        </Text>
                      </Box>
                    ) : (
                <TableContainer>
                  <Table variant="simple" size="sm">
                    <Thead>
                      <Tr>
                        <Th>Sifariş №</Th>
                        <Th>Müştəri</Th>
                        <Th>Status</Th>
                        <Th>Məbləğ</Th>
                      </Tr>
                    </Thead>
                    <Tbody>
                            {recentOrders.map((order) => (
                              <Tr key={order.id}>
                                <Td>
                                  <Text fontWeight="semibold" fontSize="sm">
                                    {order.orderNumber || order.number || `ORD-${order.id}`}
                                  </Text>
                                </Td>
                                <Td>
                                  <Text fontSize="sm">
                                    {order.customerName || order.customer?.name || order.customerEmail || '-'}
                                  </Text>
                                </Td>
                        <Td>
                                  <Badge
                                    colorScheme={getOrderStatusColor(order.status)}
                                    fontSize="xs"
                                  >
                                    {getOrderStatusLabel(order.status)}
                                  </Badge>
                                </Td>
                                <Td>
                                  <Text fontWeight="semibold" fontSize="sm">
                                    {order.totalAmount
                                      ? `${Number(order.totalAmount).toLocaleString('az-AZ')} AZN`
                                      : '-'}
                                  </Text>
                        </Td>
                      </Tr>
                            ))}
                    </Tbody>
                  </Table>
                </TableContainer>
                    )}
              </CardBody>
            </Card>
          </GridItem>
        </Grid>
          </>
        )}
      </Box>

      {/* Anbarlar Modal */}
      <Modal isOpen={isWarehouseModalOpen} onClose={onWarehouseModalClose} size="xl">
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>Anbarlar ({warehouses.length})</ModalHeader>
          <ModalCloseButton />
          <ModalBody pb={6}>
            {warehouses.length === 0 ? (
              <Text color="gray.500" textAlign="center" py={4}>
                Anbar tapılmadı
              </Text>
            ) : (
              <TableContainer>
                <Table variant="simple" size="sm">
                  <Thead>
                    <Tr>
                      <Th>Kod</Th>
                      <Th>Ad</Th>
                      <Th>Şəhər</Th>
                      <Th>Ölkə</Th>
                      <Th>Status</Th>
                    </Tr>
                  </Thead>
                  <Tbody>
                    {warehouses.map((warehouse) => (
                      <Tr key={warehouse.id}>
                        <Td>
                          <Text fontWeight="semibold">{warehouse.code}</Text>
                        </Td>
                        <Td>{warehouse.name}</Td>
                        <Td>{warehouse.city || '-'}</Td>
                        <Td>{warehouse.country || '-'}</Td>
                        <Td>
                          <Badge colorScheme={warehouse.isActive ? 'green' : 'red'}>
                            {warehouse.isActive ? 'Aktiv' : 'Deaktiv'}
                          </Badge>
                        </Td>
                      </Tr>
                    ))}
                  </Tbody>
                </Table>
              </TableContainer>
            )}
          </ModalBody>
        </ModalContent>
      </Modal>

      {/* Məhsullar Modal */}
      <Modal isOpen={isProductModalOpen} onClose={onProductModalClose} size="xl">
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>Məhsullar ({products.length})</ModalHeader>
          <ModalCloseButton />
          <ModalBody pb={6}>
            {products.length === 0 ? (
              <Text color="gray.500" textAlign="center" py={4}>
                Məhsul tapılmadı
              </Text>
            ) : (
              <TableContainer>
                <Table variant="simple" size="sm">
                  <Thead>
                    <Tr>
                      <Th>Kod</Th>
                      <Th>Ad</Th>
                      <Th>Brend</Th>
                      <Th>Kateqoriya</Th>
                      <Th>Vahid</Th>
                      <Th>Status</Th>
                    </Tr>
                  </Thead>
                  <Tbody>
                    {products.map((product) => (
                      <Tr key={product.id}>
                        <Td>
                          <Text fontWeight="semibold">{product.code}</Text>
                        </Td>
                        <Td>{product.name}</Td>
                        <Td>{product.brand?.name || product.brandName || '-'}</Td>
                        <Td>{product.category?.name || product.categoryName || '-'}</Td>
                        <Td>{product.unit || '-'}</Td>
                        <Td>
                          <Badge colorScheme={product.isActive ? 'green' : 'red'}>
                            {product.isActive ? 'Aktiv' : 'Deaktiv'}
                          </Badge>
                        </Td>
                      </Tr>
                    ))}
                  </Tbody>
                </Table>
              </TableContainer>
            )}
          </ModalBody>
        </ModalContent>
      </Modal>
    </MainLayout>
  );
};

export default Dashboard;
