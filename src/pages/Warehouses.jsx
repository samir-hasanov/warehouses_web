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
  InputGroup,
  InputLeftElement,
  Textarea,
  useToast,
  Text,
  Spinner,
  Center,
  AlertDialog,
  AlertDialogBody,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogContent,
  AlertDialogOverlay,
} from '@chakra-ui/react';
import { FiPlus, FiEdit, FiTrash2, FiSearch } from 'react-icons/fi';
import MainLayout from '../components/layout/MainLayout';
import { warehouseService } from '../services/warehouseService';

const Warehouses = () => {
  const [warehouses, setWarehouses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedWarehouse, setSelectedWarehouse] = useState(null);
  const [deleteWarehouseId, setDeleteWarehouseId] = useState(null);
  
  // Form state
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [country, setCountry] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [isActive, setIsActive] = useState(true);

  const { isOpen, onOpen, onClose } = useDisclosure();
  const { isOpen: isDeleteOpen, onOpen: onDeleteOpen, onClose: onDeleteClose } = useDisclosure();
  const cancelRef = React.useRef();
  const toast = useToast();

  useEffect(() => {
    loadWarehouses();
  }, []);

  useEffect(() => {
    if (selectedWarehouse && isOpen) {
      // Edit mode
      setCode(selectedWarehouse.code || '');
      setName(selectedWarehouse.name || '');
      setDescription(selectedWarehouse.description || '');
      setAddress(selectedWarehouse.address || '');
      setCity(selectedWarehouse.city || '');
      setCountry(selectedWarehouse.country || '');
      setPhone(selectedWarehouse.phone || '');
      setEmail(selectedWarehouse.email || '');
      setIsActive(selectedWarehouse.isActive !== undefined ? selectedWarehouse.isActive : true);
    } else if (!selectedWarehouse && isOpen) {
      // Create mode - reset form
      setCode('');
      setName('');
      setDescription('');
      setAddress('');
      setCity('');
      setCountry('');
      setPhone('');
      setEmail('');
      setIsActive(true);
    }
  }, [selectedWarehouse, isOpen]);

  const loadWarehouses = async () => {
    setLoading(true);
    try {
      const response = await warehouseService.getAll();
      setWarehouses(response.data || []);
    } catch (error) {
      console.error('Anbarlar yüklənərkən xəta:', error);
      setWarehouses([]);
      if (error.response?.status !== 404) {
        toast({
          title: 'Xəta',
          description: error.response?.data?.message || 'Anbarlar yüklənərkən xəta baş verdi',
          status: 'error',
          duration: 3000,
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const closeModal = () => {
    onClose();
    setSelectedWarehouse(null);
  };

  const handleSearch = () => {
    if (!searchQuery.trim()) {
      loadWarehouses();
      return;
    }
    
    // Client-side search since backend doesn't have search endpoint
    const filtered = warehouses.filter(
      (warehouse) =>
        warehouse.code?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        warehouse.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        warehouse.city?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        warehouse.country?.toLowerCase().includes(searchQuery.toLowerCase())
    );
    setWarehouses(filtered);
  };

  const handleEdit = (warehouse) => {
    setSelectedWarehouse(warehouse);
    onOpen();
  };

  const handleSaveWarehouse = async () => {
    if (!code.trim() || !name.trim()) {
      toast({
        title: 'Xəta',
        description: 'Kod və Ad mütləqdir',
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
        address: address?.trim() || null,
        city: city?.trim() || null,
        country: country?.trim() || null,
        phone: phone?.trim() || null,
        email: email?.trim() || null,
        isActive,
      };

      if (selectedWarehouse) {
        // Update
        await warehouseService.update(selectedWarehouse.id, payload);
        toast({
          title: 'Uğurlu! ✅',
          description: `Anbar "${name}" uğurla yeniləndi`,
          status: 'success',
          duration: 3000,
        });
      } else {
        // Create
        await warehouseService.create(payload);
        toast({
          title: 'Uğurlu! ✅',
          description: `Anbar "${name}" uğurla əlavə edildi`,
          status: 'success',
          duration: 3000,
        });
      }

      closeModal();
      await loadWarehouses();
      // Clear search if active
      if (searchQuery) {
        setSearchQuery('');
      }
    } catch (error) {
      console.error('Anbar yadda saxlanarkən xəta:', error);
      const errorMessage = error.response?.data?.message || 
                          error.response?.data?.errors || 
                          'Anbar yadda saxlanarkən xəta baş verdi';
      toast({
        title: 'Xəta',
        description: typeof errorMessage === 'string' ? errorMessage : JSON.stringify(errorMessage),
        status: 'error',
        duration: 5000,
      });
    }
  };

  const handleDeleteClick = (warehouse) => {
    setDeleteWarehouseId(warehouse.id);
    onDeleteOpen();
  };

  const handleDeleteConfirm = async () => {
    try {
      await warehouseService.delete(deleteWarehouseId);
      toast({
        title: 'Uğurlu! ✅',
        description: 'Anbar uğurla silindi',
        status: 'success',
        duration: 3000,
      });
      onDeleteClose();
      setDeleteWarehouseId(null);
      await loadWarehouses();
    } catch (error) {
      toast({
        title: 'Xəta',
        description: error.response?.data?.message || 'Anbar silinərkən xəta baş verdi',
        status: 'error',
        duration: 4000,
      });
    }
  };

  return (
    <MainLayout>
      <Box>
        {/* Header with Search and Add Button */}
        <Box mb={6}>
          <HStack justify="space-between" align="center" mb={4}>
          <Heading size="lg">Anbarlar</Heading>
          </HStack>
          <HStack spacing={3} mb={4}>
            <InputGroup maxW="400px">
              <InputLeftElement pointerEvents="none" color="gray.400">
                <FiSearch />
              </InputLeftElement>
              <Input
                placeholder="Q Anbar axtar..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyPress={(e) => {
                  if (e.key === 'Enter') {
                    handleSearch();
                  }
                }}
                bg="white"
              />
            </InputGroup>
            {searchQuery && (
              <Button
                size="md"
                variant="ghost"
                onClick={() => {
                  setSearchQuery('');
                  loadWarehouses();
                }}
              >
                Təmizlə
              </Button>
            )}
          <Button
            leftIcon={<FiPlus />}
            colorScheme="blue"
              size="md"
            onClick={() => {
              setSelectedWarehouse(null);
              onOpen();
            }}
          >
            Yeni Anbar
          </Button>
        </HStack>
        </Box>

        <Card>
          <CardBody>
            {loading ? (
              <Center py={8}>
                <Spinner size="xl" color="blue.500" />
              </Center>
            ) : warehouses.length === 0 ? (
              <Box textAlign="center" py={8}>
                <Text fontSize="lg" color="gray.500" mb={4}>
                  Hələ heç bir anbar yoxdur
                </Text>
                <Button
                  leftIcon={<FiPlus />}
                  colorScheme="blue"
                  onClick={() => {
                    setSelectedWarehouse(null);
                    onOpen();
                  }}
                >
                  İlk Anbarı Əlavə Et
                </Button>
              </Box>
            ) : (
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
                        <Td>{warehouse.city || '-'}</Td>
                        <Td>{warehouse.country || '-'}</Td>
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
                              onClick={() => handleDeleteClick(warehouse)}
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

        {/* Create/Edit Modal */}
        <Modal isOpen={isOpen} onClose={closeModal} size="xl">
          <ModalOverlay />
          <ModalContent>
            <ModalHeader>
              {selectedWarehouse ? 'Anbarı Düzəlt' : 'Yeni Anbar'}
            </ModalHeader>
            <ModalCloseButton />
            <ModalBody pb={6}>
              {!selectedWarehouse && (
                <FormControl mb={4} isRequired>
                  <FormLabel>Kod</FormLabel>
                  <Input
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    placeholder="Anbar kodu"
                    isDisabled={!!selectedWarehouse}
                  />
                </FormControl>
              )}
              <FormControl mb={4} isRequired>
                <FormLabel>Ad</FormLabel>
                <Input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Anbar adı"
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
              <FormControl mb={4}>
                <FormLabel>Ünvan</FormLabel>
                <Input
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Ünvan"
                />
              </FormControl>
              <HStack mb={4}>
                <FormControl>
                  <FormLabel>Şəhər</FormLabel>
                  <Input
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Şəhər"
                  />
                </FormControl>
                <FormControl>
                  <FormLabel>Ölkə</FormLabel>
                  <Input
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    placeholder="Ölkə"
                  />
                </FormControl>
              </HStack>
              <HStack mb={4}>
                <FormControl>
                  <FormLabel>Telefon</FormLabel>
                  <Input
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Telefon"
                    type="tel"
                  />
                </FormControl>
                <FormControl>
                  <FormLabel>Email</FormLabel>
                  <Input
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Email"
                    type="email"
                  />
                </FormControl>
              </HStack>
              <FormControl mb={4}>
                <FormLabel>Status</FormLabel>
                <HStack>
                  <Badge colorScheme={isActive ? 'green' : 'red'} p={2}>
                    {isActive ? 'Aktiv' : 'Qeyri-aktiv'}
                  </Badge>
                  <Button
                    size="sm"
                    onClick={() => setIsActive(!isActive)}
                    colorScheme={isActive ? 'green' : 'gray'}
                  >
                    {isActive ? 'Deaktivləşdir' : 'Aktivləşdir'}
                  </Button>
                </HStack>
              </FormControl>
            </ModalBody>
            <HStack justify="flex-end" p={4} borderTop="1px" borderColor="gray.100">
              <Button variant="ghost" mr={2} onClick={closeModal}>
                Ləğv et
              </Button>
              <Button colorScheme="blue" onClick={handleSaveWarehouse}>
                Yadda saxla
              </Button>
            </HStack>
          </ModalContent>
        </Modal>

        {/* Delete Confirmation Dialog */}
        <AlertDialog
          isOpen={isDeleteOpen}
          leastDestructiveRef={cancelRef}
          onClose={onDeleteClose}
        >
          <AlertDialogOverlay>
            <AlertDialogContent>
              <AlertDialogHeader fontSize="lg" fontWeight="bold">
                Anbarı Sil
              </AlertDialogHeader>
              <AlertDialogBody>
                Bu anbarı silmək istədiyinizə əminsiniz? Bu əməliyyat geri alına bilməz.
              </AlertDialogBody>
              <AlertDialogFooter>
                <Button ref={cancelRef} onClick={onDeleteClose}>
                  Ləğv et
                </Button>
                <Button colorScheme="red" onClick={handleDeleteConfirm} ml={3}>
                  Sil
                </Button>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialogOverlay>
        </AlertDialog>
      </Box>
    </MainLayout>
  );
};

export default Warehouses;
