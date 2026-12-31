import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { addToCart } from '../app/features/cart/cartSlice';
import { lookupRefillsApi } from '../api';
import { buildWhatsAppGeneralUrl, formatNaira } from '../utils/catalogHelpers';
import useWindowScrollToTop from '../hooks/useWindowScrollToTop';

export default function Refills() {
  useWindowScrollToTop();
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);

  const [contact, setContact] = useState(user?.email || user?.phone || '');
  const [medications, setMedications] = useState([]);
  const [searched, setSearched] = useState(false);
  const [unsupported, setUnsupported] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLookup = async (e) => {
    e.preventDefault();
    if (!contact.trim()) return;
    setLoading(true);
    setError('');
    setSearched(true);
    try {
      const res = await lookupRefillsApi(contact.trim());
      setUnsupported(Boolean(res.unsupported));
      setMedications(res.medications || []);
    } catch (err) {
      setError(err.message || 'Could not find refills');
    } finally {
      setLoading(false);
    }
  };

  const handleAddSingle = (med) => {
    if (med.stock <= 0) return;
    dispatch(
      addToCart({
        product: {
          id: String(med.drugId || med.productName),
          productName: med.productName,
          activeIngredient: med.activeIngredient || '',
          imgUrl: med.image || '',
          category: med.category || 'General',
          volume: med.volume || 'Unit',
          price: Number(med.price),
          stock: Number(med.stock),
          isPrescriptionRequired: Boolean(med.isPrescriptionRequired),
        },
        num: med.lastQuantity || 1,
      })
    );
    toast.success(`Added ${med.productName} to cart`);
  };

  const handleReorderAll = () => {
    const available = medications.filter((m) => m.stock > 0);
    if (available.length === 0) return;
    available.forEach((med) => handleAddSingle(med));
    toast.success(`Added ${available.length} available medication(s) to your cart!`);
  };

  return (
    <section className="qm-section" style={{ paddingBottom: '70px' }}>
      <div className="qm-container" style={{ maxWidth: '860px' }}>
        <nav className="qm-breadcrumb">
          <Link to="/">Catalog</Link>
          <span>›</span>
          <span className="current">Find my refills</span>
        </nav>

        <div className="qm-checkout-card" style={{ marginBottom: '24px' }}>
          <h1 style={{ fontSize: '1.65rem', fontWeight: 800, margin: '0 0 6px' }}>
            Find my refills
          </h1>
          <p className="qm-checkout-sub">
            Enter the email address or phone number from your previous QuickMedics order. We’ll
            automatically check live stock and current prices so you can reorder in one tap.
          </p>

          <form onSubmit={handleLookup} style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <input
              type="text"
              required
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              placeholder="Email address or phone number..."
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
              {loading ? 'Looking up...' : 'Find past medications'}
            </button>
          </form>

          {error && (
            <p style={{ color: 'var(--qm-danger)', marginTop: '12px', fontSize: '0.88rem' }}>{error}</p>
          )}
        </div>

        {unsupported && (
          <div className="qm-checkout-card" style={{ textAlign: 'center' }}>
            <h3>Quick Refill Assistance</h3>
            <p style={{ color: 'var(--qm-muted)', marginBottom: '18px' }}>
              Sign in to view your order history or send your refill request directly to our
              pharmacist on WhatsApp.
            </p>
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
              <Link to="/orders" className="qm-pill-btn qm-pill-btn-primary">
                View My Orders
              </Link>
              <a
                href={buildWhatsAppGeneralUrl(`Hello QuickMedics Pharmacist, I would like to reorder my refill (${contact}).`)}
                target="_blank"
                rel="noreferrer"
                className="qm-pill-btn qm-pill-btn-whatsapp"
              >
                <i className="fa-brands fa-whatsapp" /> Reorder via WhatsApp
              </a>
            </div>
          </div>
        )}

        {!loading && searched && !unsupported && medications.length === 0 && (
          <div className="qm-checkout-card" style={{ textAlign: 'center' }}>
            <h3 style={{ fontWeight: 800 }}>No previous orders found</h3>
            <p style={{ color: 'var(--qm-muted)', marginBottom: '18px' }}>
              We couldn’t find past orders linked to “{contact}”. Check the email/phone or message our
              pharmacist for help.
            </p>
            <Link to="/" className="qm-pill-btn qm-pill-btn-primary">
              Browse all medications
            </Link>
          </div>
        )}

        {medications.length > 0 && (
          <div className="qm-checkout-card">
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '12px',
                flexWrap: 'wrap',
                marginBottom: '18px',
              }}
            >
              <div>
                <h2 style={{ margin: 0 }}>Your previous medications ({medications.length})</h2>
                <span style={{ fontSize: '0.84rem', color: 'var(--qm-muted)' }}>
                  Showing live availability &amp; pricing today
                </span>
              </div>
              <button
                type="button"
                className="qm-pill-btn qm-pill-btn-primary"
                onClick={handleReorderAll}
              >
                Reorder all available
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {medications.map((med, idx) => {
                const available = med.stock > 0;
                return (
                  <div
                    key={`${med.drugId || med.productName}-${idx}`}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '14px',
                      padding: '14px',
                      border: '1px solid var(--qm-border)',
                      borderRadius: '14px',
                      flexWrap: 'wrap',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flex: 1, minWidth: '220px' }}>
                      <div className="qm-cart-item-img" style={{ width: '58px', height: '58px' }}>
                        {med.image ? (
                          <img src={med.image} alt={med.productName} />
                        ) : (
                          <i className="fa-solid fa-capsules" style={{ color: 'var(--qm-brand-green)' }} />
                        )}
                      </div>
                      <div>
                        <div style={{ fontWeight: 800 }}>{med.productName}</div>
                        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginTop: '4px' }}>
                          <span className={`qm-badge ${available ? 'qm-badge-in-stock' : 'qm-badge-out-stock'}`}>
                            {available ? `In stock (${med.stock})` : 'Out of stock'}
                          </span>
                          {med.isPrescriptionRequired && <span className="qm-badge qm-badge-rx">Rx</span>}
                          <span style={{ fontSize: '0.78rem', color: 'var(--qm-muted)' }}>
                            Last ordered {new Date(med.lastOrderedAt).toLocaleDateString('en-GB', { month: 'short', year: 'numeric' })}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                      <strong style={{ fontSize: '1.05rem' }}>{formatNaira(med.price)}</strong>
                      <button
                        type="button"
                        className="qm-pill-btn qm-pill-btn-primary"
                        disabled={!available}
                        onClick={() => handleAddSingle(med)}
                      >
                        {available ? '+ Add to cart' : 'Unavailable'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
