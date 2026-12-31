import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { addToCart, decreaseQty, deleteProduct } from '../app/features/cart/cartSlice';
import { formatNaira } from '../utils/catalogHelpers';
import './cart.css';

const Cart = () => {
  const { cartList } = useSelector((state) => state.cart);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const totalItems = cartList.reduce((sum, item) => sum + Number(item.qty || 1), 0);
  const subtotal = cartList.reduce((sum, item) => sum + Number(item.qty || 1) * Number(item.price || 0), 0);
  const hasRxItem = cartList.some((item) => Boolean(item.isPrescriptionRequired));

  return (
    <section className="qm-cart-page">
      <div className="qm-container">
        <nav className="qm-breadcrumb" aria-label="Breadcrumb">
          <Link to="/">Catalog</Link>
          <span>›</span>
          <span className="current">Cart</span>
        </nav>

        {cartList.length === 0 ? (
          <div className="qm-empty-cart">
            <div className="qm-empty-cart-icon">
              <i className="fa-solid fa-basket-shopping fa-2x" />
            </div>
            <h1>Your cart is empty</h1>
            <p>Browse our NAFDAC-verified medications or look up your previous refills to get started.</p>
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
              <Link to="/" className="qm-pill-btn qm-pill-btn-primary">
                Browse all medications
              </Link>
              <Link to="/refills" className="qm-pill-btn qm-pill-btn-outline">
                Find my refills
              </Link>
            </div>
          </div>
        ) : (
          <>
            <div className="qm-cart-head">
              <h1>Your cart</h1>
              <span>
                {totalItems} item{totalItems === 1 ? '' : 's'}
              </span>
            </div>

            {hasRxItem && (
              <div className="qm-rx-notice" style={{ marginBottom: '20px' }}>
                <div className="qm-rx-notice-icon">Rx</div>
                <div>
                  <strong>Prescription item(s) in your cart</strong>
                  <p>
                    Our pharmacist will confirm your prescription before dispatch. You can share it
                    via WhatsApp or present it at store pickup.
                  </p>
                </div>
              </div>
            )}

            <div className="qm-cart-layout">
              {/* Left: Cart Items */}
              <div>
                <div className="qm-cart-items-list">
                  {cartList.map((item) => (
                    <div className="qm-cart-item" key={item.id}>
                      <Link
                        to={item.isBundle ? `/products/${String(item.id).replace('bundle-', '')}?kind=bundle` : `/products/${item.id}`}
                        className="qm-cart-item-img"
                      >
                        {item.imgUrl ? (
                          <img src={item.imgUrl} alt={item.productName} />
                        ) : (
                          <i className="fa-solid fa-capsules" style={{ color: 'var(--qm-brand-green)', fontSize: '1.5rem' }} />
                        )}
                      </Link>

                      <div className="qm-cart-item-info">
                        <div className="qm-cart-item-top">
                          <div>
                            <Link
                              to={item.isBundle ? `/products/${String(item.id).replace('bundle-', '')}?kind=bundle` : `/products/${item.id}`}
                              className="qm-cart-item-title"
                            >
                              {item.productName}
                            </Link>
                            <div className="qm-cart-item-meta">
                              <span className="qm-badge qm-badge-unit">{item.volume || 'UNIT'}</span>
                              {item.isPrescriptionRequired && <span className="qm-badge qm-badge-rx">Rx</span>}
                              <span className="qm-unit-price-text">{formatNaira(item.price)} each</span>
                            </div>
                          </div>

                          <button
                            type="button"
                            className="qm-remove-btn"
                            onClick={() => dispatch(deleteProduct(item))}
                            aria-label={`Remove ${item.productName}`}
                            title="Remove item"
                          >
                            <i className="fa-regular fa-trash-can" />
                          </button>
                        </div>

                        <div className="qm-cart-item-bottom">
                          <div className="qm-qty-stepper qm-qty-stepper-sm">
                            <button
                              type="button"
                              onClick={() => dispatch(decreaseQty(item))}
                              aria-label="Decrease quantity"
                            >
                              −
                            </button>
                            <span className="qm-qty-value">{item.qty}</span>
                            <button
                              type="button"
                              onClick={() => dispatch(addToCart({ product: item, num: 1 }))}
                              aria-label="Increase quantity"
                            >
                              +
                            </button>
                          </div>

                          <div className="qm-line-price">{formatNaira(item.price * item.qty)}</div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div style={{ marginTop: '18px' }}>
                  <Link to="/" className="qm-continue-link">
                    ← Continue shopping
                  </Link>
                </div>
              </div>

              {/* Right: Order Summary */}
              <aside className="qm-summary-card">
                <h2>Order summary</h2>

                <div className="qm-summary-line">
                  <span>Subtotal ({totalItems} items)</span>
                  <strong>{formatNaira(subtotal)}</strong>
                </div>
                <div className="qm-summary-line">
                  <span>Delivery</span>
                  <span style={{ color: 'var(--qm-primary-hover)', fontWeight: 700 }}>
                    Calculated at checkout
                  </span>
                </div>

                <div className="qm-summary-divider" />

                <div className="qm-summary-total">
                  <span>Estimated total</span>
                  <strong>{formatNaira(subtotal)}</strong>
                </div>

                <button
                  type="button"
                  className="qm-pill-btn qm-pill-btn-primary"
                  style={{ width: '100%', height: '48px', marginTop: '16px', fontSize: '0.96rem' }}
                  onClick={() => navigate('/checkout')}
                >
                  Proceed to checkout ›
                </button>

                <div className="qm-secure-note">
                  <i className="fa-solid fa-lock" />
                  <span>
                    Secure checkout via <strong>Paystack</strong>. We never store your card details.
                    Encrypted end-to-end.
                  </span>
                </div>
              </aside>
            </div>
          </>
        )}
      </div>
    </section>
  );
};

export default Cart;
