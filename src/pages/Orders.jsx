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
  useDisclosure,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalCloseButton,
  useToast,
} from '@chakra-ui/react';
import { FiPlus, FiEye, FiEdit } from 'react-icons/fi';
import MainLayout from '../components/layout/MainLayout';
import { orderService } from '../services/orderService';

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [filterStatus, setFilterStatus] = useState('');
  const [loading, setLoading] = useState(true);
  const { isOpen, onOpen, onClose } = useDisclosure();
  const toast = useToast();

  useEffect(() => {
    loadOrders();
  }, [filterStatus]);

  const loadOrders = async () => {
    try {
      // const response = filterStatus
      //   ? await orderService.getByStatus(filterStatus)
      //   : await orderService.getAll();
      // setOrders(response.data);
      // Mock data
      setOrders([
        {
          id: 1,
          orderNumber: 'ORD-001',
          orderStatus: 'PENDING',
          paymentStatus: 'PENDING',
          customerName: 'Müştəri A',
          totalAmount: 1250.00,
          orderDate: '2024-01-15',
        },
      ]);
      setLoading(false);
    } catch (error) {
      toast({
        title: 'Xəta',
        description: 'Sifarişlər yüklənərkən xəta baş verdi',
        status: 'error',
        duration: 3000,
      });
      setLoading(false);
    }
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

  return (
    <MainLayout>
      <Box>
        <HStack justify="space-between" mb={6}>
          <Heading size="lg">Sifarişlər</Heading>
          <HStack>
            <Select
              placeholder="Bütün statuslar"
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              maxW="200px"
            >
              <option value="PENDING">Pending</option>
              <option value="CONFIRMED">Confirmed</option>
              <option value="PROCESSING">Processing</option>
              <option value="SHIPPED">Shipped</option>
              <option value="DELIVERED">Delivered</option>
            </Select>
            <Button leftIcon={<FiPlus />} colorScheme="blue" onClick={onOpen}>
              Yeni Sifariş
            </Button>
          </HStack>
        </HStack>

        <Card>
          <CardBody>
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
                      <Td>{order.orderNumber}</Td>
                      <Td>{order.customerName}</Td>
                      <Td>{new Date(order.orderDate).toLocaleDateString('az-AZ')}</Td>
                      <Td>
                        <Badge colorScheme={getStatusColor(order.orderStatus)}>
                          {order.orderStatus}
                        </Badge>
                      </Td>
                      <Td>
                        <Badge colorScheme={getPaymentStatusColor(order.paymentStatus)}>
                          {order.paymentStatus}
                        </Badge>
                      </Td>
                      <Td>{order.totalAmount.toFixed(2)} AZN</Td>
                      <Td>
                        <HStack spacing={2}>
                          <IconButton
                            icon={<FiEye />}
                            size="sm"
                            aria-label="Bax"
                          />
                          <IconButton
                            icon={<FiEdit />}
                            size="sm"
                            colorScheme="blue"
                            aria-label="Düzəlt"
                          />
                        </HStack>
                      </Td>
                    </Tr>
                  ))}
                </Tbody>
              </Table>
            </TableContainer>
          </CardBody>
        </Card>

        <Modal isOpen={isOpen} onClose={onClose} size="xl">
          <ModalOverlay />
          <ModalContent>
            <ModalHeader>Yeni Sifariş</ModalHeader>
            <ModalCloseButton />
            <ModalBody pb={6}>
              {/* Sifariş formu burada olacaq */}
            </ModalBody>
          </ModalContent>
        </Modal>
      </Box>
    </MainLayout>
  );
};

export default Orders;
