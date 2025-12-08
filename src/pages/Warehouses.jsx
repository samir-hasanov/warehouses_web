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
  Textarea,
  useToast,
} from '@chakra-ui/react';
import { FiPlus, FiEdit, FiTrash2, FiEye } from 'react-icons/fi';
import MainLayout from '../components/layout/MainLayout';
import { warehouseService } from '../services/warehouseService';

const Warehouses = () => {
  const [warehouses, setWarehouses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedWarehouse, setSelectedWarehouse] = useState(null);
  const { isOpen, onOpen, onClose } = useDisclosure();
  const toast = useToast();

  useEffect(() => {
    loadWarehouses();
  }, []);

  const loadWarehouses = async () => {
    try {
      // const response = await warehouseService.getAll();
      // setWarehouses(response.data);
      // Mock data
      setWarehouses([
        {
          id: 1,
          code: 'WH-001',
          name: 'Mərkəzi Anbar',
          city: 'Bakı',
          country: 'Azərbaycan',
          isActive: true,
        },
      ]);
      setLoading(false);
    } catch (error) {
      toast({
        title: 'Xəta',
        description: 'Anbarlar yüklənərkən xəta baş verdi',
        status: 'error',
        duration: 3000,
      });
      setLoading(false);
    }
  };

  const handleEdit = (warehouse) => {
    setSelectedWarehouse(warehouse);
    onOpen();
  };

  const handleDelete = async (id) => {
    try {
      // await warehouseService.delete(id);
      toast({
        title: 'Uğurlu',
        description: 'Anbar silindi',
        status: 'success',
        duration: 3000,
      });
      loadWarehouses();
    } catch (error) {
      toast({
        title: 'Xəta',
        description: 'Anbar silinərkən xəta baş verdi',
        status: 'error',
        duration: 3000,
      });
    }
  };

  return (
    <MainLayout>
      <Box>
        <HStack justify="space-between" mb={6}>
          <Heading size="lg">Anbarlar</Heading>
          <Button
            leftIcon={<FiPlus />}
            colorScheme="blue"
            onClick={() => {
              setSelectedWarehouse(null);
              onOpen();
            }}
          >
            Yeni Anbar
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
                    <Th>Şəhər</Th>
                    <Th>Ölkə</Th>
                    <Th>Status</Th>
                    <Th>Əməliyyatlar</Th>
                  </Tr>
                </Thead>
                <Tbody>
                  {warehouses.map((warehouse) => (
                    <Tr key={warehouse.id}>
                      <Td>{warehouse.code}</Td>
                      <Td>{warehouse.name}</Td>
                      <Td>{warehouse.city}</Td>
                      <Td>{warehouse.country}</Td>
                      <Td>
                        <Badge
                          colorScheme={warehouse.isActive ? 'green' : 'red'}
                        >
                          {warehouse.isActive ? 'Aktiv' : 'Qeyri-aktiv'}
                        </Badge>
                      </Td>
                      <Td>
                        <HStack spacing={2}>
                          <IconButton
                            icon={<FiEye />}
                            size="sm"
                            aria-label="Bax"
                          />
                          <IconButton
                            icon={<FiEdit />}
                            size="sm"
                            colorScheme="blue"
                            aria-label="Düzəlt"
                            onClick={() => handleEdit(warehouse)}
                          />
                          <IconButton
                            icon={<FiTrash2 />}
                            size="sm"
                            colorScheme="red"
                            aria-label="Sil"
                            onClick={() => handleDelete(warehouse.id)}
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
              {selectedWarehouse ? 'Anbarı Düzəlt' : 'Yeni Anbar'}
            </ModalHeader>
            <ModalCloseButton />
            <ModalBody pb={6}>
              <FormControl mb={4}>
                <FormLabel>Kod</FormLabel>
                <Input
                  defaultValue={selectedWarehouse?.code}
                  placeholder="Anbar kodu"
                />
              </FormControl>
              <FormControl mb={4}>
                <FormLabel>Ad</FormLabel>
                <Input
                  defaultValue={selectedWarehouse?.name}
                  placeholder="Anbar adı"
                />
              </FormControl>
              <FormControl mb={4}>
                <FormLabel>Təsvir</FormLabel>
                <Textarea
                  defaultValue={selectedWarehouse?.description}
                  placeholder="Təsvir"
                />
              </FormControl>
              <FormControl mb={4}>
                <FormLabel>Ünvan</FormLabel>
                <Input
                  defaultValue={selectedWarehouse?.address}
                  placeholder="Ünvan"
                />
              </FormControl>
              <HStack>
                <FormControl>
                  <FormLabel>Şəhər</FormLabel>
                  <Input
                    defaultValue={selectedWarehouse?.city}
                    placeholder="Şəhər"
                  />
                </FormControl>
                <FormControl>
                  <FormLabel>Ölkə</FormLabel>
                  <Input
                    defaultValue={selectedWarehouse?.country}
                    placeholder="Ölkə"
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

export default Warehouses;
