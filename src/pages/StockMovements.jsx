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
  FormControl,
  FormLabel,
  Input,
  useToast,
} from '@chakra-ui/react';
import { FiPlus, FiEye, FiCheck, FiX } from 'react-icons/fi';
import MainLayout from '../components/layout/MainLayout';
import { stockMovementService } from '../services/stockMovementService';

const StockMovements = () => {
  const [movements, setMovements] = useState([]);
  const [filterType, setFilterType] = useState('');
  const [loading, setLoading] = useState(true);
  const { isOpen, onOpen, onClose } = useDisclosure();
  const toast = useToast();

  useEffect(() => {
    loadMovements();
  }, [filterType]);

  const loadMovements = async () => {
    try {
      // const response = await stockMovementService.getAll({ type: filterType });
      // setMovements(response.data);
      // Mock data
      setMovements([
        {
          id: 1,
          movementNumber: 'MOV-001',
          movementType: 'STOCK_IN',
          status: 'PENDING',
          sourceWarehouse: null,
          targetWarehouse: { name: 'Mərkəzi Anbar' },
          movementDate: '2024-01-15',
        },
      ]);
      setLoading(false);
    } catch (error) {
      toast({
        title: 'Xəta',
        description: 'Hərəkətlər yüklənərkən xəta baş verdi',
        status: 'error',
        duration: 3000,
      });
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      PENDING: 'yellow',
      APPROVED: 'blue',
      IN_PROGRESS: 'orange',
      COMPLETED: 'green',
      CANCELLED: 'red',
      FAILED: 'red',
    };
    return colors[status] || 'gray';
  };

  const getTypeLabel = (type) => {
    const labels = {
      STOCK_IN: 'Stok Girişi',
      STOCK_OUT: 'Stok Çıxışı',
      TRANSFER: 'Transfer',
    };
    return labels[type] || type;
  };

  return (
    <MainLayout>
      <Box>
        <HStack justify="space-between" mb={6}>
          <Heading size="lg">Stok Hərəkətləri</Heading>
          <HStack>
            <Select
              placeholder="Bütün növlər"
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              maxW="200px"
            >
              <option value="STOCK_IN">Stok Girişi</option>
              <option value="STOCK_OUT">Stok Çıxışı</option>
              <option value="TRANSFER">Transfer</option>
            </Select>
            <Button leftIcon={<FiPlus />} colorScheme="blue" onClick={onOpen}>
              Yeni Hərəkət
            </Button>
          </HStack>
        </HStack>

        <Card>
          <CardBody>
            <TableContainer>
              <Table variant="simple">
                <Thead>
                  <Tr>
                    <Th>Hərəkət №</Th>
                    <Th>Növ</Th>
                    <Th>Mənbə Anbar</Th>
                    <Th>Hədəf Anbar</Th>
                    <Th>Tarix</Th>
                    <Th>Status</Th>
                    <Th>Əməliyyatlar</Th>
                  </Tr>
                </Thead>
                <Tbody>
                  {movements.map((movement) => (
                    <Tr key={movement.id}>
                      <Td>{movement.movementNumber}</Td>
                      <Td>{getTypeLabel(movement.movementType)}</Td>
                      <Td>{movement.sourceWarehouse?.name || '-'}</Td>
                      <Td>{movement.targetWarehouse?.name || '-'}</Td>
                      <Td>{new Date(movement.movementDate).toLocaleDateString('az-AZ')}</Td>
                      <Td>
                        <Badge colorScheme={getStatusColor(movement.status)}>
                          {movement.status}
                        </Badge>
                      </Td>
                      <Td>
                        <HStack spacing={2}>
                          <IconButton
                            icon={<FiEye />}
                            size="sm"
                            aria-label="Bax"
                          />
                          {movement.status === 'PENDING' && (
                            <>
                              <IconButton
                                icon={<FiCheck />}
                                size="sm"
                                colorScheme="green"
                                aria-label="Təsdiqlə"
                              />
                              <IconButton
                                icon={<FiX />}
                                size="sm"
                                colorScheme="red"
                                aria-label="Ləğv et"
                              />
                            </>
                          )}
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
            <ModalHeader>Yeni Stok Hərəkəti</ModalHeader>
            <ModalCloseButton />
            <ModalBody pb={6}>
              <FormControl mb={4}>
                <FormLabel>Hərəkət Növü</FormLabel>
                <Select placeholder="Seçin">
                  <option value="STOCK_IN">Stok Girişi</option>
                  <option value="STOCK_OUT">Stok Çıxışı</option>
                  <option value="TRANSFER">Transfer</option>
                </Select>
              </FormControl>
              <FormControl mb={4}>
                <FormLabel>Tarix</FormLabel>
                <Input type="datetime-local" />
              </FormControl>
            </ModalBody>
          </ModalContent>
        </Modal>
      </Box>
    </MainLayout>
  );
};

export default StockMovements;
