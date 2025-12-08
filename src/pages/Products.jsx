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
  FormControl,
  FormLabel,
  Textarea,
  Select,
  useToast,
  Text,
  Spinner,
  Center,
} from '@chakra-ui/react';
import { FiPlus, FiEdit, FiTrash2, FiSearch } from 'react-icons/fi';
import MainLayout from '../components/layout/MainLayout';
import { productService } from '../services/productService';
import { warehouseService } from '../services/warehouseService';
import { categoryService } from '../services/categoryService';
import { brandService } from '../services/brandService';

const Products = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProduct, setSelectedProduct] = useState(null);

  // Form state
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [unit, setUnit] = useState('ədəd');

  const [warehouses, setWarehouses] = useState([]);
  const [selectedWarehouseId, setSelectedWarehouseId] = useState('');
  const [initialQuantity, setInitialQuantity] = useState('');

  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState('');
  const [selectedBrandId, setSelectedBrandId] = useState('');
  const [categorySearchQuery, setCategorySearchQuery] = useState('');
  const [brandSearchQuery, setBrandSearchQuery] = useState('');

  const { isOpen, onOpen, onClose } = useDisclosure();
  const toast = useToast();

  useEffect(() => {
    loadProducts();
    loadWarehouses();
    loadCategories();
    loadBrands();
  }, []);

  useEffect(() => {
    if (selectedProduct && isOpen) {
      // Edit mode
      setCode(selectedProduct.code || '');
      setName(selectedProduct.name || '');
      setDescription(selectedProduct.description || '');
      setUnit(selectedProduct.unit || 'ədəd');
      if (selectedProduct.category?.id) {
        setSelectedCategoryId(String(selectedProduct.category.id));
      }
      if (selectedProduct.brand?.id) {
        setSelectedBrandId(String(selectedProduct.brand.id));
      }
      setSelectedWarehouseId('');
      setInitialQuantity('');
    } else if (!selectedProduct && isOpen) {
      // Create mode - reset form
      setCode('');
      setName('');
      setDescription('');
      setUnit('ədəd');
      setSelectedCategoryId('');
      setSelectedBrandId('');
      setSelectedWarehouseId('');
      setInitialQuantity('');
    }
  }, [selectedProduct, isOpen]);

  const loadProducts = async () => {
    setLoading(true);
    try {
      const response = await productService.getAll();
      setProducts(response.data || []);
    } catch (error) {
      console.error('Məhsullar yüklənərkən xəta:', error);
      // Backend hazır deyilsə, boş siyahı göstər
      setProducts([]);
      if (error.response?.status !== 404) {
        toast({
          title: 'Xəta',
          description: error.response?.data?.message || 'Məhsullar yüklənərkən xəta baş verdi',
          status: 'error',
          duration: 3000,
        });
      }
    } finally {
      setLoading(false);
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

  const loadCategories = async () => {
    try {
      const response = await categoryService.getAll();
      setCategories(response.data || []);
    } catch (error) {
      console.error('Kateqoriyalar yüklənərkən xəta:', error);
      // Backend hazır deyilsə, boş siyahı
      setCategories([]);
    }
  };

  const loadBrands = async () => {
    try {
      const response = await brandService.getAll();
      setBrands(response.data || []);
    } catch (error) {
      console.error('Brendlər yüklənərkən xəta:', error);
      // Backend hazır deyilsə, boş siyahı
      setBrands([]);
    }
  };

  const handleCategorySearch = async (query) => {
    setCategorySearchQuery(query);
    if (query.trim().length >= 2) {
      try {
        const response = await categoryService.search(query);
        setCategories(response.data || []);
      } catch (error) {
        console.error('Kateqoriya axtarışı xətası:', error);
      }
    } else if (query.trim().length === 0) {
      loadCategories();
    }
  };

  const handleBrandSearch = async (query) => {
    setBrandSearchQuery(query);
    if (query.trim().length >= 2) {
      try {
        const response = await brandService.search(query);
        setBrands(response.data || []);
      } catch (error) {
        console.error('Brend axtarışı xətası:', error);
      }
    } else if (query.trim().length === 0) {
      loadBrands();
    }
  };

  const handleSearch = async () => {
    if (searchQuery.trim()) {
      try {
        const response = await productService.search(searchQuery);
        setProducts(response.data || []);
      } catch (error) {
        toast({
          title: 'Xəta',
          description: 'Axtarış zamanı xəta baş verdi',
          status: 'error',
          duration: 3000,
        });
      }
    } else {
      loadProducts();
    }
  };

  const closeModal = () => {
    onClose();
    setSelectedProduct(null);
  };

  const handleSaveProduct = async () => {
    if (!code.trim() || !name.trim() || !selectedCategoryId || !selectedBrandId || !unit) {
      toast({
        title: 'Xəta',
        description: 'Kod, Ad, Kateqoriya, Brend və Vahid mütləqdir',
        status: 'error',
        duration: 3000,
      });
      return;
    }

    // Anbar seçilibsə, miqdar da mütləqdir
    if (selectedWarehouseId && (!initialQuantity || parseFloat(initialQuantity) <= 0)) {
      toast({
        title: 'Xəta',
        description: 'Anbar seçmisinizsə, miqdar da mütləqdir',
        status: 'error',
        duration: 3000,
      });
      return;
    }

    try {
      const payload = {
        code: code.trim(),
        name: name.trim(),
        description: description?.trim() || null,
        categoryId: Number(selectedCategoryId),
        brandId: Number(selectedBrandId),
        unit,
        mainBarcode: code.trim(),
        additionalBarcodes: [],
        initialWarehouseId: selectedWarehouseId ? Number(selectedWarehouseId) : null,
        initialQuantity:
          selectedWarehouseId && initialQuantity
            ? Number(initialQuantity)
            : null,
      };

      const response = await productService.create(payload);

      toast({
        title: 'Uğurlu! ✅',
        description: `Məhsul "${response.data.name}" uğurla əlavə edildi`,
        status: 'success',
        duration: 3000,
      });

      closeModal();
      await loadProducts();
    } catch (error) {
      toast({
        title: 'Xəta',
        description:
          error.response?.data?.message || 'Məhsul yaradılarkən xəta baş verdi',
        status: 'error',
        duration: 4000,
      });
    }
  };

  return (
    <MainLayout>
      <Box>
        <HStack justify="space-between" mb={6}>
          <Heading size="lg">Məhsullar</Heading>
          <HStack>
            <InputGroup maxW="300px">
              <InputLeftElement pointerEvents="none">
                <FiSearch />
              </InputLeftElement>
              <Input
                placeholder="Məhsul axtar..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
              />
            </InputGroup>
            <Button
              leftIcon={<FiPlus />}
              colorScheme="blue"
              onClick={() => {
                setSelectedProduct(null);
                onOpen();
              }}
            >
              Yeni Məhsul
            </Button>
          </HStack>
        </HStack>

        <Card>
          <CardBody>
            {loading ? (
              <Center py={8}>
                <Spinner size="xl" color="blue.500" />
              </Center>
            ) : products.length === 0 ? (
              <Box textAlign="center" py={8}>
                <Text fontSize="lg" color="gray.500" mb={4}>
                  Hələ heç bir məhsul yoxdur
                </Text>
                <Button
                  leftIcon={<FiPlus />}
                  colorScheme="blue"
                  onClick={() => {
                    setSelectedProduct(null);
                    onOpen();
                  }}
                >
                  İlk Məhsulu Əlavə Et
                </Button>
              </Box>
            ) : (
              <TableContainer>
                <Table variant="simple">
                  <Thead>
                    <Tr>
                      <Th>Kod</Th>
                      <Th>Ad</Th>
                      <Th>Kateqoriya</Th>
                      <Th>Brend</Th>
                      <Th>Vahid</Th>
                      <Th>Status</Th>
                      <Th>Əməliyyatlar</Th>
                    </Tr>
                  </Thead>
                  <Tbody>
                    {products.map((product) => (
                      <Tr key={product.id}>
                        <Td>{product.code}</Td>
                        <Td>{product.name}</Td>
                        <Td>{product.category?.name || '-'}</Td>
                        <Td>{product.brand?.name || '-'}</Td>
                        <Td>{product.unit}</Td>
                        <Td>
                          <Badge
                            colorScheme={product.isActive ? 'green' : 'red'}
                          >
                            {product.isActive ? 'Aktiv' : 'Qeyri-aktiv'}
                          </Badge>
                        </Td>
                        <Td>
                          <HStack spacing={2}>
                            <IconButton
                              icon={<FiEdit />}
                              size="sm"
                              colorScheme="blue"
                              aria-label="Düzəlt"
                              onClick={() => {
                                setSelectedProduct(product);
                                onOpen();
                              }}
                            />
                            <IconButton
                              icon={<FiTrash2 />}
                              size="sm"
                              colorScheme="red"
                              aria-label="Sil"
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

        <Modal isOpen={isOpen} onClose={closeModal} size="xl">
          <ModalOverlay />
          <ModalContent>
            <ModalHeader>
              {selectedProduct ? 'Məhsulu Düzəlt' : 'Yeni Məhsul'}
            </ModalHeader>
            <ModalCloseButton />
            <ModalBody pb={6}>
              <FormControl mb={4} isRequired>
                <FormLabel>Kod</FormLabel>
                <Input
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="Məhsul kodu / barcode"
                />
              </FormControl>
              <FormControl mb={4} isRequired>
                <FormLabel>Ad</FormLabel>
                <Input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Məhsul adı"
                />
              </FormControl>
              <FormControl mb={4}>
                <FormLabel>Təsvir</FormLabel>
                <Textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Təsvir"
                />
              </FormControl>
              <HStack mb={4} align="flex-start">
                <FormControl isRequired>
                  <FormLabel>Kateqoriya</FormLabel>
                  {categories.length === 0 ? (
                    <Box>
                      <Text fontSize="sm" color="orange.500" mb={2}>
                        Kateqoriya yoxdur. Zəhmət olmasa əvvəlcə kateqoriya yaradın.
                      </Text>
                      <Button
                        size="sm"
                        colorScheme="orange"
                        onClick={() => {
                          toast({
                            title: 'Məlumat',
                            description: 'Kateqoriya yaratma funksiyası tezliklə əlavə ediləcək',
                            status: 'info',
                            duration: 3000,
                          });
                        }}
                      >
                        Kateqoriya Yarat
                      </Button>
                    </Box>
                  ) : (
                    <>
                      <Select
                        placeholder="Kateqoriya seçin"
                        value={selectedCategoryId}
                        onChange={(e) => setSelectedCategoryId(e.target.value)}
                      >
                        {categories.map((category) => (
                          <option key={category.id} value={category.id}>
                            {category.name} ({category.code})
                          </option>
                        ))}
                      </Select>
                      <Input
                        mt={2}
                        size="sm"
                        placeholder="Kateqoriya axtar..."
                        value={categorySearchQuery}
                        onChange={(e) => handleCategorySearch(e.target.value)}
                      />
                    </>
                  )}
                </FormControl>
                <FormControl isRequired>
                  <FormLabel>Brend</FormLabel>
                  {brands.length === 0 ? (
                    <Box>
                      <Text fontSize="sm" color="orange.500" mb={2}>
                        Brend yoxdur. Zəhmət olmasa əvvəlcə brend yaradın.
                      </Text>
                      <Button
                        size="sm"
                        colorScheme="orange"
                        onClick={() => {
                          toast({
                            title: 'Məlumat',
                            description: 'Brend yaratma funksiyası tezliklə əlavə ediləcək',
                            status: 'info',
                            duration: 3000,
                          });
                        }}
                      >
                        Brend Yarat
                      </Button>
                    </Box>
                  ) : (
                    <>
                      <Select
                        placeholder="Brend seçin"
                        value={selectedBrandId}
                        onChange={(e) => setSelectedBrandId(e.target.value)}
                      >
                        {brands.map((brand) => (
                          <option key={brand.id} value={brand.id}>
                            {brand.name} ({brand.code})
                          </option>
                        ))}
                      </Select>
                      <Input
                        mt={2}
                        size="sm"
                        placeholder="Brend axtar..."
                        value={brandSearchQuery}
                        onChange={(e) => handleBrandSearch(e.target.value)}
                      />
                    </>
                  )}
                </FormControl>
              </HStack>
              <FormControl mb={4} isRequired>
                <FormLabel>Vahid</FormLabel>
                <Select
                  value={unit}
                  onChange={(e) => setUnit(e.target.value)}
                >
                  <option value="ədəd">Ədəd</option>
                  <option value="kq">Kiloqram</option>
                  <option value="litr">Litr</option>
                  <option value="metr">Metr</option>
                </Select>
              </FormControl>

              {!selectedProduct && warehouses.length > 0 && (
                <>
                  <Box borderTop="1px" borderColor="gray.200" pt={4} mt={2}>
                    <Text fontSize="sm" fontWeight="semibold" mb={3} color="gray.700">
                      İlkin Stok (İstəyə bağlı)
                    </Text>
                    <HStack mb={4} align="flex-start">
                      <FormControl flex={1}>
                        <FormLabel fontSize="sm">Anbar</FormLabel>
                        <Select
                          placeholder="Anbar seçin"
                          size="md"
                          value={selectedWarehouseId}
                          onChange={(e) => setSelectedWarehouseId(e.target.value)}
                        >
                          {warehouses.map((warehouse) => (
                            <option key={warehouse.id} value={warehouse.id}>
                              {warehouse.name} ({warehouse.code})
                            </option>
                          ))}
                        </Select>
                      </FormControl>
                      <FormControl flex={1}>
                        <FormLabel fontSize="sm">Miqdar ({unit})</FormLabel>
                        <Input
                          type="number"
                          step="0.001"
                          placeholder="Məs: 100"
                          value={initialQuantity}
                          onChange={(e) => setInitialQuantity(e.target.value)}
                          min="0"
                          size="md"
                        />
                      </FormControl>
                    </HStack>
                    {selectedWarehouseId && initialQuantity && (
                      <Text fontSize="xs" color="blue.600" mb={2}>
                        ℹ️ Məhsul yaradıldıqdan sonra "{warehouses.find(w => w.id === Number(selectedWarehouseId))?.name}" anbarına {initialQuantity} {unit} stok əlavə ediləcək
                      </Text>
                    )}
                  </Box>
                </>
              )}
            </ModalBody>
            <HStack justify="flex-end" p={4} borderTop="1px" borderColor="gray.100">
              <Button variant="ghost" mr={2} onClick={closeModal}>
                Ləğv et
              </Button>
              <Button colorScheme="blue" onClick={handleSaveProduct}>
                Yadda saxla
              </Button>
            </HStack>
          </ModalContent>
        </Modal>
      </Box>
    </MainLayout>
  );
};

export default Products;
