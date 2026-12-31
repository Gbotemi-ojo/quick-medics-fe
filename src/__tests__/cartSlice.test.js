import cartReducer, {
  addToCart,
  decreaseQty,
  deleteProduct,
  clearCart,
} from '../app/features/cart/cartSlice';

describe('cartSlice', () => {
  const sampleDrug = {
    id: '101',
    productName: 'Panadol Extra',
    price: 1200,
    volume: 'Pack',
  };

  test('adds a new medication and increments quantity on repeat add', () => {
    let state = cartReducer({ cartList: [] }, addToCart({ product: sampleDrug, num: 1 }));
    expect(state.cartList).toHaveLength(1);
    expect(state.cartList[0].qty).toBe(1);

    state = cartReducer(state, addToCart({ product: sampleDrug, num: 2 }));
    expect(state.cartList).toHaveLength(1);
    expect(state.cartList[0].qty).toBe(3);
  });

  test('decreases quantity and removes item when decreasing from 1', () => {
    let state = { cartList: [{ ...sampleDrug, qty: 2 }] };
    state = cartReducer(state, decreaseQty(sampleDrug));
    expect(state.cartList[0].qty).toBe(1);

    state = cartReducer(state, decreaseQty(sampleDrug));
    expect(state.cartList).toHaveLength(0);
  });

  test('deletes a specific product and clears entire cart', () => {
    const second = { id: 'bundle-5', productName: 'Immunity Pack', price: 9500, isBundle: true, qty: 1 };
    let state = { cartList: [{ ...sampleDrug, qty: 1 }, second] };

    state = cartReducer(state, deleteProduct(sampleDrug));
    expect(state.cartList).toHaveLength(1);
    expect(state.cartList[0].id).toBe('bundle-5');

    state = cartReducer(state, clearCart());
    expect(state.cartList).toEqual([]);
  });
});
