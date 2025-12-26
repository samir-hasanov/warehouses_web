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
  AlertDialog,
  AlertDialogBody,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogContent,
  AlertDialogOverlay,
} from '@chakra-ui/react';
import { FiPlus, FiEdit, FiTrash2, FiSearch } from 'react-icons/fi';
import MainLayout from '../components/layout/MainLayout';
import { categoryService } from '../services/categoryService';

const Categories = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [deleteCategoryId, setDeleteCategoryId] = useState(null);

  // Form state
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [parentId, setParentId] = useState('');
  const [isActive, setIsActive] = useState(true);

  const { isOpen, onOpen, onClose } = useDisclosure();
  const { isOpen: isDeleteOpen, onOpen: onDeleteOpen, onClose: onDeleteClose } = useDisclosure();
  const cancelRef = React.useRef();
  const toast = useToast();

  useEffect(() => {
    loadCategories();
  }, []);

  useEffect(() => {
    if (selectedCategory && isOpen) {
      // Edit mode
      setCode(selectedCategory.code || '');
      setName(selectedCategory.name || '');
      setDescription(selectedCategory.description || '');
      setParentId(selectedCategory.parentId ? String(selectedCategory.parentId) : '');
      setIsActive(selectedCategory.isActive !== undefined ? selectedCategory.isActive : true);
    } else if (!selectedCategory && isOpen) {
      // Create mode - reset form
      setCode('');
      setName('');
      setDescription('');
      setParentId('');
      setIsActive(true);
    }
  }, [selectedCategory, isOpen]);

  const loadCategories = async () => {
    setLoading(true);
    try {
      const response = await categoryService.getAll();
      setCategories(response.data || []);
    } catch (error) {
      console.error('Kateqoriyalar yüklənərkən xəta:', error);
      setCategories([]);
      if (error.response?.status !== 404) {
        toast({
          title: 'Xəta',
          description: error.response?.data?.message || 'Kateqoriyalar yüklənərkən xəta baş verdi',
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
      loadCategories();
      return;
    }
    
    setLoading(true);
      try {
      const response = await categoryService.search(searchQuery.trim());
        setCategories(response.data || []);
      if (response.data && response.data.length === 0) {
        toast({
          title: 'Nəticə tapılmadı',
          description: `"${searchQuery}" üçün heç bir kateqoriya tapılmadı`,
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
      setCategories([]);
    } finally {
      setLoading(false);
    }
  };

  const closeModal = () => {
    onClose();
    setSelectedCategory(null);
  };

  const getCategoryName = (categoryId) => {
    const category = categories.find((c) => c.id === categoryId);
    return category ? category.name : 'Bilinməyən';
  };

  const handleSaveCategory = async () => {
    // Validation
    if (!selectedCategory && !code.trim()) {
      toast({
        title: 'Xəta',
        description: 'Kod mütləqdir',
        status: 'error',
        duration: 3000,
      });
      return;
    }

    if (!name.trim()) {
      toast({
        title: 'Xəta',
        description: 'Ad mütləqdir',
        status: 'error',
        duration: 3000,
      });
      return;
    }

    // Prevent circular reference
    if (selectedCategory && parentId && Number(parentId) === selectedCategory.id) {
      toast({
        title: 'Xəta',
        description: 'Kateqoriya özünün ana kateqoriyası ola bilməz',
        status: 'error',
        duration: 3000,
      });
      return;
    }

    try {
      if (selectedCategory) {
        // Update
        const payload = {
          name: name.trim(),
          description: description?.trim() || null,
          parentId: parentId && parentId !== '' ? Number(parentId) : null,
          isActive,
        };
        await categoryService.update(selectedCategory.id, payload);
        toast({
          title: 'Uğurlu! ✅',
          description: `Kateqoriya "${name}" uğurla yeniləndi`,
          status: 'success',
          duration: 3000,
        });
      } else {
        // Create
        const payload = {
          code: code.trim().toUpperCase(),
          name: name.trim(),
          description: description?.trim() || null,
          parentId: parentId && parentId !== '' ? Number(parentId) : null,
          isActive,
        };
        await categoryService.create(payload);
        toast({
          title: 'Uğurlu! ✅',
          description: `Kateqoriya "${name}" uğurla əlavə edildi`,
          status: 'success',
          duration: 3000,
        });
      }

      closeModal();
      await loadCategories();
      // Clear search if active
      if (searchQuery) {
        setSearchQuery('');
      }
    } catch (error) {
      console.error('Kateqoriya yadda saxlanarkən xəta:', error);
      const errorMessage = error.response?.data?.message || 
                          error.response?.data?.errors || 
                          'Kateqoriya yadda saxlanarkən xəta baş verdi';
      toast({
        title: 'Xəta',
        description: typeof errorMessage === 'string' ? errorMessage : JSON.stringify(errorMessage),
        status: 'error',
        duration: 5000,
      });
    }
  };

  const handleDeleteClick = (category) => {
    setDeleteCategoryId(category.id);
    onDeleteOpen();
  };

  const handleDeleteConfirm = async () => {
    try {
      await categoryService.delete(deleteCategoryId);
      toast({
        title: 'Uğurlu! ✅',
        description: 'Kateqoriya uğurla silindi',
        status: 'success',
        duration: 3000,
      });
      onDeleteClose();
      setDeleteCategoryId(null);
      await loadCategories();
    } catch (error) {
      toast({
        title: 'Xəta',
        description: error.response?.data?.message || 'Kateqoriya silinərkən xəta baş verdi',
        status: 'error',
        duration: 4000,
      });
    }
  };

  // Filter out the selected category from parent options to prevent circular reference
  const availableParentCategories = selectedCategory
    ? categories.filter((c) => c.id !== selectedCategory.id)
    : categories;

  return (
    <MainLayout>
      <Box>
        {/* Header with Search and Add Button */}
        <Box mb={6}>
          <HStack justify="space-between" align="center" mb={4}>
          <Heading size="lg">Kateqoriyalar</Heading>
          </HStack>
          <HStack spacing={3} mb={4}>
            <InputGroup maxW="400px">
              <InputLeftElement pointerEvents="none" color="gray.400">
                <FiSearch />
              </InputLeftElement>
              <Input
                placeholder="Q Kateqoriya axtar..."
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
                  loadCategories();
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
                setSelectedCategory(null);
                onOpen();
              }}
            >
              Yeni Kateqoriya
            </Button>
          </HStack>
        </Box>

        <Card>
          <CardBody>
            {loading ? (
              <Center py={8}>
                <Spinner size="xl" color="blue.500" />
              </Center>
            ) : categories.length === 0 ? (
              <Box textAlign="center" py={8}>
                <Text fontSize="lg" color="gray.500" mb={4}>
                  Hələ heç bir kateqoriya yoxdur
                </Text>
                <Button
                  leftIcon={<FiPlus />}
                  colorScheme="blue"
                  onClick={() => {
                    setSelectedCategory(null);
                    onOpen();
                  }}
                >
                  İlk Kateqoriyanı Əlavə Et
                </Button>
              </Box>
            ) : (
              <TableContainer>
                <Table variant="simple">
                  <Thead>
                    <Tr>
                      <Th>Kod</Th>
                      <Th>Ad</Th>
                      <Th>Ana Kateqoriya</Th>
                      <Th>Status</Th>
                      <Th>Əməliyyatlar</Th>
                    </Tr>
                  </Thead>
                  <Tbody>
                    {categories.map((category) => (
                      <Tr key={category.id}>
                        <Td>{category.code}</Td>
                        <Td>{category.name}</Td>
                        <Td>
                          {category.parentId ? (
                            <Badge colorScheme="purple">
                              {getCategoryName(category.parentId)}
                            </Badge>
                          ) : (
                            <Text color="gray.400">Əsas kateqoriya</Text>
                          )}
                        </Td>
                        <Td>
                          <Badge colorScheme={category.isActive ? 'green' : 'red'}>
                            {category.isActive ? 'Aktiv' : 'Qeyri-aktiv'}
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
                                setSelectedCategory(category);
                                onOpen();
                              }}
                            />
                            <IconButton
                              icon={<FiTrash2 />}
                              size="sm"
                              colorScheme="red"
                              aria-label="Sil"
                              onClick={() => handleDeleteClick(category)}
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
              {selectedCategory ? 'Kateqoriyanı Düzəlt' : 'Yeni Kateqoriya'}
            </ModalHeader>
            <ModalCloseButton />
            <ModalBody pb={6}>
              {!selectedCategory && (
                <FormControl mb={4} isRequired>
                  <FormLabel>Kod *</FormLabel>
                  <Input
                    value={code}
                    onChange={(e) => setCode(e.target.value.toUpperCase())}
                    placeholder="Məs: ELEC, PHON"
                    isDisabled={!!selectedCategory}
                    maxLength={50}
                  />
                  <Text fontSize="xs" color="gray.500" mt={1}>
                    Unikal kateqoriya kodu (maksimum 50 simvol)
                  </Text>
                </FormControl>
              )}
              <FormControl mb={4} isRequired>
                <FormLabel>Ad *</FormLabel>
                <Input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Məs: Electronics, Phones"
                  maxLength={200}
                />
                <Text fontSize="xs" color="gray.500" mt={1}>
                  Kateqoriya adı (maksimum 200 simvol)
                </Text>
              </FormControl>
              <FormControl mb={4}>
                <FormLabel>Təsvir</FormLabel>
                <Textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Kateqoriya haqqında ətraflı məlumat..."
                  rows={3}
                  maxLength={500}
                />
                <Text fontSize="xs" color="gray.500" mt={1}>
                  {description.length}/500 simvol
                </Text>
              </FormControl>
              <FormControl mb={4}>
                <FormLabel>Ana Kateqoriya</FormLabel>
                <Select
                  placeholder="Ana kateqoriya seçin (istəyə bağlı)"
                  value={parentId}
                  onChange={(e) => setParentId(e.target.value)}
                  bg="white"
                >
                  <option value="">Əsas kateqoriya (ana kateqoriya yoxdur)</option>
                  {availableParentCategories.length > 0 ? (
                    availableParentCategories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name} ({category.code})
                    </option>
                    ))
                  ) : (
                    <option disabled>Heç bir kateqoriya yoxdur</option>
                  )}
                </Select>
                <Text fontSize="xs" color="gray.500" mt={1}>
                  Əgər boş buraxarsanız, bu əsas (root) kateqoriya olacaq
                </Text>
              </FormControl>
              <FormControl mb={4}>
                <FormLabel>Status</FormLabel>
                <HStack>
                  <Badge 
                    colorScheme={isActive ? 'green' : 'red'} 
                    p={2}
                    fontSize="sm"
                  >
                    {isActive ? 'AKTIV' : 'QEYRI-AKTIV'}
                  </Badge>
                  <Button
                    size="sm"
                    onClick={() => setIsActive(!isActive)}
                    colorScheme={isActive ? 'red' : 'green'}
                    variant="outline"
                  >
                    {isActive ? 'Deaktivləşdir' : 'Aktivləşdir'}
                  </Button>
                </HStack>
              </FormControl>
            </ModalBody>
            <HStack justify="flex-end" p={4} borderTop="1px" borderColor="gray.200">
              <Button variant="ghost" mr={2} onClick={closeModal}>
                Ləğv et
              </Button>
              <Button 
                colorScheme="blue" 
                onClick={handleSaveCategory}
                isLoading={false}
              >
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
                Kateqoriyanı Sil
              </AlertDialogHeader>
              <AlertDialogBody>
                Bu kateqoriyanı silmək istədiyinizə əminsiniz? Əgər bu kateqoriyanın alt kateqoriyaları varsa, əvvəlcə onları silməli və ya başqa kateqoriyaya köçürməlisiniz.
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

export default Categories;
