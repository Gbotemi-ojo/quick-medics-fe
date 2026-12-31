import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { MemoryRouter } from 'react-router-dom';
import cartReducer from '../app/features/cart/cartSlice';
import ProductCard from '../components/ProductCard/ProductCard';

jest.mock('react-toastify', () => ({
  toast: { success: jest.fn(), info: jest.fn(), error: jest.fn() },
}));

function renderWithStore(ui) {
  const store = configureStore({
    reducer: { cart: cartReducer },
    preloadedState: { cart: { cartList: [] } },
  });
  return {
    store,
    ...render(
      <Provider store={store}>
        <MemoryRouter>{ui}</MemoryRouter>
      </Provider>
    ),
  };
}

describe('ProductCard', () => {
  test('renders Rx, Featured, stock, unit badges, WhatsApp CTA, and adds to cart', () => {
    const drug = {
      id: '1912',
      productName: 'Augmentin 1000mg',
      activeIngredient: 'Amoxicillin / Clavulanate',
      price: 13000,
      stock: 20,
      volume: 'Pack',
      category: 'ANTIBIOTICS',
      isFeatured: true,
      isPrescriptionRequired: true,
      discount: 0,
    };

    const { store } = renderWithStore(<ProductCard productItem={drug} />);

    expect(screen.getByText('Augmentin 1000mg')).toBeInTheDocument();
    expect(screen.getByText('Featured')).toBeInTheDocument();
    expect(screen.getByText('Rx')).toBeInTheDocument();
    expect(screen.getByText('In stock')).toBeInTheDocument();
    expect(screen.getByText('Pack')).toBeInTheDocument();
    expect(screen.getByText('₦13,000')).toBeInTheDocument();

    const waLink = screen.getByRole('link', { name: /whatsapp/i });
    expect(waLink.getAttribute('href')).toContain('wa.me/2348163943804');

    fireEvent.click(screen.getByRole('button', { name: /\+ add to cart/i }));
    expect(store.getState().cart.cartList).toHaveLength(1);
    expect(store.getState().cart.cartList[0].id).toBe('1912');
  });

  test('disables Add to cart when medication is out of stock and shows low stock count', () => {
    const outOfStockDrug = {
      id: '501',
      productName: 'Out Drug',
      price: 2500,
      stock: 0,
      volume: 'Bottle',
    };
    const { store } = renderWithStore(<ProductCard productItem={outOfStockDrug} />);

    const addBtn = screen.getByRole('button', { name: /out of stock/i });
    expect(addBtn).toBeDisabled();
    fireEvent.click(addBtn);
    expect(store.getState().cart.cartList).toHaveLength(0);
  });

  test('displays low stock warning when stock is between 1 and 5', () => {
    const lowDrug = {
      id: '502',
      productName: 'Low Stock Syrup',
      price: 1800,
      stock: 3,
      volume: 'Bottle',
    };
    renderWithStore(<ProductCard productItem={lowDrug} />);
    expect(screen.getByText(/low stock · 3 left/i)).toBeInTheDocument();
  });
});
