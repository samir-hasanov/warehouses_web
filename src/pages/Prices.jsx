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
  Text,
  Spinner,
  Center,
} from '@chakra-ui/react';
import { FiPlus, FiEdit } from 'react-icons/fi';
import MainLayout from '../components/layout/MainLayout';
import { priceService } from '../services/priceService';
import { productService } from '../services/productService';

const Prices = () => {
  const [prices, setPrices] = useState([]);
  const [products, setProducts] = useState([]);
  const [filterProduct, setFilterProduct] = useState('');
  const [loading, setLoading] = useState(true);
  const { isOpen, onOpen, onClose } = useDisclosure();
  const toast = useToast();

  useEffect(() => {
    loadProducts();
    loadPrices();
  }, [filterProduct]);

  const loadProducts = async () => {
    try {
      const response = await productService.getAll();
      setProducts(response.data || []);
    } catch (error) {
      console.error('Məhsullar yüklənərkən xəta:', error);
    }
  };

  const loadPrices = async () => {
    setLoading(true);
    try {
      const response = filterProduct
        ? await priceService.getByProduct(filterProduct)
        : await priceService.getAll();
      setPrices(response.data || []);
    } catch (error) {
      console.error('Qiymətlər yüklənərkən xəta:', error);
      setPrices([]);
      // 404 xətası zamanı toast göstərmə (məlumat yoxdur, xəta deyil)
      if (error.response?.status !== 404) {
      toast({
        title: 'Xəta',
        description: error.response?.data?.message || 'Qiymətlər yüklənərkən xəta baş verdi',
        status: 'error',
        duration: 3000,
      });
      }
    } finally {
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
              {products.map((product) => (
                <option key={product.id} value={product.id}>
                  {product.code} - {product.name}
                </option>
              ))}
            </Select>
            <Button leftIcon={<FiPlus />} colorScheme="blue" onClick={onOpen}>
              Yeni Qiymət
            </Button>
          </HStack>
        </HStack>

        <Card>
          <CardBody>
            {loading ? (
              <Center py={8}>
                <Spinner size="xl" color="blue.500" />
              </Center>
            ) : prices.length === 0 ? (
              <Box textAlign="center" py={8}>
                <Text fontSize="lg" color="gray.500" mb={4}>
                  Qiymət məlumatı tapılmadı
                </Text>
                <Button
                  leftIcon={<FiPlus />}
                  colorScheme="blue"
                  onClick={onOpen}
                >
                  İlk Qiyməti Əlavə Et
                </Button>
              </Box>
            ) : (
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
                            <strong>{price.product?.code || price.productCode}</strong>
                            <br />
                            <small>{price.product?.name || price.productName}</small>
                          </Box>
                        </Td>
                        <Td>{price.warehouse?.name || price.warehouseName || 'Bütün anbarlar'}</Td>
                        <Td>
                          <Badge>{price.priceType || price.type}</Badge>
                        </Td>
                        <Td>{(price.unitPrice || price.price || 0).toFixed(2)}</Td>
                        <Td>{price.currency || 'AZN'}</Td>
                        <Td>
                          {price.validFrom || price.startDate
                            ? new Date(price.validFrom || price.startDate).toLocaleDateString('az-AZ')
                            : '-'}
                        </Td>
                        <Td>
                          {price.validTo || price.endDate
                            ? new Date(price.validTo || price.endDate).toLocaleDateString('az-AZ')
                            : '-'}
                        </Td>
                        <Td>
                          <Badge colorScheme={price.isActive !== false ? 'green' : 'red'}>
                            {price.isActive !== false ? 'Aktiv' : 'Qeyri-aktiv'}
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
            )}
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
                  {products.map((product) => (
                    <option key={product.id} value={product.id}>
                      {product.code} - {product.name}
                    </option>
                  ))}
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
