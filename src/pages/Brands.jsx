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
import { brandService } from '../services/brandService';

const Brands = () => {
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBrand, setSelectedBrand] = useState(null);
  const [deleteBrandId, setDeleteBrandId] = useState(null);

  // Form state
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [country, setCountry] = useState('');
  const [website, setWebsite] = useState('');
  const [isActive, setIsActive] = useState(true);

  const { isOpen, onOpen, onClose } = useDisclosure();
  const { isOpen: isDeleteOpen, onOpen: onDeleteOpen, onClose: onDeleteClose } = useDisclosure();
  const cancelRef = React.useRef();
  const toast = useToast();

  useEffect(() => {
    loadBrands();
  }, []);

  useEffect(() => {
    if (selectedBrand && isOpen) {
      // Edit mode
      setCode(selectedBrand.code || '');
      setName(selectedBrand.name || '');
      setDescription(selectedBrand.description || '');
      setCountry(selectedBrand.country || '');
      setWebsite(selectedBrand.website || '');
      setIsActive(selectedBrand.isActive !== undefined ? selectedBrand.isActive : true);
    } else if (!selectedBrand && isOpen) {
      // Create mode - reset form
      setCode('');
      setName('');
      setDescription('');
      setCountry('');
      setWebsite('');
      setIsActive(true);
    }
  }, [selectedBrand, isOpen]);

  const loadBrands = async () => {
    setLoading(true);
    try {
      const response = await brandService.getAll();
      setBrands(response.data || []);
    } catch (error) {
      console.error('Brendlər yüklənərkən xəta:', error);
      setBrands([]);
      if (error.response?.status !== 404) {
        toast({
          title: 'Xəta',
          description: error.response?.data?.message || 'Brendlər yüklənərkən xəta baş verdi',
          status: 'error',
          duration: 3000,
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      loadBrands();
      return;
    }
    
    setLoading(true);
      try {
      const response = await brandService.search(searchQuery.trim());
        setBrands(response.data || []);
      if (response.data && response.data.length === 0) {
        toast({
          title: 'Nəticə tapılmadı',
          description: `"${searchQuery}" üçün heç bir brend tapılmadı`,
          status: 'info',
          duration: 2000,
        });
      }
    } catch (error) {
      console.error('Axtarış xətası:', error);
      toast({
          title: 'Xəta',
        description: error.response?.data?.message || 'Axtarış zamanı xəta baş verdi',
          status: 'error',
          duration: 3000,
        });
      setBrands([]);
    } finally {
      setLoading(false);
    }
  };

  const closeModal = () => {
    onClose();
    setSelectedBrand(null);
  };

  const handleSaveBrand = async () => {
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
      if (selectedBrand) {
        // Update
        const payload = {
          name: name.trim(),
          description: description?.trim() || null,
          country: country?.trim() || null,
          website: website?.trim() || null,
          isActive,
        };
        await brandService.update(selectedBrand.id, payload);
        toast({
          title: 'Uğurlu! ✅',
          description: `Brend "${name}" uğurla yeniləndi`,
          status: 'success',
          duration: 3000,
        });
      } else {
        // Create
        const payload = {
          code: code.trim(),
          name: name.trim(),
          description: description?.trim() || null,
          country: country?.trim() || null,
          website: website?.trim() || null,
          isActive,
        };
        await brandService.create(payload);
        toast({
          title: 'Uğurlu! ✅',
          description: `Brend "${name}" uğurla əlavə edildi`,
          status: 'success',
          duration: 3000,
        });
      }

      closeModal();
      await loadBrands();
      // Clear search if active
      if (searchQuery) {
        setSearchQuery('');
      }
    } catch (error) {
      console.error('Brend yadda saxlanarkən xəta:', error);
      const errorMessage = error.response?.data?.message || 
                          error.response?.data?.errors || 
                          'Brend yadda saxlanarkən xəta baş verdi';
      toast({
        title: 'Xəta',
        description: typeof errorMessage === 'string' ? errorMessage : JSON.stringify(errorMessage),
        status: 'error',
        duration: 5000,
      });
    }
  };

  const handleDeleteClick = (brand) => {
    setDeleteBrandId(brand.id);
    onDeleteOpen();
  };

  const handleDeleteConfirm = async () => {
    try {
      await brandService.delete(deleteBrandId);
      toast({
        title: 'Uğurlu! ✅',
        description: 'Brend uğurla silindi',
        status: 'success',
        duration: 3000,
      });
      onDeleteClose();
      setDeleteBrandId(null);
      await loadBrands();
    } catch (error) {
      toast({
        title: 'Xəta',
        description: error.response?.data?.message || 'Brend silinərkən xəta baş verdi',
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
          <Heading size="lg">Brendlər</Heading>
          </HStack>
          <HStack spacing={3} mb={4}>
            <InputGroup maxW="400px">
              <InputLeftElement pointerEvents="none" color="gray.400">
                <FiSearch />
              </InputLeftElement>
              <Input
                placeholder="Q Brend axtar..."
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
                  loadBrands();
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
                setSelectedBrand(null);
                onOpen();
              }}
            >
              Yeni Brend
            </Button>
          </HStack>
        </Box>

        <Card>
          <CardBody>
            {loading ? (
              <Center py={8}>
                <Spinner size="xl" color="blue.500" />
              </Center>
            ) : brands.length === 0 ? (
              <Box textAlign="center" py={8}>
                <Text fontSize="lg" color="gray.500" mb={4}>
                  Hələ heç bir brend yoxdur
                </Text>
                <Button
                  leftIcon={<FiPlus />}
                  colorScheme="blue"
                  onClick={() => {
                    setSelectedBrand(null);
                    onOpen();
                  }}
                >
                  İlk Brendi Əlavə Et
                </Button>
              </Box>
            ) : (
              <TableContainer>
                <Table variant="simple">
                  <Thead>
                    <Tr>
                      <Th>Kod</Th>
                      <Th>Ad</Th>
                      <Th>Ölkə</Th>
                      <Th>Website</Th>
                      <Th>Status</Th>
                      <Th>Əməliyyatlar</Th>
                    </Tr>
                  </Thead>
                  <Tbody>
                    {brands.map((brand) => (
                      <Tr key={brand.id}>
                        <Td>{brand.code}</Td>
                        <Td>{brand.name}</Td>
                        <Td>{brand.country || '-'}</Td>
                        <Td>
                          {brand.website ? (
                            <a
                              href={brand.website}
                              target="_blank"
                              rel="noopener noreferrer"
                              style={{ color: 'blue', textDecoration: 'underline' }}
                            >
                              {brand.website}
                            </a>
                          ) : (
                            '-'
                          )}
                        </Td>
                        <Td>
                          <Badge colorScheme={brand.isActive ? 'green' : 'red'}>
                            {brand.isActive ? 'Aktiv' : 'Qeyri-aktiv'}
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
                                setSelectedBrand(brand);
                                onOpen();
                              }}
                            />
                            <IconButton
                              icon={<FiTrash2 />}
                              size="sm"
                              colorScheme="red"
                              aria-label="Sil"
                              onClick={() => handleDeleteClick(brand)}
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
        <Modal isOpen={isOpen} onClose={closeModal} size="lg">
          <ModalOverlay />
          <ModalContent>
            <ModalHeader>
              {selectedBrand ? 'Brendi Düzəlt' : 'Yeni Brend'}
            </ModalHeader>
            <ModalCloseButton />
            <ModalBody pb={6}>
              {!selectedBrand && (
                <FormControl mb={4} isRequired>
                  <FormLabel>Kod</FormLabel>
                  <Input
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    placeholder="Brend kodu"
                    isDisabled={!!selectedBrand}
                  />
                </FormControl>
              )}
              <FormControl mb={4} isRequired>
                <FormLabel>Ad</FormLabel>
                <Input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Brend adı"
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
              <HStack mb={4}>
                <FormControl>
                  <FormLabel>Ölkə</FormLabel>
                  <Input
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    placeholder="Ölkə adı"
                  />
                </FormControl>
                <FormControl>
                  <FormLabel>Website</FormLabel>
                  <Input
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                    placeholder="https://example.com"
                    type="url"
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
              <Button colorScheme="blue" onClick={handleSaveBrand}>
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
                Brendi Sil
              </AlertDialogHeader>
              <AlertDialogBody>
                Bu brendi silmək istədiyinizə əminsiniz? Bu əməliyyat geri alına bilməz.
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

export default Brands;
