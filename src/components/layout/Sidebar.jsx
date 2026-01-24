import React from 'react';
import {
  Box,
  VStack,
  HStack,
  Text,
  Icon,
  useColorModeValue,
} from '@chakra-ui/react';
import { Link, useLocation } from 'react-router-dom';
import {
  FiHome,
  FiPackage,
  FiBox,
  FiTrendingUp,
  FiShoppingCart,
  FiTag,
  FiDollarSign,
  FiBarChart2,
  FiPlusCircle,
  FiLayers,
  FiGrid,
} from 'react-icons/fi';
import { IoIosContacts } from "react-icons/io";
const menuItems = [
  { path: '/', label: 'Dashboard', icon: FiHome },
  { path: '/warehouses', label: 'Anbarlar', icon: FiBox },
  { path: '/products', label: 'Məhsullar', icon: FiPackage },
  { path: '/brands', label: 'Brendlər', icon: FiLayers },
  { path: '/categories', label: 'Kateqoriyalar', icon: FiGrid },
  { path: '/stocks', label: 'Stoklar', icon: FiTrendingUp },
  { path: '/stock-movements', label: 'Stok Hərəkətləri', icon: FiBarChart2 },
  { path: '/stock-in', label: 'Stok Əlavə Et', icon: FiPlusCircle },
  { path: '/orders', label: 'Sifarişlər', icon: FiShoppingCart },
  { path: '/discounts', label: 'Endirimlər', icon: FiTag },
  { path: '/prices', label: 'Qiymətlər', icon: FiDollarSign },
  { path: '/contacts', label: 'Contacts', icon: IoIosContacts }
];

const Sidebar = () => {
  const location = useLocation();
  const bgColor = useColorModeValue('gray.50', 'gray.800');
  const activeBg = useColorModeValue('blue.100', 'blue.700');
  const activeColor = useColorModeValue('blue.700', 'blue.200');
  const hoverBg = useColorModeValue('gray.100', 'gray.700');

  return (
    <Box
      w="250px"
      h="100vh"
      bg={ bgColor }
      borderRight="1px"
      borderColor={ useColorModeValue('gray.200', 'gray.700') }
      p={ 4 }
      position="fixed"
      left={ 0 }
      top={ 0 }
    >
      <VStack align="stretch" spacing={ 2 }>
        <Text fontSize="xl" fontWeight="bold" mb={ 4 } px={ 2 }>
          Anbar İdarəetmə
        </Text>
        { menuItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <Link key={ item.path } to={ item.path }>
              <HStack
                px={ 4 }
                py={ 3 }
                borderRadius="md"
                bg={ isActive ? activeBg : 'transparent' }
                color={ isActive ? activeColor : 'inherit' }
                _hover={ { bg: isActive ? activeBg : hoverBg } }
                transition="all 0.2s"
              >
                <Icon as={ item.icon } boxSize={ 5 } />
                <Text fontWeight={ isActive ? 'semibold' : 'normal' }>
                  { item.label }
                </Text>
              </HStack>
            </Link>
          );
        }) }
      </VStack>
    </Box>
  );
};

export default Sidebar;
