import React from 'react';
import { Box, useColorModeValue } from '@chakra-ui/react';
import Sidebar from './Sidebar';
import Header from './Header';

const MainLayout = ({ children }) => {
  const bgColor = useColorModeValue('gray.50', 'gray.900');

  return (
    <Box minH="100vh" bg={bgColor}>
      <Sidebar />
      <Header />
      <Box ml="250px" mt="70px" p={6}>
        {children}
      </Box>
    </Box>
  );
};

export default MainLayout;
