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
    if (searchQuery.trim()) {
      try {
        const response = await categoryService.search(searchQuery);
        setCategories(response.data || []);
      } catch (error) {
        toast({
          title: 'Xəta',
          description: 'Axtarış zamanı xəta baş verdi',
          status: 'error',
          duration: 3000,
        });
      }
    } else {
      loadCategories();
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
    if (!code.trim() || !name.trim()) {
      toast({
        title: 'Xəta',
        description: 'Kod və Ad mütləqdir',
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
          parentId: parentId ? Number(parentId) : null,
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
          code: code.trim(),
          name: name.trim(),
          description: description?.trim() || null,
          parentId: parentId ? Number(parentId) : null,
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
    } catch (error) {
      toast({
        title: 'Xəta',
        description:
          error.response?.data?.message || 'Kateqoriya yadda saxlanarkən xəta baş verdi',
        status: 'error',
        duration: 4000,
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
        <HStack justify="space-between" mb={6}>
          <Heading size="lg">Kateqoriyalar</Heading>
          <HStack>
            <InputGroup maxW="300px">
              <InputLeftElement pointerEvents="none">
                <FiSearch />
              </InputLeftElement>
              <Input
                placeholder="Kateqoriya axtar..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
              />
            </InputGroup>
            <Button
              leftIcon={<FiPlus />}
              colorScheme="blue"
              onClick={() => {
                setSelectedCategory(null);
                onOpen();
              }}
            >
              Yeni Kateqoriya
            </Button>
          </HStack>
        </HStack>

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
        <Modal isOpen={isOpen} onClose={closeModal} size="lg">
          <ModalOverlay />
          <ModalContent>
            <ModalHeader>
              {selectedCategory ? 'Kateqoriyanı Düzəlt' : 'Yeni Kateqoriya'}
            </ModalHeader>
            <ModalCloseButton />
            <ModalBody pb={6}>
              {!selectedCategory && (
                <FormControl mb={4} isRequired>
                  <FormLabel>Kod</FormLabel>
                  <Input
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    placeholder="Kateqoriya kodu"
                    isDisabled={!!selectedCategory}
                  />
                </FormControl>
              )}
              <FormControl mb={4} isRequired>
                <FormLabel>Ad</FormLabel>
                <Input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Kateqoriya adı"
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
                <FormLabel>Ana Kateqoriya (İstəyə bağlı)</FormLabel>
                <Select
                  placeholder="Ana kateqoriya seçin (boş buraxa bilərsiniz)"
                  value={parentId}
                  onChange={(e) => setParentId(e.target.value)}
                >
                  {availableParentCategories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name} ({category.code})
                    </option>
                  ))}
                </Select>
                <Text fontSize="xs" color="gray.500" mt={1}>
                  Əgər boş buraxarsanız, bu əsas kateqoriya olacaq
                </Text>
              </FormControl>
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
              <Button colorScheme="blue" onClick={handleSaveCategory}>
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
