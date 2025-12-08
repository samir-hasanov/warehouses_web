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
  Button,
  IconButton,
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
import { FiPlus, FiEdit } from 'react-icons/fi';
import MainLayout from '../components/layout/MainLayout';
import { priceService } from '../services/priceService';

const Prices = () => {
  const [prices, setPrices] = useState([]);
  const [filterProduct, setFilterProduct] = useState('');
  const [loading, setLoading] = useState(true);
  const { isOpen, onOpen, onClose } = useDisclosure();
  const toast = useToast();

  useEffect(() => {
    loadPrices();
  }, [filterProduct]);

  const loadPrices = async () => {
    try {
      // const response = filterProduct
      //   ? await priceService.getByProduct(filterProduct)
      //   : await priceService.getAll();
      // setPrices(response.data);
      // Mock data
      setPrices([
        {
          id: 1,
          productId: 1,
          productCode: 'PRD-001',
          productName: 'Məhsul 1',
          warehouseId: 1,
          warehouseName: 'Mərkəzi Anbar',
          priceType: 'SELLING',
          unitPrice: 25.5,
          currency: 'AZN',
          validFrom: '2024-01-01',
          validTo: null,
          isActive: true,
        },
      ]);
      setLoading(false);
    } catch (error) {
      toast({
        title: 'Xəta',
        description: 'Qiymətlər yüklənərkən xəta baş verdi',
        status: 'error',
        duration: 3000,
      });
      setLoading(false);
    }
  };

  return (
    <MainLayout>
      <Box>
        <HStack justify="space-between" mb={6}>
          <Heading size="lg">Qiymətlər</Heading>
          <HStack>
            <Select
              placeholder="Məhsul seçin"
              value={filterProduct}
              onChange={(e) => setFilterProduct(e.target.value)}
              maxW="200px"
            >
              {/* Məhsul siyahısı burada olacaq */}
            </Select>
            <Button leftIcon={<FiPlus />} colorScheme="blue" onClick={onOpen}>
              Yeni Qiymət
            </Button>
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
                    <Th>Növ</Th>
                    <Th>Qiymət</Th>
                    <Th>Valyuta</Th>
                    <Th>Başlanğıc</Th>
                    <Th>Bitmə</Th>
                    <Th>Status</Th>
                    <Th>Əməliyyatlar</Th>
                  </Tr>
                </Thead>
                <Tbody>
                  {prices.map((price) => (
                    <Tr key={price.id}>
                      <Td>
                        <Box>
                          <strong>{price.productCode}</strong>
                          <br />
                          <small>{price.productName}</small>
                        </Box>
                      </Td>
                      <Td>{price.warehouseName || 'Bütün anbarlar'}</Td>
                      <Td>
                        <Badge>{price.priceType}</Badge>
                      </Td>
                      <Td>{price.unitPrice.toFixed(2)}</Td>
                      <Td>{price.currency}</Td>
                      <Td>{new Date(price.validFrom).toLocaleDateString('az-AZ')}</Td>
                      <Td>
                        {price.validTo
                          ? new Date(price.validTo).toLocaleDateString('az-AZ')
                          : '-'}
                      </Td>
                      <Td>
                        <Badge colorScheme={price.isActive ? 'green' : 'red'}>
                          {price.isActive ? 'Aktiv' : 'Qeyri-aktiv'}
                        </Badge>
                      </Td>
                      <Td>
                        <IconButton
                          icon={<FiEdit />}
                          size="sm"
                          colorScheme="blue"
                          aria-label="Düzəlt"
                        />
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
            <ModalHeader>Yeni Qiymət</ModalHeader>
            <ModalCloseButton />
            <ModalBody pb={6}>
              <FormControl mb={4}>
                <FormLabel>Məhsul</FormLabel>
                <Select placeholder="Məhsul seçin">
                  {/* Məhsul siyahısı */}
                </Select>
              </FormControl>
              <FormControl mb={4}>
                <FormLabel>Qiymət Növü</FormLabel>
                <Select>
                  <option value="SELLING">Satış</option>
                  <option value="COST">Maya</option>
                  <option value="WHOLESALE">Topdan</option>
                  <option value="RETAIL">Pərakəndə</option>
                </Select>
              </FormControl>
              <FormControl mb={4}>
                <FormLabel>Qiymət</FormLabel>
                <Input type="number" placeholder="0.00" />
              </FormControl>
            </ModalBody>
          </ModalContent>
        </Modal>
      </Box>
    </MainLayout>
  );
};

export default Prices;
