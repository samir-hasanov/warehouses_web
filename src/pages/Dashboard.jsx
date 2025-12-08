import React, { useState, useEffect } from 'react';
import {
  Box,
  Grid,
  GridItem,
  Stat,
  StatLabel,
  StatNumber,
  StatHelpText,
  StatArrow,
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
} from '@chakra-ui/react';
import { FiPackage, FiBox, FiShoppingCart, FiTrendingUp } from 'react-icons/fi';
import MainLayout from '../components/layout/MainLayout';
import { warehouseService } from '../services/warehouseService';
import { productService } from '../services/productService';
import { orderService } from '../services/orderService';
import { stockService } from '../services/stockService';

const Dashboard = () => {
  const [stats, setStats] = useState({
    warehouses: 0,
    products: 0,
    orders: 0,
    lowStockItems: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      // Burada real API çağırışları olacaq
      // Müvəqqəti olaraq mock data
      setStats({
        warehouses: 5,
        products: 150,
        orders: 23,
        lowStockItems: 8,
      });
      setLoading(false);
    } catch (error) {
      console.error('Dashboard data yüklənərkən xəta:', error);
      setLoading(false);
    }
  };

  const statCards = [
    {
      label: 'Anbarlar',
      value: stats.warehouses,
      icon: FiBox,
      color: 'blue',
    },
    {
      label: 'Məhsullar',
      value: stats.products,
      icon: FiPackage,
      color: 'green',
    },
    {
      label: 'Aktiv Sifarişlər',
      value: stats.orders,
      icon: FiShoppingCart,
      color: 'orange',
    },
    {
      label: 'Aşağı Stok',
      value: stats.lowStockItems,
      icon: FiTrendingUp,
      color: 'red',
    },
  ];

  return (
    <MainLayout>
      <Box>
        <Heading mb={6} size="lg">
          Dashboard
        </Heading>

        <Grid templateColumns="repeat(4, 1fr)" gap={6} mb={8}>
          {statCards.map((stat, index) => (
            <GridItem key={index}>
              <Card>
                <CardBody>
                  <Stat>
                    <StatLabel>{stat.label}</StatLabel>
                    <StatNumber>{stat.value}</StatNumber>
                    <StatHelpText>
                      <StatArrow type="increase" />
                      Son 30 gün
                    </StatHelpText>
                  </Stat>
                </CardBody>
              </Card>
            </GridItem>
          ))}
        </Grid>

        <Grid templateColumns="repeat(2, 1fr)" gap={6}>
          <GridItem>
            <Card>
              <CardBody>
                <Heading size="md" mb={4}>
                  Aşağı Stok Xəbərdarlıqları
                </Heading>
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
                      <Tr>
                        <Td>Məhsul 1</Td>
                        <Td>Anbar A</Td>
                        <Td>
                          <Badge colorScheme="red">5</Badge>
                        </Td>
                        <Td>10</Td>
                      </Tr>
                    </Tbody>
                  </Table>
                </TableContainer>
              </CardBody>
            </Card>
          </GridItem>

          <GridItem>
            <Card>
              <CardBody>
                <Heading size="md" mb={4}>
                  Son Sifarişlər
                </Heading>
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
                      <Tr>
                        <Td>ORD-001</Td>
                        <Td>Müştəri A</Td>
                        <Td>
                          <Badge colorScheme="blue">Pending</Badge>
                        </Td>
                        <Td>1,250 AZN</Td>
                      </Tr>
                    </Tbody>
                  </Table>
                </TableContainer>
              </CardBody>
            </Card>
          </GridItem>
        </Grid>
      </Box>
    </MainLayout>
  );
};

export default Dashboard;
