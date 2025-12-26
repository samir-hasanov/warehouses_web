import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardBody,
  Heading,
  VStack,
  HStack,
  Button,
  Input,
  FormControl,
  FormLabel,
  Text,
  Badge,
  useToast,
  Alert,
  AlertIcon,
  AlertTitle,
  AlertDescription,
  Divider,
  IconButton,
} from '@chakra-ui/react';
import { FiCamera, FiCheck, FiX } from 'react-icons/fi';
import MainLayout from '../components/layout/MainLayout';
import BarcodeScanner from '../components/barcode/BarcodeScanner';
import { warehouseService } from '../services/warehouseService';
import { productService } from '../services/productService';
import { stockMovementService } from '../services/stockMovementService';

const StockIn = () => {
  const [step, setStep] = useState(1); // 1: Anbar seçimi, 2: Məhsul scan, 3: Miqdar
  const [selectedWarehouse, setSelectedWarehouse] = useState(null);
  const [scannedProduct, setScannedProduct] = useState(null);
  const [scannedBarcode, setScannedBarcode] = useState(null); // Scan edilən barcode-u saxla
  const [quantity, setQuantity] = useState('');
  const [unitCost, setUnitCost] = useState('');
  const [notes, setNotes] = useState('');
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [scanningFor, setScanningFor] = useState(null); // 'warehouse' or 'product'
  const [loading, setLoading] = useState(false);
  const [warehouses, setWarehouses] = useState([]);
  const toast = useToast();

  useEffect(() => {
    loadWarehouses();
  }, []);

  const loadWarehouses = async () => {
    try {
      const response = await warehouseService.getAll();
      setWarehouses(response.data);
    } catch (error) {
      toast({
        title: 'Xəta',
        description: 'Anbarlar yüklənərkən xəta baş verdi',
        status: 'error',
        duration: 3000,
      });
    }
  };

  const handleWarehouseScan = async (barcode) => {
    setIsScannerOpen(false);
    setLoading(true);
    try {
      // Barcode-u təmizlə: boşluqları sil və trim et
      const cleanedBarcode = barcode ? barcode.replace(/\s+/g, '').trim() : '';
      
      if (!cleanedBarcode) {
        toast({
          title: 'Xəta',
          description: 'Anbar kodu boşdur. Zəhmət olmasa barcode-u yenidən scan edin.',
          status: 'error',
          duration: 3000,
        });
        setLoading(false);
        return;
      }

      // Barcode anbar kodu kimi istifadə edilir
      const response = await warehouseService.getByCode(cleanedBarcode);
      const warehouse = response.data;
      setSelectedWarehouse(warehouse);
      setStep(2);
      toast({
        title: 'Uğurlu',
        description: `Anbar seçildi: ${warehouse.name}`,
        status: 'success',
        duration: 2000,
      });
    } catch (error) {
      console.error('Warehouse scan xətası:', error);
      toast({
        title: 'Xəta',
        description:
          error.response?.data?.message ||
          `Anbar tapılmadı. Barcode: ${barcode}. Zəhmət olmasa anbar barcode-unu yoxlayın.`,
        status: 'error',
        duration: 5000,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleProductScan = async (barcode) => {
    setIsScannerOpen(false);
    setLoading(true);
    try {
      // Barcode-u təmizlə: boşluqları, tire və digər simvolları sil
      let cleanedBarcode = barcode ? String(barcode).trim() : '';
      
      // Bütün boşluqları, tire və digər simvolları sil (yalnız rəqəmlər və hərflər)
      cleanedBarcode = cleanedBarcode.replace(/[\s\-_\.]/g, '');
      
      if (!cleanedBarcode) {
        toast({
          title: 'Xəta',
          description: 'Barcode boşdur. Zəhmət olmasa barcode-u yenidən scan edin.',
          status: 'error',
          duration: 3000,
        });
        setLoading(false);
        return;
      }

      console.log('Barcode axtarışı:', cleanedBarcode);

      // Əvvəlcə barcode ilə axtar
      let response;
      try {
        response = await productService.getByBarcode(cleanedBarcode);
      } catch (barcodeError) {
        // Əgər barcode ilə tapılmadısa, kod kimi də yoxla
        console.log('Barcode ilə tapılmadı, kod kimi yoxlanılır:', cleanedBarcode);
        try {
          response = await productService.getByCode(cleanedBarcode);
        } catch (codeError) {
          // Hər iki cəhd uğursuz oldu
          throw barcodeError;
        }
      }

      const product = response.data;
      
      if (!product) {
        throw new Error('Məhsul tapılmadı');
      }

      setScannedProduct(product);
      setScannedBarcode(cleanedBarcode); // Təmizlənmiş barcode-u saxla
      setStep(3);
      toast({
        title: 'Uğurlu',
        description: `Məhsul tapıldı: ${product.name}`,
        status: 'success',
        duration: 2000,
      });
    } catch (error) {
      console.error('Barcode scan xətası:', error);
      console.error('Error response:', error.response);
      
      const errorMessage = error.response?.data?.message || 
                          error.response?.data?.error ||
                          `Məhsul tapılmadı. Barcode: ${barcode}`;
      
      toast({
        title: 'Xəta',
        description: (
          <Box>
            <Text mb={1}>{errorMessage}</Text>
            <Text fontSize="sm" color="gray.500">
              Axtarılan barcode: {barcode}
            </Text>
            <Text fontSize="sm" color="orange.500" mt={1}>
              Zəhmət olmasa barcode-u yoxlayın və ya məhsulu əvvəlcə sistemə əlavə edin.
            </Text>
          </Box>
        ),
        status: 'error',
        duration: 7000,
        isClosable: true,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async () => {
    if (!selectedWarehouse || !scannedProduct || !quantity || parseFloat(quantity) <= 0) {
      toast({
        title: 'Xəta',
        description: 'Zəhmət olmasa bütün məlumatları doldurun',
        status: 'error',
        duration: 3000,
      });
      return;
    }

    setLoading(true);
    try {
      const request = {
        warehouseId: selectedWarehouse.id,
        productBarcode: scannedBarcode, // Scan edilən barcode-u göndər
        quantity: parseFloat(quantity),
        unitCost: unitCost ? parseFloat(unitCost) : null,
        notes: notes,
      };

      const response = await stockMovementService.addStockByBarcode(request);
      const movement = response.data;

      toast({
        title: 'Uğurlu! ✅',
        description: (
          <Box>
            <Text fontWeight="bold" mb={1}>
              Stok uğurla əlavə edildi!
            </Text>
            <Text fontSize="sm">
              Hərəkət №: {movement.movementNumber}
            </Text>
            <Text fontSize="sm" mt={1}>
              {scannedProduct.name} - {quantity} {scannedProduct.unit} → {selectedWarehouse.name}
            </Text>
          </Box>
        ),
        status: 'success',
        duration: 7000,
        isClosable: true,
      });

      // Reset form
      resetForm();
    } catch (error) {
      toast({
        title: 'Xəta',
        description:
          error.response?.data?.message ||
          'Stok əlavə edilərkən xəta baş verdi',
        status: 'error',
        duration: 3000,
      });
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setStep(1);
    setSelectedWarehouse(null);
    setScannedProduct(null);
    setScannedBarcode(null);
    setQuantity('');
    setUnitCost('');
    setNotes('');
  };

  const handleManualInput = (type, value) => {
    if (type === 'warehouse') {
      handleWarehouseScan(value);
    } else if (type === 'product') {
      // Manual input üçün də barcode-u təmizlə
      let cleanedBarcode = value ? String(value).trim() : '';
      cleanedBarcode = cleanedBarcode.replace(/[\s\-_\.]/g, '');
      if (cleanedBarcode) {
      handleProductScan(cleanedBarcode);
      } else {
        toast({
          title: 'Xəta',
          description: 'Zəhmət olmasa barcode daxil edin',
          status: 'error',
          duration: 3000,
        });
      }
    }
  };

  return (
    <MainLayout>
      <Box>
        <Heading mb={6} size="lg">
          Stok Əlavə Et (Barcode Scanner)
        </Heading>

        <Card>
          <CardBody>
            <VStack spacing={6} align="stretch">
              {/* Step 1: Anbar Seçimi */}
              {step === 1 && (
                <Box>
                  <HStack mb={4} justify="space-between">
                    <Heading size="md">1. Anbar Seçin</Heading>
                    <Badge colorScheme="blue" fontSize="md">
                      Addım 1/3
                    </Badge>
                  </HStack>

                  <VStack spacing={4} align="stretch">
                    <Alert status="info" borderRadius="md" mb={2}>
                      <AlertIcon />
                      <AlertDescription>
                        <Text fontSize="sm">
                          <strong>Qeyd:</strong> Bu addımda anbar barcode-unu scan edin. Məhsul barcode-unu növbəti addımda scan edəcəksiniz.
                        </Text>
                      </AlertDescription>
                    </Alert>
                    <Button
                      leftIcon={<FiCamera />}
                      colorScheme="blue"
                      size="lg"
                      onClick={() => {
                        setScanningFor('warehouse');
                        setIsScannerOpen(true);
                      }}
                      isLoading={loading}
                    >
                      Anbar Barcode-u Scan Edin
                    </Button>

                    <Divider />

                    <Text fontSize="sm" color="gray.600" textAlign="center">
                      və ya
                    </Text>

                    <FormControl>
                      <FormLabel>Anbar Kodu (Manual)</FormLabel>
                      <HStack>
                        <Input
                          placeholder="Anbar kodunu daxil edin"
                          onKeyPress={(e) => {
                            if (e.key === 'Enter') {
                              handleManualInput('warehouse', e.target.value);
                            }
                          }}
                        />
                        <Button
                          onClick={() => {
                            const input = document.querySelector(
                              'input[placeholder="Anbar kodunu daxil edin"]',
                            );
                            if (input?.value) {
                              handleManualInput('warehouse', input.value);
                            }
                          }}
                        >
                          Təsdiqlə
                        </Button>
                      </HStack>
                    </FormControl>

                    {selectedWarehouse && (
                      <Alert status="success" borderRadius="md">
                        <AlertIcon />
                        <Box>
                          <AlertTitle>Anbar Seçildi! ✅</AlertTitle>
                          <AlertDescription>
                            <Text fontWeight="semibold" fontSize="md">
                              {selectedWarehouse.name}
                            </Text>
                            <Text fontSize="sm" color="gray.600" mt={1}>
                              Kod: {selectedWarehouse.code}
                            </Text>
                            {selectedWarehouse.city && (
                              <Text fontSize="sm" color="gray.600">
                                Şəhər: {selectedWarehouse.city}
                              </Text>
                            )}
                          </AlertDescription>
                        </Box>
                      </Alert>
                    )}
                  </VStack>
                </Box>
              )}

              {/* Step 2: Məhsul Scan */}
              {step === 2 && (
                <Box>
                  <HStack mb={4} justify="space-between">
                    <Heading size="md">2. Məhsul Scan Edin</Heading>
                    <Badge colorScheme="blue" fontSize="md">
                      Addım 2/3
                    </Badge>
                  </HStack>

                  {selectedWarehouse && (
                    <Alert status="info" mb={4} borderRadius="md">
                      <AlertIcon />
                      <AlertDescription>
                        Seçilmiş anbar: <strong>{selectedWarehouse.name}</strong>
                      </AlertDescription>
                    </Alert>
                  )}

                  <VStack spacing={4} align="stretch">
                    <Alert status="info" borderRadius="md" mb={2}>
                      <AlertIcon />
                      <AlertDescription>
                        <Text fontSize="sm">
                          <strong>Qeyd:</strong> İndi məhsul barcode-unu scan edin. Məhsulun sistemdə qeydiyyatdan keçmiş olması lazımdır.
                        </Text>
                      </AlertDescription>
                    </Alert>
                    <Button
                      leftIcon={<FiCamera />}
                      colorScheme="green"
                      size="lg"
                      onClick={() => {
                        setScanningFor('product');
                        setIsScannerOpen(true);
                      }}
                      isLoading={loading}
                    >
                      Məhsul Barcode-u Scan Edin
                    </Button>

                    <Divider />

                    <Text fontSize="sm" color="gray.600" textAlign="center">
                      və ya
                    </Text>

                    <FormControl>
                      <FormLabel>Məhsul Barcode (Manual)</FormLabel>
                      <HStack>
                        <Input
                          placeholder="Məhsul barcode-u daxil edin"
                          onKeyPress={(e) => {
                            if (e.key === 'Enter') {
                              handleManualInput('product', e.target.value);
                            }
                          }}
                        />
                        <Button
                          onClick={() => {
                            const input = document.querySelector(
                              'input[placeholder="Məhsul barcode-u daxil edin"]',
                            );
                            if (input?.value) {
                              handleManualInput('product', input.value);
                            }
                          }}
                        >
                          Təsdiqlə
                        </Button>
                      </HStack>
                    </FormControl>

                    {scannedProduct && (
                      <Alert status="success" borderRadius="md">
                        <AlertIcon />
                        <Box>
                          <AlertTitle>Məhsul Tapıldı! ✅</AlertTitle>
                          <AlertDescription>
                            <Text fontWeight="semibold" fontSize="md">
                              {scannedProduct.name}
                            </Text>
                            <Text fontSize="sm" color="gray.600" mt={1}>
                              Kod: {scannedProduct.code} | Vahid: {scannedProduct.unit}
                            </Text>
                            {scannedProduct.brand && (
                              <Text fontSize="sm" color="gray.600">
                                Brend: {scannedProduct.brand}
                              </Text>
                            )}
                          </AlertDescription>
                        </Box>
                      </Alert>
                    )}

                    <HStack>
                      <Button
                        variant="outline"
                        onClick={() => setStep(1)}
                        leftIcon={<FiX />}
                      >
                        Geri
                      </Button>
                    </HStack>
                  </VStack>
                </Box>
              )}

              {/* Step 3: Miqdar və Təsdiq */}
              {step === 3 && (
                <Box>
                  <HStack mb={4} justify="space-between">
                    <Heading size="md">3. Miqdar və Təsdiq</Heading>
                    <Badge colorScheme="blue" fontSize="md">
                      Addım 3/3
                    </Badge>
                  </HStack>

                  {selectedWarehouse && scannedProduct && (
                    <VStack spacing={4} align="stretch" mb={6}>
                      <Alert status="info" borderRadius="md">
                        <AlertIcon />
                        <Box>
                          <Text fontSize="md" fontWeight="bold" mb={2}>
                            Seçilmiş Məlumatlar:
                          </Text>
                          <Text>
                            <strong>Anbar:</strong> {selectedWarehouse.name} ({selectedWarehouse.code})
                          </Text>
                          <Text>
                            <strong>Məhsul:</strong> {scannedProduct.name}
                          </Text>
                          <Text fontSize="sm" color="gray.600">
                            Məhsul Kodu: {scannedProduct.code} | Vahid: {scannedProduct.unit}
                          </Text>
                        </Box>
                      </Alert>
                    </VStack>
                  )}

                  <VStack spacing={4} align="stretch">
                    <FormControl isRequired>
                      <FormLabel>
                        Miqdar ({scannedProduct?.unit || 'vahid'}) *
                      </FormLabel>
                      <Input
                        type="number"
                        step="0.001"
                        placeholder="Məs: 100"
                        value={quantity}
                        onChange={(e) => setQuantity(e.target.value)}
                        min="0"
                        size="lg"
                        fontSize="lg"
                        autoFocus
                      />
                      <Text fontSize="xs" color="gray.500" mt={1}>
                        Məsələn: 100 ədəd HP Model 200 kompüter üçün "100" daxil edin
                      </Text>
                    </FormControl>

                    <FormControl>
                      <FormLabel>Vahid Maya Dəyəri (AZN) - İstəyə bağlı</FormLabel>
                      <Input
                        type="number"
                        step="0.01"
                        placeholder="0.00"
                        value={unitCost}
                        onChange={(e) => setUnitCost(e.target.value)}
                        min="0"
                      />
                    </FormControl>

                    <FormControl>
                      <FormLabel>Qeydlər - İstəyə bağlı</FormLabel>
                      <Input
                        placeholder="Qeydlər daxil edin"
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                      />
                    </FormControl>

                    <HStack spacing={4}>
                      <Button
                        variant="outline"
                        onClick={() => setStep(2)}
                        leftIcon={<FiX />}
                        flex={1}
                      >
                        Geri
                      </Button>
                      <Button
                        colorScheme="green"
                        onClick={handleSubmit}
                        isLoading={loading}
                        leftIcon={<FiCheck />}
                        flex={2}
                      >
                        Stok Əlavə Et
                      </Button>
                    </HStack>
                  </VStack>
                </Box>
              )}
            </VStack>
          </CardBody>
        </Card>

        {/* Barcode Scanner Modal */}
        <BarcodeScanner
          isOpen={isScannerOpen}
          onScanSuccess={
            scanningFor === 'warehouse' ? handleWarehouseScan : handleProductScan
          }
          onClose={() => setIsScannerOpen(false)}
        />
      </Box>
    </MainLayout>
  );
};

export default StockIn;
