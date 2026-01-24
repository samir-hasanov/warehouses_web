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
  ModalFooter,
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
import { warehouseService } from '../services/warehouseService';

// Qiymət növlərinin Azərbaycan dilində tərcümələri
const PRICE_TYPE_LABELS = {
  'SELLING': 'Satış',
  'COST': 'Maya',
  'WHOLESALE': 'Topdan',
  'RETAIL': 'Pərakəndə',
};

const Prices = () => {
  const [prices, setPrices] = useState([]);
  const [products, setProducts] = useState([]);
  const [warehouses, setWarehouses] = useState([]);
  const [filterProduct, setFilterProduct] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const { isOpen, onOpen, onClose } = useDisclosure();
  const toast = useToast();
  
  // Form state - hər qiymət növü üçün ayrı sahə
  const [formData, setFormData] = useState({
    productId: '',
    warehouseId: '',
    costPrice: '', // Maya dəyəri
    wholesalePrice: '', // Topdan satış dəyəri
    retailPrice: '', // Pərakəndə satış dəyəri
    currency: 'AZN',
    validFrom: new Date().toISOString().slice(0, 16),
    validTo: '',
    isActive: true,
    notes: '',
  });

  useEffect(() => {
    loadProducts();
    loadWarehouses();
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

  const loadWarehouses = async () => {
    try {
      const response = await warehouseService.getAll();
      setWarehouses(response.data || []);
    } catch (error) {
      console.error('Anbarlar yüklənərkən xəta:', error);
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

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value === '' ? (name === 'warehouseId' ? '' : (name === 'validTo' ? '' : prev[name])) : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Ən azı bir qiymət dəyəri olmalıdır
    if (!formData.productId || (!formData.costPrice && !formData.wholesalePrice && !formData.retailPrice)) {
      toast({
        title: 'Xəta',
        description: 'Məhsul və ən azı bir qiymət dəyəri mütləqdir',
        status: 'error',
        duration: 3000,
      });
      return;
    }

    setSubmitting(true);
    try {
      const baseData = {
        productId: parseInt(formData.productId),
        warehouseId: formData.warehouseId ? parseInt(formData.warehouseId) : null,
        currency: formData.currency,
        validFrom: formData.validFrom ? new Date(formData.validFrom).toISOString() : new Date().toISOString(),
        validTo: formData.validTo ? new Date(formData.validTo).toISOString() : null,
        isActive: formData.isActive,
        notes: formData.notes || null,
      };

      const pricesToCreate = [];

      // Maya dəyəri əlavə et
      if (formData.costPrice && parseFloat(formData.costPrice) > 0) {
        pricesToCreate.push({
          ...baseData,
          priceType: 'COST',
          unitPrice: parseFloat(formData.costPrice),
        });
      }

      // Topdan satış dəyəri əlavə et
      if (formData.wholesalePrice && parseFloat(formData.wholesalePrice) > 0) {
        pricesToCreate.push({
          ...baseData,
          priceType: 'WHOLESALE',
          unitPrice: parseFloat(formData.wholesalePrice),
        });
      }

      // Pərakəndə satış dəyəri əlavə et
      if (formData.retailPrice && parseFloat(formData.retailPrice) > 0) {
        pricesToCreate.push({
          ...baseData,
          priceType: 'RETAIL',
          unitPrice: parseFloat(formData.retailPrice),
        });
      }

      // Bütün qiymətləri yarad
      const promises = pricesToCreate.map(priceData => priceService.create(priceData));
      await Promise.all(promises);
      
      toast({
        title: 'Uğurlu',
        description: `${pricesToCreate.length} qiymət uğurla əlavə edildi`,
        status: 'success',
        duration: 3000,
      });
      
      // Reset form
      resetForm();
      
      onClose();
      loadPrices();
    } catch (error) {
      console.error('Qiymət əlavə edilərkən xəta:', error);
      toast({
        title: 'Xəta',
        description: error.response?.data?.message || 'Qiymət əlavə edilərkən xəta baş verdi',
        status: 'error',
        duration: 3000,
      });
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setFormData({
      productId: '',
      warehouseId: '',
      costPrice: '',
      wholesalePrice: '',
      retailPrice: '',
      currency: 'AZN',
      validFrom: new Date().toISOString().slice(0, 16),
      validTo: '',
      isActive: true,
      notes: '',
    });
  };

  const handleModalClose = () => {
    resetForm();
    onClose();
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
                    {prices.map((price) => {
                      const product = products.find(p => p.id === price.productId);
                      return (
                      <Tr key={price.id}>
                        <Td>
                          <Box>
                            <strong>{product ? `${product.code} - ${product.name}` : (price.product?.code || price.productCode || `ID: ${price.productId}`)}</strong>
                            {product && (
                              <>
                            <br />
                                <small>{product.name}</small>
                              </>
                            )}
                          </Box>
                        </Td>
                        <Td>{price.warehouse?.name || price.warehouseName || 'Bütün anbarlar'}</Td>
                        <Td>
                          <Badge colorScheme={
                            price.priceType === 'COST' ? 'purple' :
                            price.priceType === 'SELLING' ? 'blue' :
                            price.priceType === 'WHOLESALE' ? 'green' :
                            price.priceType === 'RETAIL' ? 'orange' : 'gray'
                          }>
                            {PRICE_TYPE_LABELS[price.priceType] || price.priceType || price.type}
                          </Badge>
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
                      );
                    })}
                </Tbody>
              </Table>
            </TableContainer>
            )}
          </CardBody>
        </Card>

        <Modal isOpen={isOpen} onClose={handleModalClose} size="xl">
          <ModalOverlay />
          <ModalContent>
            <form onSubmit={handleSubmit}>
            <ModalHeader>Yeni Qiymət</ModalHeader>
            <ModalCloseButton />
            <ModalBody pb={6}>
                <FormControl mb={4} isRequired>
                <FormLabel>Məhsul</FormLabel>
                  <Select 
                    name="productId"
                    value={formData.productId}
                    onChange={handleInputChange}
                    placeholder="Məhsul seçin"
                    required
                  >
                  {products.map((product) => (
                    <option key={product.id} value={product.id}>
                      {product.code} - {product.name}
                    </option>
                  ))}
                </Select>
              </FormControl>

                <FormControl mb={4}>
                  <FormLabel>Anbar (İstəyə bağlı)</FormLabel>
                  <Select 
                    name="warehouseId"
                    value={formData.warehouseId}
                    onChange={handleInputChange}
                    placeholder="Bütün anbarlar üçün"
                  >
                    <option value="">Bütün anbarlar</option>
                    {warehouses.map((warehouse) => (
                      <option key={warehouse.id} value={warehouse.id}>
                        {warehouse.name}
                      </option>
                    ))}
                  </Select>
                </FormControl>

                <Box mb={4} p={4} bg="gray.50" borderRadius="md" border="1px" borderColor="gray.200">
                  <Text fontWeight="bold" mb={3} fontSize="md">Qiymət Növləri</Text>
                  
                  <FormControl mb={4}>
                    <FormLabel>
                      Maya Dəyəri (COST) <Text as="span" color="gray.500" fontSize="sm">- Məhsulun maya dəyəri</Text>
                    </FormLabel>
                    <Input 
                      type="number" 
                      name="costPrice"
                      value={formData.costPrice}
                      onChange={handleInputChange}
                      placeholder="0.00" 
                      step="0.01"
                      min="0"
                    />
                  </FormControl>

                  <FormControl mb={4}>
                    <FormLabel>
                      Topdan Satış Dəyəri (WHOLESALE) <Text as="span" color="gray.500" fontSize="sm">- Topdan satış üçün</Text>
                    </FormLabel>
                    <Input 
                      type="number" 
                      name="wholesalePrice"
                      value={formData.wholesalePrice}
                      onChange={handleInputChange}
                      placeholder="0.00" 
                      step="0.01"
                      min="0"
                    />
                  </FormControl>

                  <FormControl mb={4}>
                    <FormLabel>
                      Pərakəndə Satış Dəyəri (RETAIL) <Text as="span" color="gray.500" fontSize="sm">- Pərakəndə satış üçün</Text>
                    </FormLabel>
                    <Input 
                      type="number" 
                      name="retailPrice"
                      value={formData.retailPrice}
                      onChange={handleInputChange}
                      placeholder="0.00" 
                      step="0.01"
                      min="0"
                    />
                  </FormControl>

                  <Text fontSize="sm" color="gray.600" fontStyle="italic">
                    * Ən azı bir qiymət dəyəri daxil edilməlidir. Daxil edilən bütün qiymətlər yadda saxlanılacaq.
                  </Text>
                </Box>

              <FormControl mb={4}>
                  <FormLabel>Valyuta</FormLabel>
                  <Select 
                    name="currency"
                    value={formData.currency}
                    onChange={handleInputChange}
                  >
                    <option value="AZN">AZN</option>
                    <option value="USD">USD</option>
                    <option value="EUR">EUR</option>
                </Select>
              </FormControl>

                <FormControl mb={4}>
                  <FormLabel>Etibarlılıq Başlanğıcı</FormLabel>
                  <Input 
                    type="datetime-local" 
                    name="validFrom"
                    value={formData.validFrom}
                    onChange={handleInputChange}
                  />
                </FormControl>

                <FormControl mb={4}>
                  <FormLabel>Etibarlılıq Bitməsi (İstəyə bağlı)</FormLabel>
                  <Input 
                    type="datetime-local" 
                    name="validTo"
                    value={formData.validTo}
                    onChange={handleInputChange}
                  />
                </FormControl>

              <FormControl mb={4}>
                  <FormLabel>Qeydlər</FormLabel>
                  <Input 
                    type="text" 
                    name="notes"
                    value={formData.notes}
                    onChange={handleInputChange}
                    placeholder="Əlavə qeydlər"
                  />
              </FormControl>
            </ModalBody>
              <ModalFooter>
                <Button variant="ghost" mr={3} onClick={handleModalClose}>
                  Ləğv et
                </Button>
                <Button colorScheme="blue" type="submit" isLoading={submitting}>
                  Yadda saxla
                </Button>
              </ModalFooter>
            </form>
          </ModalContent>
        </Modal>
      </Box>
    </MainLayout>
  );
};

export default Prices;
