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

const Stocks = () => {
  const [stocks, setStocks] = useState([]);
  const [warehouses, setWarehouses] = useState([]);
  const [selectedWarehouse, setSelectedWarehouse] = useState('');
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  useEffect(() => {
    loadStocks();
  }, [selectedWarehouse]);

  const loadStocks = async () => {
    try {
      // const response = selectedWarehouse
      //   ? await stockService.getByWarehouse(selectedWarehouse)
      //   : await stockService.getAll();
      // setStocks(response.data);
      // Mock data
      setStocks([
        {
          id: 1,
          product: { code: 'PRD-001', name: 'Məhsul 1' },
          warehouse: { code: 'WH-001', name: 'Mərkəzi Anbar' },
          quantity: 150,
          availableQuantity: 120,
          reservedQuantity: 30,
          minStockLevel: 50,
          maxStockLevel: 500,
          location: 'A-1-2',
        },
      ]);
      setLoading(false);
    } catch (error) {
      toast({
        title: 'Xəta',
        description: 'Stoklar yüklənərkən xəta baş verdi',
        status: 'error',
        duration: 3000,
      });
      setLoading(false);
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
                  {stocks.map((stock) => (
                    <Tr key={stock.id}>
                      <Td>
                        <Box>
                          <strong>{stock.product?.code}</strong>
                          <br />
                          <small>{stock.product?.name}</small>
                        </Box>
                      </Td>
                      <Td>{stock.warehouse?.name}</Td>
                      <Td>{stock.quantity}</Td>
                      <Td>{stock.reservedQuantity}</Td>
                      <Td>{stock.availableQuantity}</Td>
                      <Td>{stock.minStockLevel}</Td>
                      <Td>{stock.location}</Td>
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
                  ))}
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
