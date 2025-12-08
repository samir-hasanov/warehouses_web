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
    try {
      // const response = await discountService.getAll();
      // setDiscounts(response.data);
      // Mock data
      setDiscounts([
        {
          id: 1,
          code: 'SUMMER2024',
          name: 'Yay Endirimi',
          discountType: 'PERCENTAGE',
          discountValue: 15,
          startDate: '2024-06-01',
          endDate: '2024-08-31',
          isActive: true,
          usageCount: 45,
          usageLimit: 100,
        },
      ]);
      setLoading(false);
    } catch (error) {
      toast({
        title: 'Xəta',
        description: 'Endirimlər yüklənərkən xəta baş verdi',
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
                      <Td>{discount.name}</Td>
                      <Td>
                        <Badge>
                          {discount.discountType === 'PERCENTAGE' ? 'Faiz' : 'Məbləğ'}
                        </Badge>
                      </Td>
                      <Td>
                        {discount.discountType === 'PERCENTAGE'
                          ? `${discount.discountValue}%`
                          : `${discount.discountValue} AZN`}
                      </Td>
                      <Td>{new Date(discount.startDate).toLocaleDateString('az-AZ')}</Td>
                      <Td>{new Date(discount.endDate).toLocaleDateString('az-AZ')}</Td>
                      <Td>
                        {discount.usageCount} / {discount.usageLimit || '∞'}
                      </Td>
                      <Td>
                        <Badge
                          colorScheme={discount.isActive ? 'green' : 'red'}
                        >
                          {discount.isActive ? 'Aktiv' : 'Qeyri-aktiv'}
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
                          />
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
