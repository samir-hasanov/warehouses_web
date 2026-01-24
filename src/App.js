import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ChakraProvider } from '@chakra-ui/react';
import Dashboard from './pages/Dashboard';
import Warehouses from './pages/Warehouses';
import Products from './pages/Products';
import Brands from './pages/Brands';
import Categories from './pages/Categories';
import Stocks from './pages/Stocks';
import StockMovements from './pages/StockMovements';
import StockIn from './pages/StockIn';
import Orders from './pages/Orders';
import Discounts from './pages/Discounts';
import Prices from './pages/Prices';
import Contacts from './pages/Contacts';

function App() {
  return (
    <ChakraProvider>
      <Router>
        <Routes>
          <Route path="/" element={ <Dashboard /> } />
          <Route path="/warehouses" element={ <Warehouses /> } />
          <Route path="/products" element={ <Products /> } />
          <Route path="/brands" element={ <Brands /> } />
          <Route path="/categories" element={ <Categories /> } />
          <Route path="/stocks" element={ <Stocks /> } />
          <Route path="/stock-movements" element={ <StockMovements /> } />
          <Route path="/stock-in" element={ <StockIn /> } />
          <Route path="/orders" element={ <Orders /> } />
          <Route path="/discounts" element={ <Discounts /> } />
          <Route path="/prices" element={ <Prices /> } />
          <Route path="/contacts" element={ <Contacts /> } />
        </Routes>
      </Router>
    </ChakraProvider>
  );
}

export default App;
