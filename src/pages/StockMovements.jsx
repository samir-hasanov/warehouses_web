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
  Text,
  Spinner,
  Center,
  VStack,
  Textarea,
  Divider,
} from '@chakra-ui/react';
import { FiPlus, FiEye, FiCheck, FiX, FiTrash2 } from 'react-icons/fi';
import MainLayout from '../components/layout/MainLayout';
import { stockMovementService } from '../services/stockMovementService';
import { warehouseService } from '../services/warehouseService';
import { productService } from '../services/productService';
import { stockService } from '../services/stockService';

const StockMovements = () => {
  const [movements, setMovements] = useState([]);
  const [filterType, setFilterType] = useState('');
  const [loading, setLoading] = useState(true);
  const [expandedRows, setExpandedRows] = useState(new Set());
  const [warehouses, setWarehouses] = useState([]);
  const [products, setProducts] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  // Form state
  const [movementType, setMovementType] = useState('');
  const [sourceWarehouseId, setSourceWarehouseId] = useState('');
  const [targetWarehouseId, setTargetWarehouseId] = useState('');
  const [movementDate, setMovementDate] = useState('');
  const [movementItems, setMovementItems] = useState([]);
  const [notes, setNotes] = useState('');

  // Movement item form state
  const [selectedProductId, setSelectedProductId] = useState('');
  const [itemQuantity, setItemQuantity] = useState('');
  const [selectedProductStocks, setSelectedProductStocks] = useState([]);
  const [selectedProductTotalStock, setSelectedProductTotalStock] = useState(0);

  const { isOpen, onOpen, onClose } = useDisclosure();
  const toast = useToast();

  useEffect(() => {
    loadMovements();
    loadWarehouses();
    loadProducts();
  }, [filterType]);

  useEffect(() => {
    if (isOpen) {
      resetForm();
    }
  }, [isOpen]);

  useEffect(() => {
    // Məhsul seçiləndə həmin məhsulun stok məlumatlarını yüklə
    const loadStocksForSelectedProduct = async () => {
      if (!selectedProductId) {
        setSelectedProductStocks([]);
        setSelectedProductTotalStock(0);
        return;
      }

      try {
        const response = await stockService.getByProduct(selectedProductId);
        const stocks = response.data || [];
        setSelectedProductStocks(stocks);
        const total = stocks.reduce(
          (sum, stock) => sum + (stock.availableQuantity || stock.quantity || 0),
          0,
        );
        setSelectedProductTotalStock(total);
      } catch (error) {
        console.error('Məhsul stokları yüklənərkən xəta:', error);
        setSelectedProductStocks([]);
        setSelectedProductTotalStock(0);
      }
    };

    loadStocksForSelectedProduct();
  }, [selectedProductId]);

  const loadWarehouses = async () => {
    try {
      const response = await warehouseService.getAll();
      setWarehouses(response.data || []);
    } catch (error) {
      console.error('Anbarlar yüklənərkən xəta:', error);
    }
  };

  const loadProducts = async () => {
    try {
      const response = await productService.getAll(1, 20);
      setProducts(response.data || []);
    } catch (error) {
      console.error('Məhsullar yüklənərkən xəta:', error);
    }
  };

  const resetForm = () => {
    setMovementType('');
    setSourceWarehouseId('');
    setTargetWarehouseId('');
    setMovementDate('');
    setMovementItems([]);
    setNotes('');
    setSelectedProductId('');
    setItemQuantity('');
  };

  const addMovementItem = () => {
    if (!selectedProductId || !itemQuantity || Number(itemQuantity) <= 0) {
      toast({
        title: 'Xəta',
        description: 'Zəhmət olmasa məhsul və miqdar seçin',
        status: 'error',
        duration: 3000,
      });
      return;
    }

    const product = products.find(p => p.id === Number(selectedProductId));
    if (!product) {
      toast({
        title: 'Xəta',
        description: 'Məhsul tapılmadı',
        status: 'error',
        duration: 3000,
      });
      return;
    }

    // Check if product already exists in movement items
    const existingItem = movementItems.find(item => item.productId === Number(selectedProductId));
    if (existingItem) {
      toast({
        title: 'Xəta',
        description: 'Bu məhsul artıq hərəkətə əlavə edilib',
        status: 'error',
        duration: 3000,
      });
      return;
    }

    const newItem = {
      productId: Number(selectedProductId),
      quantity: Number(itemQuantity),
      productName: product.name,
      productCode: product.code,
      unit: product.unit,
    };

    setMovementItems([...movementItems, newItem]);
    setSelectedProductId('');
    setItemQuantity('');
  };

  const removeMovementItem = (index) => {
    setMovementItems(movementItems.filter((_, i) => i !== index));
  };

  const handleCreateMovement = async () => {
    if (!movementType) {
      toast({
        title: 'Xəta',
        description: 'Zəhmət olmasa hərəkət növü seçin',
        status: 'error',
        duration: 3000,
      });
      return;
    }

    if (movementType === 'TRANSFER' || movementType === 'STOCK_OUT') {
      if (!sourceWarehouseId) {
        toast({
          title: 'Xəta',
          description: 'Zəhmət olmasa mənbə anbar seçin',
          status: 'error',
          duration: 3000,
        });
        return;
      }
    }

    if (movementType === 'STOCK_IN' || movementType === 'TRANSFER') {
      if (!targetWarehouseId) {
        toast({
          title: 'Xəta',
          description: 'Zəhmət olmasa hədəf anbar seçin',
          status: 'error',
          duration: 3000,
        });
        return;
      }
    }

    if (movementItems.length === 0) {
      toast({
        title: 'Xəta',
        description: 'Zəhmət olmasa ən azı bir məhsul əlavə edin',
        status: 'error',
        duration: 3000,
      });
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        movementType: movementType,
        sourceWarehouseId: movementType === 'STOCK_IN' ? null : Number(sourceWarehouseId),
        targetWarehouseId: movementType === 'STOCK_OUT' ? null : Number(targetWarehouseId),
        movementDate: movementDate || new Date().toISOString(),
        items: movementItems.map(item => ({
          productId: item.productId,
          quantity: item.quantity,
        })),
        notes: notes.trim() || null,
      };

      const response = await stockMovementService.create(payload);

      toast({
        title: 'Uğurlu! ✅',
        description: `Hərəkət "${response.data.movementNumber || response.data.number || 'MOV-' + response.data.id}" uğurla yaradıldı`,
        status: 'success',
        duration: 3000,
      });

      onClose();
      resetForm();
      await loadMovements();
    } catch (error) {
      console.error('Hərəkət yaradılarkən xəta:', error);
      const errorMessage = error.response?.data?.message ||
        error.response?.data?.errors ||
        'Hərəkət yaradılarkən xəta baş verdi';
      toast({
        title: 'Xəta',
        description: typeof errorMessage === 'string' ? errorMessage : JSON.stringify(errorMessage),
        status: 'error',
        duration: 5000,
      });
    } finally {
      setSubmitting(false);
    }
  };

  const loadMovements = async () => {
    setLoading(true);
    try {
      const params = {};
      if (filterType) {
        params.type = filterType;
      }
      const response = await stockMovementService.getAll(params);
      setMovements(response.data || []);
    } catch (error) {
      console.error('Hərəkətlər yüklənərkən xəta:', error);
      setMovements([]);
      // 404 xətası zamanı toast göstərmə (məlumat yoxdur, xəta deyil)
      if (error.response?.status !== 404) {
        toast({
          title: 'Xəta',
          description: error.response?.data?.message || 'Hərəkətlər yüklənərkən xəta baş verdi',
          status: 'error',
          duration: 3000,
        });
      }
    } finally {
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
      STOCK_TRANSFER: 'Transfer',
    };
    return labels[type] || type;
  };

  const getStatusLabel = (status) => {
    const labels = {
      PENDING: 'Gözləyir',
      APPROVED: 'Təsdiqləndi',
      IN_PROGRESS: 'İşlənir',
      COMPLETED: 'Tamamlandı',
      CANCELLED: 'Ləğv edildi',
      FAILED: 'Uğursuz',
    };
    return labels[status] || status;
  };

  const handleApprove = async (id) => {
    try {
      await stockMovementService.approve(id, 'current_user'); // TODO: real user ID
      toast({
        title: 'Uğurlu',
        description: 'Hərəkət təsdiqləndi',
        status: 'success',
        duration: 3000,
      });
      loadMovements();
    } catch (error) {
      toast({
        title: 'Xəta',
        description: error.response?.data?.message || 'Hərəkət təsdiqlənərkən xəta baş verdi',
        status: 'error',
        duration: 3000,
      });
    }
  };

  const handleCancel = async (id) => {
    const reason = window.prompt('Ləğv səbəbi:');
    if (!reason) return;

    try {
      await stockMovementService.cancel(id, reason);
      toast({
        title: 'Uğurlu',
        description: 'Hərəkət ləğv edildi',
        status: 'success',
        duration: 3000,
      });
      loadMovements();
    } catch (error) {
      toast({
        title: 'Xəta',
        description: error.response?.data?.message || 'Hərəkət ləğv edilərkən xəta baş verdi',
        status: 'error',
        duration: 3000,
      });
    }
  };

  return (
    <MainLayout>
      <Box>
        <HStack justify="space-between" mb={ 6 }>
          <Heading size="lg">Stok Hərəkətləri</Heading>
          <HStack>
            <Select
              placeholder="Bütün növlər"
              value={ filterType }
              onChange={ (e) => setFilterType(e.target.value) }
              maxW="200px"
            >
              <option value="STOCK_IN">Stok Girişi</option>
              <option value="STOCK_OUT">Stok Çıxışı</option>
              <option value="TRANSFER">Transfer</option>
            </Select>
            <Button leftIcon={ <FiPlus /> } colorScheme="blue" onClick={ onOpen }>
              Yeni Hərəkət
            </Button>
          </HStack>
        </HStack>

        <Card>
          <CardBody>
            { loading ? (
              <Center py={ 8 }>
                <Spinner size="xl" color="blue.500" />
              </Center>
            ) : movements.length === 0 ? (
              <Box textAlign="center" py={ 8 }>
                <Text fontSize="lg" color="gray.500" mb={ 4 }>
                  Hərəkət məlumatı tapılmadı
                </Text>
                <Button
                  leftIcon={ <FiPlus /> }
                  colorScheme="blue"
                  onClick={ onOpen }
                >
                  İlk Hərəkəti Yarat
                </Button>
              </Box>
            ) : (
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
                    { movements.map((movement) => {
                      const isExpanded = expandedRows.has(movement.id);
                      const items = movement.items || [];
                      return (
                        <React.Fragment key={ movement.id }>
                          <Tr
                            cursor="pointer"
                            onClick={ () => {
                              const newExpanded = new Set(expandedRows);
                              if (isExpanded) {
                                newExpanded.delete(movement.id);
                              } else {
                                newExpanded.add(movement.id);
                              }
                              setExpandedRows(newExpanded);
                            } }
                            _hover={ { bg: 'gray.50' } }
                          >
                            <Td>
                              <HStack>
                                <Text fontWeight="semibold">
                                  { movement.movementNumber || movement.number || `MOV-${movement.id}` }
                                </Text>
                                { items.length > 0 && (
                                  <Badge colorScheme="blue" fontSize="xs">
                                    { items.length } məhsul
                                  </Badge>
                                ) }
                              </HStack>
                            </Td>
                            <Td>
                              <Badge>
                                { getTypeLabel(movement.movementType || movement.type) }
                              </Badge>
                            </Td>
                            <Td>
                              { movement.sourceWarehouse?.name ||
                                movement.sourceWarehouseName ||
                                '-' }
                            </Td>
                            <Td>
                              { movement.targetWarehouse?.name ||
                                movement.targetWarehouseName ||
                                '-' }
                            </Td>
                            <Td>
                              { movement.movementDate || movement.date || movement.createdAt
                                ? new Date(movement.movementDate || movement.date || movement.createdAt).toLocaleString('az-AZ', {
                                  year: 'numeric',
                                  month: '2-digit',
                                  day: '2-digit',
                                  hour: '2-digit',
                                  minute: '2-digit',
                                })
                                : '-' }
                            </Td>
                            <Td>
                              <Badge colorScheme={ getStatusColor(movement.status) }>
                                { getStatusLabel(movement.status) }
                              </Badge>
                            </Td>
                            <Td onClick={ (e) => e.stopPropagation() }>
                              <HStack spacing={ 2 }>
                                { movement.status === 'PENDING' && (
                                  <>
                                    <IconButton
                                      icon={ <FiCheck /> }
                                      size="sm"
                                      colorScheme="green"
                                      variant="ghost"
                                      aria-label="Təsdiqlə"
                                      onClick={ () => handleApprove(movement.id) }
                                    />
                                    <IconButton
                                      icon={ <FiX /> }
                                      size="sm"
                                      colorScheme="red"
                                      variant="ghost"
                                      aria-label="Ləğv et"
                                      onClick={ () => handleCancel(movement.id) }
                                    />
                                  </>
                                ) }
                              </HStack>
                            </Td>
                          </Tr>
                          { isExpanded && items.length > 0 && (
                            <Tr>
                              <Td colSpan={ 7 } bg="gray.50" py={ 4 }>
                                <Box pl={ 4 }>
                                  <Text fontWeight="semibold" mb={ 3 } fontSize="sm">
                                    Hərəkət Məhsulları:
                                  </Text>
                                  <Table variant="simple" size="sm">
                                    <Thead>
                                      <Tr>
                                        <Th>Məhsul</Th>
                                        <Th>Kod</Th>
                                        <Th>Miqdar</Th>
                                        <Th>Vahid</Th>
                                      </Tr>
                                    </Thead>
                                    <Tbody>
                                      { items.map((item, idx) => (
                                        <Tr key={ idx }>
                                          <Td>
                                            { item.product?.name || item.productName || '-' }
                                          </Td>
                                          <Td>
                                            <Text fontSize="xs" color="gray.600">
                                              { item.product?.code || item.productCode || '-' }
                                            </Text>
                                          </Td>
                                          <Td>
                                            <Text fontWeight="semibold">
                                              { item.quantity || 0 }
                                            </Text>
                                          </Td>
                                          <Td>
                                            { item.product?.unit || item.unit || 'ədəd' }
                                          </Td>
                                        </Tr>
                                      )) }
                                    </Tbody>
                                  </Table>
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

        <Modal isOpen={ isOpen } onClose={ onClose } size="2xl" scrollBehavior="inside">
          <ModalOverlay />
          <ModalContent maxH="90vh">
            <ModalHeader>Yeni Stok Hərəkəti</ModalHeader>
            <ModalCloseButton />
            <ModalBody pb={ 6 }>
              <VStack spacing={ 4 } align="stretch">
                {/* Hərəkət növü */ }
                <FormControl isRequired>
                  <FormLabel>Hərəkət Növü *</FormLabel>
                  <Select
                    placeholder="Hərəkət növü seçin"
                    value={ movementType }
                    onChange={ (e) => {
                      setMovementType(e.target.value);
                      // Reset warehouse selections when type changes
                      setSourceWarehouseId('');
                      setTargetWarehouseId('');
                    } }
                    bg="white"
                  >
                    <option value="STOCK_IN">Stok Girişi</option>
                    <option value="STOCK_OUT">Stok Çıxışı</option>
                    <option value="TRANSFER">Transfer</option>
                  </Select>
                </FormControl>

                {/* Anbar seçimi */ }
                <HStack spacing={ 3 }>
                  { (movementType === 'TRANSFER' || movementType === 'STOCK_OUT') && (
                    <FormControl isRequired flex={ 1 }>
                      <FormLabel>Mənbə Anbar *</FormLabel>
                      <Select
                        placeholder="Mənbə anbar seçin"
                        value={ sourceWarehouseId }
                        onChange={ (e) => setSourceWarehouseId(e.target.value) }
                        bg="white"
                      >
                        { warehouses.map((warehouse) => (
                          <option key={ warehouse.id } value={ warehouse.id }>
                            { warehouse.name } ({ warehouse.code })
                          </option>
                        )) }
                      </Select>
                    </FormControl>
                  ) }
                  { (movementType === 'STOCK_IN' || movementType === 'TRANSFER') && (
                    <FormControl isRequired flex={ 1 }>
                      <FormLabel>Hədəf Anbar *</FormLabel>
                      <Select
                        placeholder="Hədəf anbar seçin"
                        value={ targetWarehouseId }
                        onChange={ (e) => setTargetWarehouseId(e.target.value) }
                        bg="white"
                      >
                        { warehouses.map((warehouse) => (
                          <option key={ warehouse.id } value={ warehouse.id }>
                            { warehouse.name } ({ warehouse.code })
                          </option>
                        )) }
                      </Select>
                    </FormControl>
                  ) }
                </HStack>

                {/* Tarix */ }
                <FormControl>
                  <FormLabel>Tarix</FormLabel>
                  <Input
                    type="datetime-local"
                    value={ movementDate }
                    onChange={ (e) => setMovementDate(e.target.value) }
                    bg="white"
                  />
                </FormControl>

                <Divider />

                {/* Hərəkət məhsulları */ }
                <Box>
                  <Heading size="sm" mb={ 3 } color="gray.700">
                    Hərəkət Məhsulları *
                  </Heading>

                  {/* Məhsul əlavə et */ }
                  <HStack spacing={ 2 } mb={ 4 }>
                    <FormControl flex={ 2 }>
                      <Select
                        placeholder="Məhsul seçin"
                        value={ selectedProductId }
                        onChange={ (e) => setSelectedProductId(e.target.value) }
                        bg="white"
                      >
                        { products
                          .filter(p => !movementItems.find(item => item.productId === p.id))
                          .map((product) => (
                            <option key={ product.id } value={ product.id }>
                              { product.name } ({ product.code }) - { product.unit }
                            </option>
                          )) }
                      </Select>
                    </FormControl>
                    <FormControl flex={ 1 }>
                      <Input
                        type="number"
                        step="0.001"
                        min="0.001"
                        placeholder="Miqdar"
                        value={ itemQuantity }
                        onChange={ (e) => setItemQuantity(e.target.value) }
                        bg="white"
                      />
                    </FormControl>
                    <Button
                      colorScheme="green"
                      onClick={ addMovementItem }
                      isDisabled={ !selectedProductId || !itemQuantity }
                    >
                      Əlavə Et
                    </Button>
                  </HStack>

                  {/* Seçilmiş məhsul üçün mövcud stok məlumatları */ }
                  { selectedProductId && (
                    <Box mb={ 4 } p={ 3 } bg="blue.50" borderRadius="md">
                      <Text fontSize="sm" fontWeight="semibold" mb={ 2 }>
                        Seçilmiş məhsulun sistemdə mövcud stoku:
                      </Text>
                      { selectedProductStocks.length === 0 ? (
                        <Text fontSize="sm" color="gray.600">
                          Bu məhsul üçün sistemdə stok məlumatı yoxdur. Əgər anbarınızda fiziki stok
                          varsa, əvvəlcə <strong>Stok Əlavə Et</strong> bölməsindən sistemə əlavə
                          etməlisiniz.
                        </Text>
                      ) : (
                        <>
                          <HStack spacing={ 2 } flexWrap="wrap" mb={ 2 }>
                            { selectedProductStocks.map((stock) => (
                              <Badge
                                key={ stock.id }
                                colorScheme="blue"
                                p={ 2 }
                                fontSize="xs"
                              >
                                { stock.warehouse?.name || stock.warehouseName }:{ ' ' }
                                { stock.availableQuantity || stock.quantity || 0 }{ ' ' }
                                {
                                  products.find(p => p.id === Number(selectedProductId))?.unit ||
                                  ''
                                }
                              </Badge>
                            )) }
                          </HStack>
                          <Text fontSize="sm" color="blue.700">
                            Ümumi sistem stok: <strong>{ selectedProductTotalStock }</strong>{ ' ' }
                            {
                              products.find(p => p.id === Number(selectedProductId))?.unit ||
                              ''
                            }
                          </Text>
                        </>
                      ) }
                    </Box>
                  ) }

                  {/* Məhsul siyahısı */ }
                  { movementItems.length > 0 ? (
                    <TableContainer>
                      <Table variant="simple" size="sm">
                        <Thead>
                          <Tr>
                            <Th>Məhsul</Th>
                            <Th>Miqdar</Th>
                            <Th>Vahid</Th>
                            <Th>Əməliyyat</Th>
                          </Tr>
                        </Thead>
                        <Tbody>
                          { movementItems.map((item, index) => (
                            <Tr key={ index }>
                              <Td>
                                <Box>
                                  <Text fontWeight="semibold" fontSize="sm">
                                    { item.productName }
                                  </Text>
                                  <Text fontSize="xs" color="gray.500">
                                    { item.productCode }
                                  </Text>
                                </Box>
                              </Td>
                              <Td>{ item.quantity }</Td>
                              <Td>{ item.unit }</Td>
                              <Td>
                                <IconButton
                                  icon={ <FiTrash2 /> }
                                  size="sm"
                                  colorScheme="red"
                                  variant="ghost"
                                  aria-label="Sil"
                                  onClick={ () => removeMovementItem(index) }
                                />
                              </Td>
                            </Tr>
                          )) }
                        </Tbody>
                      </Table>
                    </TableContainer>
                  ) : (
                    <Box textAlign="center" py={ 4 } bg="gray.50" borderRadius="md">
                      <Text color="gray.500" fontSize="sm">
                        Hələ heç bir məhsul əlavə edilməyib
                      </Text>
                    </Box>
                  ) }
                </Box>

                <Divider />

                {/* Qeydlər */ }
                <FormControl>
                  <FormLabel>Qeydlər</FormLabel>
                  <Textarea
                    placeholder="Hərəkət haqqında əlavə qeydlər..."
                    value={ notes }
                    onChange={ (e) => setNotes(e.target.value) }
                    rows={ 3 }
                    bg="white"
                  />
                </FormControl>
              </VStack>
            </ModalBody>
            <HStack justify="flex-end" p={ 4 } borderTop="1px" borderColor="gray.200">
              <Button variant="ghost" mr={ 2 } onClick={ onClose } leftIcon={ <FiX /> }>
                Ləğv et
              </Button>
              <Button
                colorScheme="blue"
                onClick={ handleCreateMovement }
                isLoading={ submitting }
                leftIcon={ <FiPlus /> }
                isDisabled={ !movementType || movementItems.length === 0 }
              >
                Hərəkət Yarat
              </Button>
            </HStack>
          </ModalContent>
        </Modal>
      </Box>
    </MainLayout>
  );
};

export default StockMovements;
