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
  Select,
  useToast,
  Text,
  Spinner,
  Center,
} from '@chakra-ui/react';
import { FiPlus, FiEdit, FiTrash2 } from 'react-icons/fi';
import MainLayout from '../components/layout/MainLayout';
import { discountService } from '../services/discountService';

const Discounts = () => {
  const [discounts, setDiscounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDiscount, setSelectedDiscount] = useState(null);
  const { isOpen, onOpen, onClose } = useDisclosure();
  const toast = useToast();

  useEffect(() => {
    loadDiscounts();
  }, []);

  const loadDiscounts = async () => {
    setLoading(true);
    try {
      const response = await discountService.getAll();
      setDiscounts(response.data || []);
    } catch (error) {
      console.error('Endirimlər yüklənərkən xəta:', error);
      setDiscounts([]);
      // 404 xətası zamanı toast göstərmə (məlumat yoxdur, xəta deyil)
      if (error.response?.status !== 404) {
      toast({
        title: 'Xəta',
        description: error.response?.data?.message || 'Endirimlər yüklənərkən xəta baş verdi',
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
          <Heading size="lg">Endirimlər</Heading>
          <Button
            leftIcon={<FiPlus />}
            colorScheme="blue"
            onClick={() => {
              setSelectedDiscount(null);
              onOpen();
            }}
          >
            Yeni Endirim
          </Button>
        </HStack>

        <Card>
          <CardBody>
            {loading ? (
              <Center py={8}>
                <Spinner size="xl" color="blue.500" />
              </Center>
            ) : discounts.length === 0 ? (
              <Box textAlign="center" py={8}>
                <Text fontSize="lg" color="gray.500" mb={4}>
                  Endirim məlumatı tapılmadı
                </Text>
                <Button
                  leftIcon={<FiPlus />}
                  colorScheme="blue"
                  onClick={() => {
                    setSelectedDiscount(null);
                    onOpen();
                  }}
                >
                  İlk Endirimi Əlavə Et
                </Button>
              </Box>
            ) : (
            <TableContainer>
              <Table variant="simple">
                <Thead>
                  <Tr>
                    <Th>Kod</Th>
                    <Th>Ad</Th>
                    <Th>Növ</Th>
                    <Th>Dəyər</Th>
                    <Th>Başlanğıc</Th>
                    <Th>Bitmə</Th>
                    <Th>İstifadə</Th>
                    <Th>Status</Th>
                    <Th>Əməliyyatlar</Th>
                  </Tr>
                </Thead>
                <Tbody>
                    {discounts.map((discount) => (
                      <Tr key={discount.id}>
                        <Td>{discount.code}</Td>
                        <Td>{discount.name || discount.description}</Td>
                        <Td>
                          <Badge>
                            {discount.discountType === 'PERCENTAGE' || discount.type === 'PERCENTAGE' ? 'Faiz' : 'Məbləğ'}
                          </Badge>
                        </Td>
                        <Td>
                          {(discount.discountType === 'PERCENTAGE' || discount.type === 'PERCENTAGE')
                            ? `${discount.discountValue || discount.value || 0}%`
                            : `${discount.discountValue || discount.value || 0} AZN`}
                        </Td>
                        <Td>
                          {discount.startDate
                            ? new Date(discount.startDate).toLocaleDateString('az-AZ')
                            : '-'}
                        </Td>
                        <Td>
                          {discount.endDate
                            ? new Date(discount.endDate).toLocaleDateString('az-AZ')
                            : '-'}
                        </Td>
                        <Td>
                          {discount.usageCount || 0} / {discount.usageLimit || discount.maxUsage || '∞'}
                        </Td>
                        <Td>
                          <Badge
                            colorScheme={discount.isActive !== false ? 'green' : 'red'}
                          >
                            {discount.isActive !== false ? 'Aktiv' : 'Qeyri-aktiv'}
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
                                setSelectedDiscount(discount);
                                onOpen();
                              }}
                            />
                            <IconButton
                              icon={<FiTrash2 />}
                              size="sm"
                              colorScheme="red"
                              aria-label="Sil"
                              onClick={async () => {
                                if (window.confirm('Bu endirimi silmək istədiyinizə əminsiniz?')) {
                                  try {
                                    await discountService.delete(discount.id);
                                    toast({
                                      title: 'Uğurlu',
                                      description: 'Endirim silindi',
                                      status: 'success',
                                      duration: 3000,
                                    });
                                    loadDiscounts();
                                  } catch (error) {
                                    toast({
                                      title: 'Xəta',
                                      description: 'Endirim silinərkən xəta baş verdi',
                                      status: 'error',
                                      duration: 3000,
                                    });
                                  }
                                }
                              }}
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

        <Modal isOpen={isOpen} onClose={onClose} size="xl">
          <ModalOverlay />
          <ModalContent>
            <ModalHeader>
              {selectedDiscount ? 'Endirimi Düzəlt' : 'Yeni Endirim'}
            </ModalHeader>
            <ModalCloseButton />
            <ModalBody pb={6}>
              <FormControl mb={4}>
                <FormLabel>Kod</FormLabel>
                <Input
                  defaultValue={selectedDiscount?.code}
                  placeholder="Endirim kodu"
                />
              </FormControl>
              <FormControl mb={4}>
                <FormLabel>Ad</FormLabel>
                <Input
                  defaultValue={selectedDiscount?.name}
                  placeholder="Endirim adı"
                />
              </FormControl>
              <HStack mb={4}>
                <FormControl>
                  <FormLabel>Növ</FormLabel>
                  <Select defaultValue={selectedDiscount?.discountType || 'PERCENTAGE'}>
                    <option value="PERCENTAGE">Faiz</option>
                    <option value="FIXED_AMOUNT">Məbləğ</option>
                  </Select>
                </FormControl>
                <FormControl>
                  <FormLabel>Dəyər</FormLabel>
                  <Input
                    type="number"
                    defaultValue={selectedDiscount?.discountValue}
                    placeholder="Dəyər"
                  />
                </FormControl>
              </HStack>
            </ModalBody>
          </ModalContent>
        </Modal>
      </Box>
    </MainLayout>
  );
};

export default Discounts;
