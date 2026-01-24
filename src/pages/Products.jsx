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
  VStack,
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
import { FiPlus, FiEdit, FiTrash2, FiSearch, FiArrowRight } from 'react-icons/fi';
import MainLayout from '../components/layout/MainLayout';
import { productService } from '../services/productService';
import { warehouseService } from '../services/warehouseService';
import { categoryService } from '../services/categoryService';
import { brandService } from '../services/brandService';
import { stockService } from '../services/stockService';
import { stockMovementService } from '../services/stockMovementService';

const Products = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [productStocks, setProductStocks] = useState({}); // {productId: [stocks]}
  const [expandedProductId, setExpandedProductId] = useState(null);
  const [pageNumber, setPageNumber] = useState(0);
  const [pageSize, setPageSize] = useState(1);
  const [totalPages, setTotalPages] = useState(1);


  // Form state
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [unit, setUnit] = useState('ədəd');
  const [unitQuantity, setUnitQuantity] = useState('');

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
  const { isOpen: isTransferOpen, onOpen: onTransferOpen, onClose: onTransferClose } = useDisclosure();
  const toast = useToast();

  // Transfer form state
  const [transferProductId, setTransferProductId] = useState(null);
  const [sourceWarehouseId, setSourceWarehouseId] = useState('');
  const [targetWarehouseId, setTargetWarehouseId] = useState('');
  const [transferQuantity, setTransferQuantity] = useState('');
  const [availableQuantity, setAvailableQuantity] = useState(0);

  useEffect(() => {
    loadProducts();
    loadWarehouses();
    loadCategories();
    loadBrands();
  }, [pageNumber, pageSize]);

  const getVisiblePages = () => {
    const delta = 1;
    const pages = [];

    for (let i = 0; i < totalPages; i++) {
      if (
        i === 0 ||
        i === totalPages - 1 ||
        (i >= pageNumber - delta && i <= pageNumber + delta)
      ) {
        pages.push(i);
      }
    }

    return pages;
  };


  useEffect(() => {
    if (selectedProduct && isOpen) {
      // Edit mode
      setCode(selectedProduct.code || '');
      setName(selectedProduct.name || '');
      setDescription(selectedProduct.description || '');
      setUnit(selectedProduct.unit || 'ədəd');
      setUnitQuantity('');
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
      setUnitQuantity('');
      setSelectedCategoryId('');
      setSelectedBrandId('');
      setSelectedWarehouseId('');
      setInitialQuantity('');
    }
  }, [selectedProduct, isOpen]);

  const loadProducts = async () => {
    setLoading(true);
    try {
      const response = await productService.getAll({
        page: pageNumber,
        size: pageSize,
      });

      const pageData = response.data;

      setProducts(pageData.content || []);
      setTotalPages(pageData.totalPages || 1);

      // Stock-ları yüklə
      for (const product of pageData.content || []) {
        await loadProductStocks(product.id);
      }
    } catch (error) {
      console.error('Məhsullar yüklənərkən xəta:', error);
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };


  const loadProductStocks = async (productId) => {
    try {
      const response = await stockService.getByProduct(productId);
      const stocks = response.data || [];
      console.log(`Məhsul ${productId} stock məlumatları:`, stocks);
      setProductStocks(prev => ({
        ...prev,
        [productId]: stocks
      }));
    } catch (error) {
      console.error(`Məhsul ${productId} stock məlumatları yüklənərkən xəta:`, error);
      // 404 xətası zamanı boş array qaytar (məhsul üçün stock yoxdur)
      if (error.response?.status === 404) {
        setProductStocks(prev => ({
          ...prev,
          [productId]: []
        }));
      } else {
        // Digər xətalar zamanı da boş array qaytar
        setProductStocks(prev => ({
          ...prev,
          [productId]: []
        }));
      }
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

  const openTransferModal = (product) => {
    setTransferProductId(product.id);
    setSourceWarehouseId('');
    setTargetWarehouseId('');
    setTransferQuantity('');
    setAvailableQuantity(0);
    onTransferOpen();
  };

  const closeTransferModal = () => {
    onTransferClose();
    setTransferProductId(null);
    setSourceWarehouseId('');
    setTargetWarehouseId('');
    setTransferQuantity('');
    setAvailableQuantity(0);
  };

  const handleSourceWarehouseChange = (warehouseId) => {
    setSourceWarehouseId(warehouseId);
    if (warehouseId && transferProductId) {
      const stocks = productStocks[transferProductId] || [];
      const stock = stocks.find(s => s.warehouse?.id === Number(warehouseId) || s.warehouseId === Number(warehouseId));
      const available = stock ? (stock.availableQuantity || stock.quantity || 0) : 0;
      setAvailableQuantity(available);
      if (transferQuantity && Number(transferQuantity) > available) {
        setTransferQuantity('');
      }
    } else {
      setAvailableQuantity(0);
    }
  };

  const handleTransfer = async () => {
    if (!sourceWarehouseId || !targetWarehouseId || !transferQuantity || Number(transferQuantity) <= 0) {
      toast({
        title: 'Xəta',
        description: 'Zəhmət olmasa bütün sahələri doldurun',
        status: 'error',
        duration: 3000,
      });
      return;
    }

    if (Number(transferQuantity) > availableQuantity) {
      toast({
        title: 'Xəta',
        description: `Mənbə anbarda yalnız ${availableQuantity} ədəd mövcuddur`,
        status: 'error',
        duration: 3000,
      });
      return;
    }

    if (sourceWarehouseId === targetWarehouseId) {
      toast({
        title: 'Xəta',
        description: 'Mənbə və hədəf anbar eyni ola bilməz',
        status: 'error',
        duration: 3000,
      });
      return;
    }

    try {
      const payload = {
        movementType: 'TRANSFER',
        sourceWarehouseId: Number(sourceWarehouseId),
        targetWarehouseId: Number(targetWarehouseId),
        items: [{
          productId: transferProductId,
          quantity: Number(transferQuantity)
        }],
        notes: `Məhsul transferi: ${transferQuantity} ədəd`
      };

      await stockMovementService.create(payload);

      toast({
        title: 'Uğurlu! ✅',
        description: `${transferQuantity} ədəd məhsul uğurla transfer edildi`,
        status: 'success',
        duration: 3000,
      });

      closeTransferModal();
      // Stock məlumatlarını yenilə
      if (transferProductId) {
        await loadProductStocks(transferProductId);
      }
    } catch (error) {
      console.error('Transfer xətası:', error);
      toast({
        title: 'Xəta',
        description: error.response?.data?.message || 'Transfer zamanı xəta baş verdi',
        status: 'error',
        duration: 4000,
      });
    }
  };

  const getTotalStock = (productId) => {
    const stocks = productStocks[productId] || [];
    return stocks.reduce((total, stock) => total + (stock.quantity || 0), 0);
  };

  const getAvailableStock = (productId) => {
    const stocks = productStocks[productId] || [];
    return stocks.reduce((total, stock) => total + (stock.availableQuantity || stock.quantity || 0), 0);
  };

  const getReservedStock = (productId) => {
    const stocks = productStocks[productId] || [];
    return stocks.reduce((total, stock) => total + (Number(stock.reservedQuantity) || 0), 0);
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
      // Barcode-u təmizlə: boşluqları, tire və digər simvolları sil
      const cleanedCode = code.trim().replace(/[\s\-_\.]/g, '');
      const cleanedBarcode = cleanedCode; // Barcode kod kimi istifadə olunur

      const payload = {
        code: cleanedCode,
        name: name.trim(),
        description: description?.trim() || null,
        categoryId: Number(selectedCategoryId),
        brandId: Number(selectedBrandId),
        unit,
        mainBarcode: cleanedBarcode, // Təmizlənmiş barcode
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
        <HStack justify="space-between" mb={ 6 }>
          <Heading size="lg">Məhsullar</Heading>
          <HStack>
            <InputGroup maxW="300px">
              <InputLeftElement pointerEvents="none">
                <FiSearch />
              </InputLeftElement>
              <Input
                placeholder="Məhsul axtar..."
                value={ searchQuery }
                onChange={ (e) => setSearchQuery(e.target.value) }
                onKeyPress={ (e) => e.key === 'Enter' && handleSearch() }
              />
            </InputGroup>
            <Button
              leftIcon={ <FiPlus /> }
              colorScheme="blue"
              onClick={ () => {
                setSelectedProduct(null);
                onOpen();
              } }
            >
              Yeni Məhsul
            </Button>
          </HStack>
        </HStack>

        <Card>
          <CardBody>
            { loading ? (
              <Center py={ 8 }>
                <Spinner size="xl" color="blue.500" />
              </Center>
            ) : products.length === 0 ? (
              <Box textAlign="center" py={ 8 }>
                <Text fontSize="lg" color="gray.500" mb={ 4 }>
                  Hələ heç bir məhsul yoxdur
                </Text>
                <Button
                  leftIcon={ <FiPlus /> }
                  colorScheme="blue"
                  onClick={ () => {
                    setSelectedProduct(null);
                    onOpen();
                  } }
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
                      <Th>Ümumi Stok</Th>
                      <Th>Status</Th>
                      <Th>Əməliyyatlar</Th>
                    </Tr>
                  </Thead>
                  <Tbody>
                    { products.map((product) => {
                      const totalStock = getTotalStock(product.id);
                      const stocks = productStocks[product.id] || [];
                      const isExpanded = expandedProductId === product.id;

                      return (
                        <React.Fragment key={ product.id }>
                          <Tr>
                            <Td>{ product.code }</Td>
                            <Td>{ product.name }</Td>
                            <Td>{ product.category?.name || '-' }</Td>
                            <Td>{ product.brand?.name || '-' }</Td>
                            <Td>{ product.unit }</Td>
                            <Td>
                              <HStack>
                                <VStack align="flex-start" spacing={ 0 }>
                                  <Text fontWeight="bold" color={ totalStock > 0 ? 'green.600' : 'gray.500' }>
                                    { totalStock } { product.unit }
                                  </Text>
                                  { getReservedStock(product.id) > 0 && (
                                    <Text fontSize="xs" color="orange.600">
                                      (Hərəkətdə: { getReservedStock(product.id) } { product.unit })
                                    </Text>
                                  ) }
                                </VStack>
                                { stocks.length > 0 && (
                                  <Button
                                    size="xs"
                                    variant="ghost"
                                    onClick={ () => setExpandedProductId(isExpanded ? null : product.id) }
                                  >
                                    { isExpanded ? 'Gizlət' : 'Detallar' }
                                  </Button>
                                ) }
                              </HStack>
                            </Td>
                            <Td>
                              <Badge
                                colorScheme={ product.isActive ? 'green' : 'red' }
                              >
                                { product.isActive ? 'Aktiv' : 'Qeyri-aktiv' }
                              </Badge>
                            </Td>
                            <Td>
                              <HStack spacing={ 2 }>
                                <IconButton
                                  icon={ <FiEdit /> }
                                  size="sm"
                                  colorScheme="blue"
                                  aria-label="Düzəlt"
                                  onClick={ () => {
                                    setSelectedProduct(product);
                                    onOpen();
                                  } }
                                />
                                { totalStock > 0 && (
                                  <IconButton
                                    icon={ <FiArrowRight /> }
                                    size="sm"
                                    colorScheme="purple"
                                    aria-label="Transfer"
                                    onClick={ () => openTransferModal(product) }
                                    title="Anbarlar arası transfer"
                                  />
                                ) }
                                <IconButton
                                  icon={ <FiTrash2 /> }
                                  size="sm"
                                  colorScheme="red"
                                  aria-label="Sil"
                                />
                              </HStack>
                            </Td>
                          </Tr>
                          { isExpanded && stocks.length > 0 && (
                            <Tr bg="gray.50">
                              <Td colSpan={ 8 } py={ 4 }>
                                <Box pl={ 8 }>
                                  <Text fontWeight="semibold" mb={ 2 }>Anbarlarda stok məlumatları:</Text>
                                  <HStack spacing={ 4 } flexWrap="wrap">
                                    { stocks
                                      .filter(stock => (stock.quantity || 0) > 0) // Yalnız quantity > 0 olan stock-ları göstər
                                      .map((stock) => (
                                        <Badge
                                          key={ stock.id || `${stock.warehouse?.id || stock.warehouseId}-${product.id}` }
                                          colorScheme="blue"
                                          p={ 2 }
                                          fontSize="sm"
                                        >
                                          { stock.warehouse?.name || stock.warehouseName || 'Naməlum anbar' }: { stock.quantity || 0 } { product.unit }
                                          { stock.reservedQuantity && Number(stock.reservedQuantity) > 0 && (
                                            <Text as="span" fontSize="xs" color="orange.600" ml={ 2 }>
                                              (Hərəkətdə: { stock.reservedQuantity } { product.unit })
                                            </Text>
                                          ) }
                                        </Badge>
                                      )) }
                                    { stocks.filter(stock => (stock.quantity || 0) > 0).length === 0 && (
                                      <Text color="gray.500" fontSize="sm">
                                        Bu məhsul üçün anbarlarda stok məlumatı yoxdur
                                      </Text>
                                    ) }
                                  </HStack>
                                </Box>
                              </Td>
                            </Tr>
                          ) }
                        </React.Fragment>
                      );
                    }) }
                  </Tbody>
                </Table>
              </TableContainer>
            ) }
          </CardBody>
        </Card>

        <Modal isOpen={ isOpen } onClose={ closeModal } size="xl">
          <ModalOverlay />
          <ModalContent>
            <ModalHeader>
              { selectedProduct ? 'Məhsulu Düzəlt' : 'Yeni Məhsul' }
            </ModalHeader>
            <ModalCloseButton />
            <ModalBody pb={ 6 }>
              <FormControl mb={ 4 } isRequired>
                <FormLabel>Kod</FormLabel>
                <Input
                  value={ code }
                  onChange={ (e) => setCode(e.target.value) }
                  placeholder="Məhsul kodu / barcode"
                />
              </FormControl>
              <FormControl mb={ 4 } isRequired>
                <FormLabel>Ad</FormLabel>
                <Input
                  value={ name }
                  onChange={ (e) => setName(e.target.value) }
                  placeholder="Məhsul adı"
                />
              </FormControl>
              <FormControl mb={ 4 }>
                <FormLabel>Təsvir</FormLabel>
                <Textarea
                  value={ description }
                  onChange={ (e) => setDescription(e.target.value) }
                  placeholder="Təsvir"
                />
              </FormControl>
              <HStack mb={ 4 } align="flex-start">
                <FormControl isRequired flex={ 1 }>
                  <FormLabel>Kateqoriya</FormLabel>
                  <Select
                    placeholder="Kateqoriya seçin"
                    value={ selectedCategoryId }
                    onChange={ (e) => setSelectedCategoryId(e.target.value) }
                  >
                    { categories.map((category) => (
                      <option key={ category.id } value={ category.id }>
                        { category.name } ({ category.code })
                      </option>
                    )) }
                  </Select>
                  { categories.length === 0 && (
                    <Box mt={ 2 }>
                      <Text fontSize="sm" color="orange.500" mb={ 2 }>
                        Kateqoriya yoxdur.
                      </Text>
                      <Button
                        size="sm"
                        colorScheme="orange"
                        onClick={ () => {
                          window.open('/categories', '_blank');
                          toast({
                            title: 'Məlumat',
                            description: 'Kateqoriya səhifəsi yeni pəncərədə açıldı',
                            status: 'info',
                            duration: 3000,
                          });
                        } }
                      >
                        Yeni Kateqoriya Yarat
                      </Button>
                    </Box>
                  ) }
                  { categories.length > 0 && (
                    <Input
                      mt={ 2 }
                      size="sm"
                      placeholder="Kateqoriya axtar..."
                      value={ categorySearchQuery }
                      onChange={ (e) => handleCategorySearch(e.target.value) }
                    />
                  ) }
                </FormControl>
                <FormControl isRequired flex={ 1 }>
                  <FormLabel>Brend</FormLabel>
                  <Select
                    placeholder="Brend seçin"
                    value={ selectedBrandId }
                    onChange={ (e) => setSelectedBrandId(e.target.value) }
                  >
                    { brands.map((brand) => (
                      <option key={ brand.id } value={ brand.id }>
                        { brand.name } ({ brand.code })
                      </option>
                    )) }
                  </Select>
                  { brands.length === 0 && (
                    <Box mt={ 2 }>
                      <Text fontSize="sm" color="orange.500" mb={ 2 }>
                        Brend yoxdur.
                      </Text>
                      <Button
                        size="sm"
                        colorScheme="orange"
                        onClick={ () => {
                          window.open('/brands', '_blank');
                          toast({
                            title: 'Məlumat',
                            description: 'Brend səhifəsi yeni pəncərədə açıldı',
                            status: 'info',
                            duration: 3000,
                          });
                        } }
                      >
                        Yeni Brend Yarat
                      </Button>
                    </Box>
                  ) }
                  { brands.length > 0 && (
                    <Input
                      mt={ 2 }
                      size="sm"
                      placeholder="Brend axtar..."
                      value={ brandSearchQuery }
                      onChange={ (e) => handleBrandSearch(e.target.value) }
                    />
                  ) }
                </FormControl>
              </HStack>
              <HStack mb={ 4 } align="flex-start">
                <FormControl isRequired flex={ 1 }>
                  <FormLabel>Vahid</FormLabel>
                  <Select
                    value={ unit }
                    onChange={ (e) => {
                      setUnit(e.target.value);
                      setUnitQuantity('');
                    } }
                  >
                    <option value="ədəd">Ədəd</option>
                    <option value="kq">Kiloqram</option>
                    <option value="litr">Litr</option>
                    <option value="metr">Metr</option>
                  </Select>
                </FormControl>
                { unit && (
                  <FormControl flex={ 1 }>
                    <FormLabel>Miqdar ({ unit })</FormLabel>
                    <Input
                      type="number"
                      step="0.001"
                      placeholder={ `Neçə ${unit}?` }
                      value={ unitQuantity }
                      onChange={ (e) => setUnitQuantity(e.target.value) }
                      min="0"
                    />
                    <Text fontSize="xs" color="gray.500" mt={ 1 }>
                      Məhsulun bu vahid üçün default miqdarı
                    </Text>
                  </FormControl>
                ) }
              </HStack>

              { !selectedProduct && warehouses.length > 0 && (
                <>
                  <Box borderTop="1px" borderColor="gray.200" pt={ 4 } mt={ 2 }>
                    <Text fontSize="sm" fontWeight="semibold" mb={ 3 } color="gray.700">
                      İlkin Stok (İstəyə bağlı)
                    </Text>
                    <HStack mb={ 4 } align="flex-start">
                      <FormControl flex={ 1 }>
                        <FormLabel fontSize="sm">Anbar</FormLabel>
                        <Select
                          placeholder="Anbar seçin"
                          size="md"
                          value={ selectedWarehouseId }
                          onChange={ (e) => setSelectedWarehouseId(e.target.value) }
                        >
                          { warehouses.map((warehouse) => (
                            <option key={ warehouse.id } value={ warehouse.id }>
                              { warehouse.name } ({ warehouse.code })
                            </option>
                          )) }
                        </Select>
                      </FormControl>
                      <FormControl flex={ 1 }>
                        <FormLabel fontSize="sm">Miqdar ({ unit })</FormLabel>
                        <Input
                          type="number"
                          step="0.001"
                          placeholder="Məs: 100"
                          value={ initialQuantity }
                          onChange={ (e) => setInitialQuantity(e.target.value) }
                          min="0"
                          size="md"
                        />
                      </FormControl>
                    </HStack>
                    { selectedWarehouseId && initialQuantity && (
                      <Text fontSize="xs" color="blue.600" mb={ 2 }>
                        ℹ️ Məhsul yaradıldıqdan sonra "{ warehouses.find(w => w.id === Number(selectedWarehouseId))?.name }" anbarına { initialQuantity } { unit } stok əlavə ediləcək
                      </Text>
                    ) }
                  </Box>
                </>
              ) }
            </ModalBody>
            <HStack justify="flex-end" p={ 4 } borderTop="1px" borderColor="gray.100">
              <Button variant="ghost" mr={ 2 } onClick={ closeModal }>
                Ləğv et
              </Button>
              <Button colorScheme="blue" onClick={ handleSaveProduct }>
                Yadda saxla
              </Button>
            </HStack>
          </ModalContent>
        </Modal>

        {/* Stock Transfer Modal */ }
        <Modal isOpen={ isTransferOpen } onClose={ closeTransferModal } size="lg">
          <ModalOverlay />
          <ModalContent>
            <ModalHeader>Məhsul Transferi</ModalHeader>
            <ModalCloseButton />
            <ModalBody pb={ 6 }>
              { transferProductId && (
                <>
                  <Box mb={ 4 } p={ 3 } bg="blue.50" borderRadius="md">
                    <Text fontSize="sm" fontWeight="semibold" mb={ 1 }>
                      Məhsul: { products.find(p => p.id === transferProductId)?.name }
                    </Text>
                    <Text fontSize="xs" color="gray.600">
                      Kod: { products.find(p => p.id === transferProductId)?.code }
                    </Text>
                  </Box>

                  <FormControl mb={ 4 } isRequired>
                    <FormLabel>Mənbə Anbar</FormLabel>
                    <Select
                      placeholder="Mənbə anbarı seçin"
                      value={ sourceWarehouseId }
                      onChange={ (e) => handleSourceWarehouseChange(e.target.value) }
                    >
                      { warehouses.map((warehouse) => {
                        const stocks = productStocks[transferProductId] || [];
                        const stock = stocks.find(s => s.warehouse?.id === warehouse.id || s.warehouseId === warehouse.id);
                        const qty = stock ? (stock.availableQuantity || stock.quantity || 0) : 0;
                        if (qty > 0) {
                          return (
                            <option key={ warehouse.id } value={ warehouse.id }>
                              { warehouse.name } ({ warehouse.code }) - Mövcud: { qty } { products.find(p => p.id === transferProductId)?.unit }
                            </option>
                          );
                        }
                        return null;
                      }) }
                    </Select>
                  </FormControl>

                  { sourceWarehouseId && (
                    <Box mb={ 4 } p={ 2 } bg="green.50" borderRadius="md">
                      <Text fontSize="sm" color="green.700">
                        Mənbə anbarda mövcud: <strong>{ availableQuantity } { products.find(p => p.id === transferProductId)?.unit }</strong>
                      </Text>
                    </Box>
                  ) }

                  <FormControl mb={ 4 } isRequired>
                    <FormLabel>Hədəf Anbar</FormLabel>
                    <Select
                      placeholder="Hədəf anbarı seçin"
                      value={ targetWarehouseId }
                      onChange={ (e) => setTargetWarehouseId(e.target.value) }
                    >
                      { warehouses
                        .filter(w => w.id !== Number(sourceWarehouseId))
                        .map((warehouse) => (
                          <option key={ warehouse.id } value={ warehouse.id }>
                            { warehouse.name } ({ warehouse.code })
                          </option>
                        )) }
                    </Select>
                  </FormControl>

                  <FormControl mb={ 4 } isRequired>
                    <FormLabel>Transfer Miqdarı</FormLabel>
                    <Input
                      type="number"
                      step="0.001"
                      min="0"
                      max={ availableQuantity }
                      placeholder="Miqdar daxil edin"
                      value={ transferQuantity }
                      onChange={ (e) => {
                        const val = e.target.value;
                        if (val === '' || (Number(val) >= 0 && Number(val) <= availableQuantity)) {
                          setTransferQuantity(val);
                        }
                      } }
                    />
                    <Text fontSize="xs" color="gray.500" mt={ 1 }>
                      Maksimum: { availableQuantity } { products.find(p => p.id === transferProductId)?.unit }
                    </Text>
                  </FormControl>

                  { sourceWarehouseId && targetWarehouseId && transferQuantity && Number(transferQuantity) > 0 && (
                    <Box mb={ 4 } p={ 3 } bg="purple.50" borderRadius="md">
                      <Text fontSize="sm" fontWeight="semibold" mb={ 1 }>
                        Transfer Xülasəsi:
                      </Text>
                      <Text fontSize="sm">
                        { transferQuantity } { products.find(p => p.id === transferProductId)?.unit } məhsul
                        <br />
                        <strong>{ warehouses.find(w => w.id === Number(sourceWarehouseId))?.name }</strong> →
                        <strong> { warehouses.find(w => w.id === Number(targetWarehouseId))?.name }</strong>
                      </Text>
                      { Number(transferQuantity) <= availableQuantity && (
                        <Text fontSize="xs" color="green.600" mt={ 1 }>
                          Mənbə anbarda qalacaq: { availableQuantity - Number(transferQuantity) } { products.find(p => p.id === transferProductId)?.unit }
                        </Text>
                      ) }
                    </Box>
                  ) }
                </>
              ) }
            </ModalBody>
            <HStack justify="flex-end" p={ 4 } borderTop="1px" borderColor="gray.100">
              <Button variant="ghost" mr={ 2 } onClick={ closeTransferModal }>
                Ləğv et
              </Button>
              <Button
                colorScheme="purple"
                onClick={ handleTransfer }
                isDisabled={ !sourceWarehouseId || !targetWarehouseId || !transferQuantity || Number(transferQuantity) <= 0 }
              >
                Transfer Et
              </Button>
            </HStack>
          </ModalContent>
        </Modal>
      </Box>
      <><HStack
        mt={ 6 }
        spacing={ 4 }
        justify="space-between"
        align="center"
        flexWrap="wrap"
      >
        {/* Page size */ }
        <HStack>
          <Text fontSize="sm">Səhifədə:</Text>
          <Select
            size="sm"
            w="110px"
            value={ pageSize }
            onChange={ (e) => {
              setPageSize(Number(e.target.value));
              setPageNumber(0);
            } }
          >
            <option value={ 10 }>10</option>
            <option value={ 20 }>20</option>
            <option value={ 50 }>50</option>
            <option value={ 100 }>100</option>
          </Select>
        </HStack>

        {/* Pagination buttons */ }
        <HStack spacing={ 1 }>
          <Button
            size="sm"
            onClick={ () => setPageNumber(p => Math.max(p - 1, 0)) }
            isDisabled={ pageNumber === 0 }
          >
            Əvvəlki
          </Button>

          {/* Desktop pages */ }
          <HStack spacing={ 1 } display={ { base: 'none', md: 'flex' } }>
            { getVisiblePages().map((page, index, arr) => {
              const prev = arr[index - 1];
              const showDots = prev !== undefined && page - prev > 1;

              return (
                <React.Fragment key={ page }>
                  { showDots && <Text px={ 1 }>…</Text> }
                  <Button
                    size="sm"
                    variant={ page === pageNumber ? 'solid' : 'outline' }
                    colorScheme="blue"
                    onClick={ () => setPageNumber(page) }
                  >
                    { page + 1 }
                  </Button>
                </React.Fragment>
              );
            }) }
          </HStack>

          <Button
            size="sm"
            onClick={ () =>
              setPageNumber(p => Math.min(p + 1, totalPages - 1))
            }
            isDisabled={ pageNumber === totalPages - 1 }
          >
            Növbəti
          </Button>
        </HStack>

        {/* Jump to page */ }
        <HStack>
          <Text fontSize="sm">Səhifəyə keç:</Text>
          <Select
            size="sm"
            w="90px"
            value={ pageNumber }
            onChange={ (e) => setPageNumber(Number(e.target.value)) }
          >
            { [...Array(totalPages)].map((_, i) => (
              <option key={ i } value={ i }>
                { i + 1 }
              </option>
            )) }
          </Select>
        </HStack>
      </HStack>
      </>
    </MainLayout>
  );
};

export default Products;
