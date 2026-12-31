import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { MemoryRouter } from 'react-router-dom';
import cartReducer from '../app/features/cart/cartSlice';
import authReducer from '../app/features/auth/authSlice';
import TrackOrder from '../pages/TrackOrder';
import Refills from '../pages/Refills';
import * as api from '../api';

jest.mock('react-toastify', () => ({
  toast: { success: jest.fn(), info: jest.fn(), error: jest.fn() },
}));

function renderWithProviders(ui) {
  const store = configureStore({
    reducer: { cart: cartReducer, auth: authReducer },
    preloadedState: {
      cart: { cartList: [] },
      auth: { isAuthenticated: false, user: null, token: null },
    },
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

describe('TrackOrder & Refills pages', () => {
  beforeEach(() => {
    window.scrollTo = jest.fn();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  test('TrackOrder displays live order status and items for matching order reference', async () => {
    jest.spyOn(api, 'trackOrderLookup').mockResolvedValue({
      unsupported: false,
      orders: [
        {
          id: 104,
          reference: 'PS_REF_104',
          status: 'shipped',
          totalAmount: 9500,
          deliveryAddress: 'Alaja Road, Ipaja',
          createdAt: '2026-12-30T10:00:00.000Z',
          items: [{ id: 1, productName: 'Panadol Extra', quantity: 2, price: 4750 }],
        },
      ],
    });

    renderWithProviders(<TrackOrder />);

    fireEvent.change(screen.getByPlaceholderText(/order #/i), { target: { value: 'QM-104' } });
    fireEvent.click(screen.getByRole('button', { name: /track order/i }));

    await waitFor(() => {
      expect(screen.getByText(/order #qm-104/i)).toBeInTheDocument();
    });
    expect(screen.getByText(/panadol extra/i)).toBeInTheDocument();
    expect(screen.getByText(/SHIPPED/)).toBeInTheDocument();
  });

  test('Refills looks up past medications and reorders all available in one tap', async () => {
    jest.spyOn(api, 'lookupRefillsApi').mockResolvedValue({
      unsupported: false,
      orders: [],
      medications: [
        {
          drugId: 12,
          productName: 'Metformin 500mg',
          price: 1500,
          stock: 15,
          lastQuantity: 2,
          lastOrderedAt: '2026-12-01T00:00:00.000Z',
          isPrescriptionRequired: true,
        },
        {
          drugId: 19,
          productName: 'Unavailable Drops',
          price: 2000,
          stock: 0,
          lastQuantity: 1,
          lastOrderedAt: '2026-12-01T00:00:00.000Z',
        },
      ],
    });

    const { store } = renderWithProviders(<Refills />);

    fireEvent.change(screen.getByPlaceholderText(/email address or phone number/i), {
      target: { value: 'ada@example.com' },
    });
    fireEvent.click(screen.getByRole('button', { name: /find past medications/i }));

    await waitFor(() => {
      expect(screen.getByText('Metformin 500mg')).toBeInTheDocument();
    });
    expect(screen.getByRole('button', { name: /unavailable/i })).toBeDisabled();

    fireEvent.click(screen.getByRole('button', { name: /reorder all available/i }));
    expect(store.getState().cart.cartList).toHaveLength(1);
    expect(store.getState().cart.cartList[0].productName).toBe('Metformin 500mg');
    expect(store.getState().cart.cartList[0].qty).toBe(2);
  });
});
