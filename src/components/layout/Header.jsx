import React from 'react';
import {
  Box,
  HStack,
  Text,
  IconButton,
  useColorMode,
  useColorModeValue,
  Avatar,
  Menu,
  MenuButton,
  MenuList,
  MenuItem,
} from '@chakra-ui/react';
import { FiMoon, FiSun, FiUser, FiLogOut, FiSettings } from 'react-icons/fi';

const Header = () => {
  const { colorMode, toggleColorMode } = useColorMode();
  const bgColor = useColorModeValue('white', 'gray.800');
  const borderColor = useColorModeValue('gray.200', 'gray.700');

  return (
    <Box
      w="100%"
      h="70px"
      bg={bgColor}
      borderBottom="1px"
      borderColor={borderColor}
      px={6}
      display="flex"
      alignItems="center"
      justifyContent="space-between"
      position="fixed"
      top={0}
      left="250px"
      right={0}
      zIndex={1000}
    >
      <Text fontSize="2xl" fontWeight="bold">
        Anbar İdarəetmə Sistemi
      </Text>
      <HStack spacing={4}>
        <IconButton
          icon={colorMode === 'light' ? <FiMoon /> : <FiSun />}
          onClick={toggleColorMode}
          variant="ghost"
          aria-label="Toggle color mode"
        />
        <Menu>
          <MenuButton>
            <Avatar size="sm" name="User" />
          </MenuButton>
          <MenuList>
            <MenuItem icon={<FiUser />}>Profil</MenuItem>
            <MenuItem icon={<FiSettings />}>Parametrlər</MenuItem>
            <MenuItem icon={<FiLogOut />}>Çıxış</MenuItem>
          </MenuList>
        </Menu>
      </HStack>
    </Box>
  );
};

export default Header;
