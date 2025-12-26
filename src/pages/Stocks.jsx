import React, { useState, useEffect } from 'react';
import {
  Box,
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
  Select,
  InputGroup,
  InputLeftElement,
  Input,
  useToast,
} from '@chakra-ui/react';
import { FiSearch, FiAlertTriangle } from 'react-icons/fi';
import MainLayout from '../components/layout/MainLayout';
import { stockService } from '../services/stockService';
import { warehouseService } from '../services/warehouseService';

const Stocks = () => {
  const [stocks, setStocks] = useState([]);
  const [warehouses, setWarehouses] = useState([]);
  const [selectedWarehouse, setSelectedWarehouse] = useState('');
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  useEffect(() => {
    loadWarehouses();
    loadStocks();
  }, [selectedWarehouse]);

  const loadWarehouses = async () => {
    try {
      const response = await warehouseService.getAll();
      setWarehouses(response.data || []);
    } catch (error) {
      console.error('Anbarlar yüklənərkən xəta:', error);
    }
  };

  const loadStocks = async () => {
    try {
      setLoading(true);
      const response = selectedWarehouse
        ? await stockService.getByWarehouse(selectedWarehouse)
        : await stockService.getAll();
      setStocks(response.data || []);
      setLoading(false);
    } catch (error) {
      console.error('Stoklar yüklənərkən xəta:', error);
      toast({
        title: 'Xəta',
        description: error.response?.data?.message || 'Stoklar yüklənərkən xəta baş verdi',
        status: 'error',
        duration: 3000,
      });
      setLoading(false);
      setStocks([]);
    }
  };

  const isLowStock = (stock) => {
    return stock.quantity < stock.minStockLevel;
  };

  return (
    <MainLayout>
      <Box>
        <HStack justify="space-between" mb={6}>
          <Heading size="lg">Stoklar</Heading>
          <HStack>
            <Select
              placeholder="Bütün anbarlar"
              value={selectedWarehouse}
              onChange={(e) => setSelectedWarehouse(e.target.value)}
              maxW="200px"
            >
              {warehouses.map((wh) => (
                <option key={wh.id} value={wh.id}>
                  {wh.name}
                </option>
              ))}
            </Select>
          </HStack>
        </HStack>

        <Card>
          <CardBody>
            <TableContainer>
              <Table variant="simple">
                <Thead>
                  <Tr>
                    <Th>Məhsul</Th>
                    <Th>Anbar</Th>
                    <Th>Mövcud</Th>
                    <Th>Rezerv</Th>
                    <Th>Əlçatan</Th>
                    <Th>Min. Səviyyə</Th>
                    <Th>Yerləşmə</Th>
                    <Th>Status</Th>
                  </Tr>
                </Thead>
                <Tbody>
                  {loading ? (
                    <Tr>
                      <Td colSpan={8} textAlign="center" py={8}>
                        Yüklənir...
                      </Td>
                    </Tr>
                  ) : stocks.length === 0 ? (
                    <Tr>
                      <Td colSpan={8} textAlign="center" py={8}>
                        Stok məlumatı tapılmadı
                      </Td>
                    </Tr>
                  ) : (
                    stocks.map((stock) => (
                      <Tr key={stock.id}>
                        <Td>
                          <Box>
                            <strong>{stock.product?.code || stock.productCode}</strong>
                            <br />
                            <small>{stock.product?.name || stock.productName}</small>
                          </Box>
                        </Td>
                        <Td>{stock.warehouse?.name || stock.warehouseName}</Td>
                        <Td>{stock.quantity || stock.currentQuantity || 0}</Td>
                        <Td>{stock.reservedQuantity || 0}</Td>
                        <Td>{stock.availableQuantity || stock.quantity || 0}</Td>
                        <Td>{stock.minStockLevel || stock.minLevel || '-'}</Td>
                        <Td>{stock.location || '-'}</Td>
                        <Td>
                          {isLowStock(stock) ? (
                            <Badge colorScheme="red" leftIcon={<FiAlertTriangle />}>
                              Aşağı Stok
                            </Badge>
                          ) : (
                            <Badge colorScheme="green">Normal</Badge>
                          )}
                        </Td>
                      </Tr>
                    ))
                  )}
                </Tbody>
              </Table>
            </TableContainer>
          </CardBody>
        </Card>
      </Box>
    </MainLayout>
  );
};

export default Stocks;
