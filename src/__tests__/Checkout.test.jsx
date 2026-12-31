import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { MemoryRouter } from 'react-router-dom';
import cartReducer from '../app/features/cart/cartSlice';
import authReducer from '../app/features/auth/authSlice';
import Checkout from '../pages/Checkout';
import * as api from '../api';

jest.mock('react-paystack', () => ({
  PaystackButton: ({ text, onSuccess }) => (
    <button type="button" onClick={() => onSuccess({ reference: 'PS_TEST_REF_01' })}>
      {text}
    </button>
  ),
}));

jest.mock('react-toastify', () => ({
  toast: { success: jest.fn(), info: jest.fn(), error: jest.fn() },
}));

function renderCheckout(cartItems) {
  const store = configureStore({
    reducer: { cart: cartReducer, auth: authReducer },
    preloadedState: {
      cart: { cartList: cartItems },
      auth: { isAuthenticated: false, user: null, token: null },
    },
  });
  return {
    store,
    ...render(
      <Provider store={store}>
        <MemoryRouter>
          <Checkout />
        </MemoryRouter>
      </Provider>
    ),
  };
}

describe('Checkout 4-step flow', () => {
  beforeEach(() => {
    window.scrollTo = jest.fn();
    jest.spyOn(api, 'getPaystackKey').mockResolvedValue('pk_test_12345');
    jest.spyOn(api, 'verifyPayment').mockResolvedValue({ success: true, data: { orderId: 305 } });
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  test('shows empty cart guard when cart has no items', async () => {
    renderCheckout([]);
    expect(screen.getByText(/your cart is empty/i)).toBeInTheDocument();
    await waitFor(() => expect(api.getPaystackKey).toHaveBeenCalled());
  });

  test('completes Contact -> Pickup -> Payment -> Review and verifies order', async () => {
    const { store } = renderCheckout([
      {
        id: '1912',
        productName: 'Augmentin 1000mg',
        price: 13000,
        qty: 1,
        isPrescriptionRequired: true,
      },
    ]);

    // Step 1: Contact validation
    const continueToDelivery = screen.getByRole('button', { name: /continue to delivery/i });
    expect(continueToDelivery).toBeDisabled();

    fireEvent.change(screen.getByPlaceholderText(/tunde adeyemi/i), { target: { value: 'Ada Okafor' } });
    fireEvent.change(screen.getByPlaceholderText(/0801 234 5678/i), { target: { value: '08091112222' } });
    fireEvent.change(screen.getByPlaceholderText(/you@example.com/i), { target: { value: 'ada@example.com' } });
    expect(continueToDelivery).not.toBeDisabled();
    fireEvent.click(continueToDelivery);

    // Step 2: Choose Free Store Pickup
    expect(screen.getByText(/2\. delivery or pickup/i)).toBeInTheDocument();
    fireEvent.click(screen.getByText(/pick up at pharmacy/i));
    fireEvent.click(screen.getByRole('button', { name: /continue to payment/i }));

    // Step 3: Payment + Rx verification notice
    expect(screen.getByText(/3\. payment method/i)).toBeInTheDocument();
    expect(screen.getByText(/prescription verification/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /review order/i }));

    // Step 4: Review & Pay via Paystack
    expect(screen.getByText(/4\. review & pay/i)).toBeInTheDocument();
    const payBtn = await screen.findByRole('button', { name: /pay ₦13,000/i });
    fireEvent.click(payBtn);

    await waitFor(() => {
      expect(screen.getByText(/order confirmed!/i)).toBeInTheDocument();
    });
    expect(screen.getByText(/#QM-305/)).toBeInTheDocument();
    expect(store.getState().cart.cartList).toHaveLength(0);
  });
});
