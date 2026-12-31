import React from 'react';
import { render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { MemoryRouter } from 'react-router-dom';
import cartReducer from './app/features/cart/cartSlice';
import authReducer from './app/features/auth/authSlice';
import Navbar from './components/Navbar/Navbar';
import Footer from './components/Footer/Footer';

test('QuickMedics header and footer preserve brand identity, WhatsApp, Training, and Affiliate links', () => {
  const store = configureStore({
    reducer: { cart: cartReducer, auth: authReducer },
    preloadedState: {
      cart: { cartList: [{ id: '1', qty: 2, price: 1000 }] },
      auth: { isAuthenticated: false, user: null, token: null },
    },
  });

  render(
    <Provider store={store}>
      <MemoryRouter>
        <Navbar />
        <Footer />
      </MemoryRouter>
    </Provider>
  );

  expect(screen.getByText('QuickMedics')).toBeInTheDocument();
  expect(screen.getAllByPlaceholderText(/search medicines/i).length).toBeGreaterThan(0);
  expect(screen.getAllByText(/0816 394 3804/i).length).toBeGreaterThanOrEqual(2);
  expect(screen.getByRole('link', { name: /^Training$/i })).toHaveAttribute('href', '/training');
  expect(screen.getByRole('link', { name: /^Affiliate$/i })).toHaveAttribute('href', '/affiliate');
  expect(screen.getByText('2')).toBeInTheDocument(); // Cart badge count
  expect(screen.getByRole('link', { name: /track your order/i })).toHaveAttribute('href', '/track');
  expect(screen.getByRole('link', { name: /find my refills/i })).toHaveAttribute('href', '/refills');
});
