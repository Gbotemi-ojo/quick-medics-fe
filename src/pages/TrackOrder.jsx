import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { trackOrderLookup } from '../api';
import { buildWhatsAppGeneralUrl, formatNaira } from '../utils/catalogHelpers';
import useWindowScrollToTop from '../hooks/useWindowScrollToTop';

const STATUS_FLOW = [
  { key: 'paid', label: 'Paid' },
  { key: 'confirmed', label: 'Confirmed' },
  { key: 'processing', label: 'Packing' },
  { key: 'shipped', label: 'Out for Delivery' },
  { key: 'delivered', label: 'Delivered' },
];

const getStatusIndex = (status) => {
  if (status === 'ready_for_pickup') return 3;
  const idx = STATUS_FLOW.findIndex((s) => s.key === status);
  return idx >= 0 ? idx : 0;
};

export default function TrackOrder() {
  useWindowScrollToTop();
  const [searchParams] = useSearchParams();

  const [lookupInput, setLookupInput] = useState(searchParams.get('ref') || '');
  const [orders, setOrders] = useState([]);
  const [searched, setSearched] = useState(false);
  const [unsupported, setUnsupported] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const runSearch = async (queryVal) => {
    const val = (queryVal || '').trim();
    if (!val) return;
    setLoading(true);
    setError('');
    setSearched(true);
    try {
      const isEmail = val.includes('@');
      const res = await trackOrderLookup(isEmail ? { email: val } : { ref: val });
      setUnsupported(Boolean(res.unsupported));
      setOrders(res.orders || []);
    } catch (err) {
      setError(err.message || 'Could not look up order');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const initialRef = searchParams.get('ref');
    if (initialRef) {
      runSearch(initialRef);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    runSearch(lookupInput);
  };

  return (
    <section className="qm-section" style={{ paddingBottom: '70px' }}>
      <div className="qm-container" style={{ maxWidth: '820px' }}>
        <nav className="qm-breadcrumb">
          <Link to="/">Catalog</Link>
          <span>›</span>
          <span className="current">Track your order</span>
        </nav>

        <div className="qm-checkout-card" style={{ marginBottom: '24px' }}>
          <h1 style={{ fontSize: '1.65rem', fontWeight: 800, margin: '0 0 6px' }}>Track your order</h1>
          <p className="qm-checkout-sub">
            Enter your QuickMedics order number (e.g. <strong>QM-104</strong>), Paystack payment
            reference, or the email address used at checkout.
          </p>

          <form onSubmit={handleSubmit} style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <input
              type="text"
              required
              value={lookupInput}
              onChange={(e) => setLookupInput(e.target.value)}
              placeholder="Order # (e.g. 104), payment reference, or email..."
              style={{
                flex: 1,
                minWidth: '240px',
                padding: '12px 16px',
                borderRadius: '9999px',
                border: '1.5px solid var(--qm-border)',
                fontSize: '0.94rem',
              }}
            />
            <button type="submit" className="qm-pill-btn qm-pill-btn-primary" disabled={loading}>
              {loading ? 'Searching...' : 'Track order'}
            </button>
          </form>

          {error && (
            <p style={{ color: 'var(--qm-danger)', marginTop: '12px', fontSize: '0.88rem' }}>{error}</p>
          )}
        </div>

        {unsupported && (
          <div className="qm-checkout-card" style={{ textAlign: 'center' }}>
            <h3>Live order lookup is activating</h3>
            <p style={{ color: 'var(--qm-muted)', marginBottom: '18px' }}>
              You can check your order status right now via your account or directly with our
              pharmacist on WhatsApp.
            </p>
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
              <Link to="/orders" className="qm-pill-btn qm-pill-btn-primary">
                View My Orders
              </Link>
              <a
                href={buildWhatsAppGeneralUrl(`Hello QuickMedics, please help me track order: ${lookupInput}`)}
                target="_blank"
                rel="noreferrer"
                className="qm-pill-btn qm-pill-btn-whatsapp"
              >
                <i className="fa-brands fa-whatsapp" /> Track on WhatsApp
              </a>
            </div>
          </div>
        )}

        {!loading && searched && !unsupported && orders.length === 0 && (
          <div className="qm-checkout-card" style={{ textAlign: 'center' }}>
            <h3 style={{ fontWeight: 800 }}>No matching order found</h3>
            <p style={{ color: 'var(--qm-muted)', marginBottom: '18px' }}>
              Double-check your order number or email address, or message our pharmacy team on WhatsApp.
            </p>
            <a
              href={buildWhatsAppGeneralUrl(`Hello QuickMedics, I need help tracking my order (${lookupInput}).`)}
              target="_blank"
              rel="noreferrer"
              className="qm-pill-btn qm-pill-btn-whatsapp"
            >
              <i className="fa-brands fa-whatsapp" /> Ask on WhatsApp
            </a>
          </div>
        )}

        {orders.map((order) => {
          const activeIdx = getStatusIndex(order.status);
          const isCancelled = order.status === 'cancelled';

          return (
            <div key={order.id} className="qm-checkout-card" style={{ marginBottom: '18px' }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  flexWrap: 'wrap',
                  gap: '10px',
                  marginBottom: '18px',
                }}
              >
                <div>
                  <h2 style={{ margin: 0 }}>Order #QM-{order.id}</h2>
                  <span style={{ fontSize: '0.84rem', color: 'var(--qm-muted)' }}>
                    Placed {new Date(order.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })} · Ref: {order.reference}
                  </span>
                </div>
                <span
                  className={`qm-badge ${
                    isCancelled ? 'qm-badge-rx' : 'qm-badge-in-stock'
                  }`}
                  style={{ fontSize: '0.78rem', padding: '5px 12px' }}
                >
                  {(order.status || 'paid').replace(/_/g, ' ').toUpperCase()}
                </span>
              </div>

              {!isCancelled && (
                <div className="qm-stepper" style={{ marginBottom: '20px' }}>
                  {STATUS_FLOW.map((s, idx) => (
                    <div
                      key={s.key}
                      className={`qm-step-item ${
                        idx < activeIdx ? 'done' : idx === activeIdx ? 'active' : ''
                      }`}
                    >
                      <div className="qm-step-circle">{idx < activeIdx ? '✓' : idx + 1}</div>
                      <span className="qm-step-label">{s.label}</span>
                      {idx < STATUS_FLOW.length - 1 && <div className="qm-step-line" />}
                    </div>
                  ))}
                </div>
              )}

              <div
                style={{
                  background: '#fafcfb',
                  border: '1px solid var(--qm-border)',
                  borderRadius: '14px',
                  padding: '14px 16px',
                  marginBottom: '14px',
                }}
              >
                {(order.items || []).map((item, idx) => (
                  <div
                    key={item.id || idx}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      padding: '6px 0',
                      borderBottom: idx < order.items.length - 1 ? '1px solid #edf2ee' : 'none',
                      fontSize: '0.9rem',
                    }}
                  >
                    <span>
                      <strong>{item.quantity}×</strong> {item.productName}
                    </span>
                    <strong>{formatNaira(item.price * item.quantity)}</strong>
                  </div>
                ))}
              </div>

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '10px',
                  fontSize: '0.88rem',
                }}
              >
                <span style={{ color: 'var(--qm-muted)' }}>
                  <strong>Destination:</strong> {order.deliveryAddress}
                </span>
                <strong style={{ fontSize: '1.05rem' }}>Total: {formatNaira(order.totalAmount)}</strong>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
