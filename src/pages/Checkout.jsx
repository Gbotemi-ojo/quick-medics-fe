import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { PaystackButton } from 'react-paystack';
import { toast } from 'react-toastify';
import { clearCart } from '../app/features/cart/cartSlice';
import { getPaystackKey, verifyPayment, STORE_ADDRESS } from '../api';
import { buildWhatsAppGeneralUrl, formatNaira } from '../utils/catalogHelpers';
import './cart.css';

const STEPS = [
  { id: 1, label: 'Contact' },
  { id: 2, label: 'Delivery' },
  { id: 3, label: 'Payment' },
  { id: 4, label: 'Review' },
];

export default function Checkout() {
  const { cartList } = useSelector((state) => state.cart);
  const { user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();

  const [step, setStep] = useState(1);
  const [paystackKey, setPaystackKey] = useState('');
  const [processing, setProcessing] = useState(false);
  const [completedOrder, setCompletedOrder] = useState(null);

  // Step 1: Contact
  const [fullName, setFullName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [email, setEmail] = useState(user?.email || '');
  const [dob, setDob] = useState('');
  const [gender, setGender] = useState('');

  // Step 2: Delivery vs Pickup
  const [fulfillment, setFulfillment] = useState('delivery'); // 'delivery' | 'pickup'
  const [address, setAddress] = useState('');
  const [deliveryNote, setDeliveryNote] = useState('');

  useEffect(() => {
    window.scrollTo(0, 0);
    getPaystackKey()
      .then((key) => setPaystackKey(key))
      .catch((err) => console.error('Paystack key error:', err));
  }, []);

  useEffect(() => {
    if (user) {
      setFullName((v) => v || user.name || '');
      setEmail((v) => v || user.email || '');
      setPhone((v) => v || user.phone || '');
    }
  }, [user]);

  const subtotal = cartList.reduce((sum, item) => sum + Number(item.qty || 1) * Number(item.price || 0), 0);
  const totalItems = cartList.reduce((sum, item) => sum + Number(item.qty || 1), 0);
  const hasRxItem = cartList.some((item) => Boolean(item.isPrescriptionRequired));

  const effectiveAddress =
    fulfillment === 'pickup'
      ? `STORE PICKUP — QuickMedics Pharmacy (${STORE_ADDRESS})${deliveryNote ? ` | Note: ${deliveryNote}` : ''}`
      : `${address.trim()}${deliveryNote ? ` | Note: ${deliveryNote}` : ''}`;

  const canProceedStep1 = fullName.trim() && phone.trim() && email.trim().includes('@');
  const canProceedStep2 = fulfillment === 'pickup' || address.trim().length >= 5;

  const handlePaymentSuccess = async (referenceObj) => {
    const refString = referenceObj.reference || referenceObj.trxref || referenceObj;
    setProcessing(true);
    toast.info('Confirming your order...');

    const payload = {
      reference: refString,
      cartItems: cartList,
      address: effectiveAddress,
      user: user || null,
      guestDetails: user ? null : { name: fullName.trim(), email: email.trim(), phone: phone.trim() },
    };

    try {
      const result = await verifyPayment(payload);
      if (result.success) {
        const orderSummary = {
          orderId: result.data?.orderId,
          reference: refString,
          total: subtotal,
          address: effectiveAddress,
          email: email.trim(),
          hasRxItem,
        };
        dispatch(clearCart());
        setCompletedOrder(orderSummary);
        toast.success('Order placed successfully!');
      } else {
        toast.error(result.message || 'Order verification failed.');
      }
    } catch (err) {
      console.error(err);
      toast.error('Payment received, but network verification had an issue. Please contact support with your reference.');
    } finally {
      setProcessing(false);
    }
  };

  const paystackProps = {
    email: email.trim(),
    amount: Math.round(subtotal * 100),
    metadata: {
      name: fullName.trim(),
      phone: phone.trim(),
      address: effectiveAddress,
      dob: dob || undefined,
      gender: gender || undefined,
      cartItems: cartList,
    },
    publicKey: paystackKey,
    text: processing ? 'Confirming order...' : `Pay ${formatNaira(subtotal)}`,
    onSuccess: handlePaymentSuccess,
    onClose: () => toast.info('Payment cancelled.'),
  };

  // --- ORDER CONFIRMED VIEW ---
  if (completedOrder) {
    return (
      <section className="qm-cart-page">
        <div className="qm-container" style={{ maxWidth: '720px' }}>
          <div className="qm-checkout-card" style={{ textAlign: 'center', padding: '42px 28px' }}>
            <div
              style={{
                width: '70px',
                height: '70px',
                borderRadius: '50%',
                background: 'var(--qm-brand-tint-2)',
                color: 'var(--qm-primary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 18px',
                fontSize: '1.8rem',
              }}
            >
              ✓
            </div>
            <h1 style={{ fontWeight: 800, marginBottom: '8px' }}>Order confirmed!</h1>
            <p style={{ color: 'var(--qm-muted)', marginBottom: '22px' }}>
              Thank you, <strong>{fullName}</strong>. A confirmation receipt has been sent to{' '}
              <strong>{completedOrder.email}</strong>.
            </p>

            <div
              style={{
                background: '#fafcfb',
                border: '1px solid var(--qm-border)',
                borderRadius: '14px',
                padding: '16px 20px',
                textAlign: 'left',
                marginBottom: '22px',
              }}
            >
              <div className="qm-summary-line">
                <span>Order Number</span>
                <strong>#QM-{completedOrder.orderId || 'CONFIRMED'}</strong>
              </div>
              <div className="qm-summary-line">
                <span>Payment Reference</span>
                <strong>{completedOrder.reference}</strong>
              </div>
              <div className="qm-summary-line">
                <span>Amount Paid</span>
                <strong>{formatNaira(completedOrder.total)}</strong>
              </div>
              <div className="qm-summary-line" style={{ marginBottom: 0 }}>
                <span>Fulfillment</span>
                <span style={{ textAlign: 'right', maxWidth: '65%' }}>{completedOrder.address}</span>
              </div>
            </div>

            {completedOrder.hasRxItem && (
              <div className="qm-rx-notice" style={{ textAlign: 'left', marginBottom: '22px' }}>
                <div className="qm-rx-notice-icon">Rx</div>
                <div>
                  <strong>Share your prescription</strong>
                  <p>
                    Since your order includes prescription medication, please send a photo of your
                    prescription to our pharmacist on WhatsApp so we can dispatch immediately.
                  </p>
                </div>
              </div>
            )}

            <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
              <Link
                to={`/track?ref=${encodeURIComponent(completedOrder.orderId || completedOrder.reference)}`}
                className="qm-pill-btn qm-pill-btn-primary"
              >
                Track your order
              </Link>
              {completedOrder.hasRxItem && (
                <a
                  href={buildWhatsAppGeneralUrl(
                    `Hello QuickMedics Pharmacist, I just placed order #QM-${completedOrder.orderId || completedOrder.reference} and would like to share my prescription.`
                  )}
                  target="_blank"
                  rel="noreferrer"
                  className="qm-pill-btn qm-pill-btn-whatsapp"
                >
                  <i className="fa-brands fa-whatsapp" /> Share Rx on WhatsApp
                </a>
              )}
              <Link to="/" className="qm-pill-btn qm-pill-btn-outline">
                Continue shopping
              </Link>
            </div>
          </div>
        </div>
      </section>
    );
  }

  // --- EMPTY CART GUARD ---
  if (cartList.length === 0) {
    return (
      <section className="qm-cart-page">
        <div className="qm-container">
          <div className="qm-empty-cart">
            <h1>Your cart is empty</h1>
            <p>Add medications to your cart before proceeding to checkout.</p>
            <Link to="/" className="qm-pill-btn qm-pill-btn-primary">
              Browse all medications
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="qm-cart-page">
      <div className="qm-container">
        <nav className="qm-breadcrumb" aria-label="Breadcrumb">
          <Link to="/">Catalog</Link>
          <span>›</span>
          <Link to="/cart">Cart</Link>
          <span>›</span>
          <span className="current">Checkout</span>
        </nav>

        {/* 4-Step Progress Stepper (Exact Apex Checkout Flow) */}
        <div className="qm-stepper" aria-label="Checkout steps">
          {STEPS.map((s, idx) => (
            <div
              key={s.id}
              className={`qm-step-item ${step === s.id ? 'active' : step > s.id ? 'done' : ''}`}
            >
              <div className="qm-step-circle">{step > s.id ? '✓' : s.id}</div>
              <span className="qm-step-label">{s.label}</span>
              {idx < STEPS.length - 1 && <div className="qm-step-line" />}
            </div>
          ))}
        </div>

        <div className="qm-cart-layout">
          {/* Left: Active Step Form */}
          <div className="qm-checkout-card">
            {step === 1 && (
              <div>
                <h2>1. Contact details</h2>
                <p className="qm-checkout-sub">
                  Used for order confirmations, delivery updates, and future one-tap refill lookups.
                </p>

                <div className="qm-field">
                  <label>Full name *</label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Tunde Adeyemi"
                  />
                </div>

                <div className="qm-field-grid">
                  <div className="qm-field">
                    <label>Phone number *</label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="0801 234 5678"
                    />
                  </div>
                  <div className="qm-field">
                    <label>Email address *</label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                    />
                  </div>
                </div>

                <div className="qm-field-grid">
                  <div className="qm-field">
                    <label>Date of birth (optional — matches pharmacy records)</label>
                    <input type="date" value={dob} onChange={(e) => setDob(e.target.value)} />
                  </div>
                  <div className="qm-field">
                    <label>Gender (optional)</label>
                    <select value={gender} onChange={(e) => setGender(e.target.value)}>
                      <option value="">Prefer not to say</option>
                      <option value="Female">Female</option>
                      <option value="Male">Male</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                </div>

                <div className="qm-checkout-footer">
                  <Link to="/cart" className="qm-pill-btn qm-pill-btn-outline">
                    ← Back to cart
                  </Link>
                  <button
                    type="button"
                    className="qm-pill-btn qm-pill-btn-primary"
                    disabled={!canProceedStep1}
                    onClick={() => setStep(2)}
                  >
                    Continue to delivery ›
                  </button>
                </div>
              </div>
            )}

            {step === 2 && (
              <div>
                <h2>2. Delivery or pickup</h2>
                <p className="qm-checkout-sub">
                  Choose same-day delivery across Lagos or inspect your medicines with a pharmacist at
                  our Ipaja outlet.
                </p>

                <div className="qm-choice-grid">
                  <button
                    type="button"
                    className={`qm-choice-card ${fulfillment === 'delivery' ? 'selected' : ''}`}
                    onClick={() => setFulfillment('delivery')}
                  >
                    <strong>🚚 Same-day Delivery</strong>
                    <p>Dispatched from Megida-Ipaja. Orders before 4pm delivered same day.</p>
                  </button>

                  <button
                    type="button"
                    className={`qm-choice-card ${fulfillment === 'pickup' ? 'selected' : ''}`}
                    onClick={() => setFulfillment('pickup')}
                  >
                    <strong>🏥 Pick up at Pharmacy (Free)</strong>
                    <p>Collect &amp; inspect your order with a pharmacist at Guide Plaza, Alaja Rd.</p>
                  </button>
                </div>

                {fulfillment === 'delivery' ? (
                  <div className="qm-field">
                    <label>Full delivery address *</label>
                    <textarea
                      rows={3}
                      required
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="House number, street name, nearest bus stop, area, Lagos..."
                    />
                  </div>
                ) : (
                  <div
                    style={{
                      padding: '14px 16px',
                      borderRadius: '14px',
                      background: 'var(--qm-brand-tint)',
                      border: '1px solid #bbf7d0',
                      marginBottom: '16px',
                      fontSize: '0.88rem',
                    }}
                  >
                    <strong>QuickMedics Pharmacy — Megida-Ipaja</strong>
                    <p style={{ margin: '4px 0 0', color: 'var(--qm-ink-soft)' }}>{STORE_ADDRESS}</p>
                  </div>
                )}

                <div className="qm-field">
                  <label>Pharmacist or delivery note (optional)</label>
                  <input
                    type="text"
                    value={deliveryNote}
                    onChange={(e) => setDeliveryNote(e.target.value)}
                    placeholder="e.g. Call on arrival, preferred pickup time..."
                  />
                </div>

                <div className="qm-checkout-footer">
                  <button
                    type="button"
                    className="qm-pill-btn qm-pill-btn-outline"
                    onClick={() => setStep(1)}
                  >
                    ← Back
                  </button>
                  <button
                    type="button"
                    className="qm-pill-btn qm-pill-btn-primary"
                    disabled={!canProceedStep2}
                    onClick={() => setStep(3)}
                  >
                    Continue to payment ›
                  </button>
                </div>
              </div>
            )}

            {step === 3 && (
              <div>
                <h2>3. Payment method</h2>
                <p className="qm-checkout-sub">
                  All online payments are encrypted and processed securely via Paystack.
                </p>

                <div className="qm-choice-card selected" style={{ marginBottom: '18px' }}>
                  <strong>💳 Pay Online with Paystack</strong>
                  <p>
                    Pay instantly with Debit/Credit Card, Bank Transfer, USSD, or Apple Pay. Instant
                    order confirmation.
                  </p>
                </div>

                {hasRxItem && (
                  <div className="qm-rx-notice">
                    <div className="qm-rx-notice-icon">Rx</div>
                    <div>
                      <strong>Prescription verification</strong>
                      <p>
                        You can upload or send your prescription via WhatsApp right after completing
                        checkout. If our pharmacist cannot dispense it, you receive a full refund.
                      </p>
                    </div>
                  </div>
                )}

                <div className="qm-checkout-footer">
                  <button
                    type="button"
                    className="qm-pill-btn qm-pill-btn-outline"
                    onClick={() => setStep(2)}
                  >
                    ← Back
                  </button>
                  <button
                    type="button"
                    className="qm-pill-btn qm-pill-btn-primary"
                    onClick={() => setStep(4)}
                  >
                    Review order ›
                  </button>
                </div>
              </div>
            )}

            {step === 4 && (
              <div>
                <h2>4. Review &amp; pay</h2>
                <p className="qm-checkout-sub">
                  Double-check your contact and fulfillment details before completing payment.
                </p>

                <div
                  style={{
                    border: '1px solid var(--qm-border)',
                    borderRadius: '14px',
                    padding: '16px',
                    background: '#fafcfb',
                    marginBottom: '18px',
                    fontSize: '0.88rem',
                  }}
                >
                  <div className="qm-summary-line">
                    <span>Customer</span>
                    <strong>{fullName}</strong>
                  </div>
                  <div className="qm-summary-line">
                    <span>Phone &amp; Email</span>
                    <span>
                      {phone} · {email}
                    </span>
                  </div>
                  <div className="qm-summary-line" style={{ marginBottom: 0 }}>
                    <span>{fulfillment === 'pickup' ? 'Pickup Location' : 'Delivery Address'}</span>
                    <span style={{ textAlign: 'right', maxWidth: '65%' }}>{effectiveAddress}</span>
                  </div>
                </div>

                <div className="qm-checkout-footer">
                  <button
                    type="button"
                    className="qm-pill-btn qm-pill-btn-outline"
                    onClick={() => setStep(3)}
                  >
                    ← Back
                  </button>

                  {paystackKey ? (
                    <PaystackButton className="qm-paystack-btn" {...paystackProps} />
                  ) : (
                    <button type="button" className="qm-pill-btn qm-pill-btn-primary" disabled>
                      Connecting to Paystack...
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Right: Persistent Order Summary */}
          <aside className="qm-summary-card">
            <h2>Order summary ({totalItems})</h2>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '14px' }}>
              {cartList.map((item) => (
                <div
                  key={item.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    gap: '10px',
                    fontSize: '0.86rem',
                  }}
                >
                  <span style={{ color: 'var(--qm-ink-soft)' }}>
                    <strong>{item.qty}×</strong> {item.productName}
                  </span>
                  <strong style={{ whiteSpace: 'nowrap' }}>{formatNaira(item.price * item.qty)}</strong>
                </div>
              ))}
            </div>

            <div className="qm-summary-divider" />

            <div className="qm-summary-line">
              <span>Subtotal</span>
              <strong>{formatNaira(subtotal)}</strong>
            </div>
            <div className="qm-summary-line">
              <span>Delivery</span>
              <span>{fulfillment === 'pickup' ? 'Free pickup' : 'Confirmed by dispatch'}</span>
            </div>

            <div className="qm-summary-divider" />

            <div className="qm-summary-total">
              <span>Total</span>
              <strong>{formatNaira(subtotal)}</strong>
            </div>

            <div className="qm-secure-note">
              <i className="fa-solid fa-shield-halved" />
              <span>Secured by Paystack · Authentic NAFDAC-verified medications guaranteed.</span>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
