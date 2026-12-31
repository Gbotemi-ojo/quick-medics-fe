import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { logout } from '../../app/features/auth/authSlice';
import { PHONE_DISPLAY } from '../../api';
import { buildWhatsAppGeneralUrl } from '../../utils/catalogHelpers';
import logoImg from '../../Images/qm-1.jpg';
import './navbar.css';

const SearchSvg = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="8" />
    <line x1="21" y1="21" x2="16.65" y2="16.65" />
  </svg>
);

const WhatsAppSvg = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
    <path d="M16.75 13.96c.25.13.41.2.52.34.11.14.15.33.1.5-.05.17-.17.31-.38.45-.21.14-.5.28-.88.2-1.13-.25-2.06-.69-2.85-1.25-.79-.56-1.42-1.29-1.89-2.11-.47-.82-.7-1.72-.7-2.68 0-.5.06-.93.18-1.28.12-.35.32-.62.59-.81.27-.19.59-.29.93-.29.25 0 .48.06.68.18.2.12.33.28.4.48.07.2.07.39.04.58-.03.19-.1.38-.19.56-.09.18-.2.35-.33.51s-.28.31-.45.45c-.17.14-.3.26-.39.38s-.15.24-.15.34c0 .11.03.21.08.31s.15.18.27.26c.33.2.68.43 1.05.68.37.25.68.43.92.56.24.13.41.2.52.22.11.02.21 0 .29-.02.08-.02.16-.06.22-.11.06-.05.12-.11.17-.18.05-.07.1-.14.15-.22.11-.17.25-.3.41-.39.16-.09.32-.13.49-.13.17 0 .33.04.46.11.13.07.24.18.32.31.08.13.12.28.12.44 0 .16-.04.31-.12.45zM12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z" />
  </svg>
);

const CartSvg = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="9" cy="21" r="1" />
    <circle cx="20" cy="21" r="1" />
    <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
  </svg>
);

const UserSvg = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
    <circle cx="12" cy="7" r="4" />
  </svg>
);

export default function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const { cartList } = useSelector((state) => state.cart);
  const { isAuthenticated, user } = useSelector((state) => state.auth);

  const totalCartItems = cartList.reduce((sum, item) => sum + Number(item.qty || 1), 0);

  // Sync search input with URL ?q= or ?search=
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const q = params.get('q') || params.get('search') || '';
    setSearchQuery(q);
  }, [location.search]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    if (trimmed) {
      navigate(`/?q=${encodeURIComponent(trimmed)}`);
    } else {
      navigate('/');
    }
  };

  const handleClearSearch = () => {
    setSearchQuery('');
    if (location.pathname === '/' && location.search.includes('q=')) {
      navigate('/');
    }
  };

  const handleLogout = () => {
    dispatch(logout());
    setAccountOpen(false);
    setMobileMenuOpen(false);
    navigate('/');
  };

  return (
    <header className="qm-header">
      <div className="qm-container">
        <div className="qm-header-main">
          {/* Brand Logo */}
          <Link to="/" className="qm-brand">
            <img src={logoImg} alt="QuickMedics Pharmacy" className="qm-brand-logo" />
            <div className="qm-brand-text">
              <span className="qm-brand-name">QuickMedics</span>
              <span className="qm-brand-meta">Pharmacy · Open Mon–Sat</span>
            </div>
          </Link>

          {/* Desktop Search Bar */}
          <form onSubmit={handleSearchSubmit} className="qm-search-form qm-search-desktop" role="search">
            <span className="qm-search-icon" aria-hidden="true">
              <SearchSvg />
            </span>
            <input
              type="text"
              className="qm-search-input"
              placeholder="Search medicines, brands, symptoms or health products"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="Search medicines"
            />
            {searchQuery && (
              <button
                type="button"
                className="qm-search-clear"
                onClick={handleClearSearch}
                aria-label="Clear search"
              >
                ×
              </button>
            )}
          </form>

          {/* Right Actions */}
          <div className="qm-header-actions">
            {/* Preserved QuickMedics Links */}
            <nav className="qm-quick-links" aria-label="Primary links">
              <Link
                to="/training"
                className={location.pathname === '/training' ? 'active' : ''}
              >
                Training
              </Link>
              <Link
                to="/affiliate"
                className={location.pathname === '/affiliate' ? 'active' : ''}
              >
                Affiliate
              </Link>
              <Link
                to="/track"
                className={location.pathname === '/track' ? 'active' : ''}
              >
                Track
              </Link>
            </nav>

            {/* WhatsApp Pharmacist Pill (Desktop) */}
            <a
              href={buildWhatsAppGeneralUrl()}
              target="_blank"
              rel="noreferrer"
              className="qm-wa-pill"
            >
              <WhatsAppSvg size={18} />
              <span className="qm-wa-pill-text">
                <small>CHAT WITH A PHARMACIST</small>
                <strong>{PHONE_DISPLAY}</strong>
              </span>
            </a>

            {/* WhatsApp Circular Icon (Mobile/Tablet) */}
            <a
              href={buildWhatsAppGeneralUrl()}
              target="_blank"
              rel="noreferrer"
              className="qm-icon-circle qm-wa-circle"
              aria-label="Chat with a pharmacist on WhatsApp"
            >
              <WhatsAppSvg size={20} />
            </a>

            {/* Account Button / Dropdown */}
            <div className="qm-account-wrap">
              <button
                type="button"
                className="qm-icon-circle"
                onClick={() => setAccountOpen((v) => !v)}
                aria-label="Account menu"
                title={isAuthenticated ? `Hi, ${user?.name}` : 'Account & Orders'}
              >
                <UserSvg />
              </button>
              {accountOpen && (
                <>
                  <div className="qm-dropdown-backdrop" onClick={() => setAccountOpen(false)} />
                  <div className="qm-account-dropdown">
                    {isAuthenticated ? (
                      <>
                        <div className="qm-dropdown-header">
                          <strong>Hi, {user?.name?.split(' ')[0] || 'Customer'}</strong>
                          <span>{user?.email}</span>
                        </div>
                        <Link to="/profile" onClick={() => setAccountOpen(false)}>
                          My Account
                        </Link>
                        <Link to="/orders" onClick={() => setAccountOpen(false)}>
                          My Orders
                        </Link>
                        <Link to="/refills" onClick={() => setAccountOpen(false)}>
                          Find My Refills
                        </Link>
                        <Link to="/track" onClick={() => setAccountOpen(false)}>
                          Track an Order
                        </Link>
                        <button type="button" className="danger" onClick={handleLogout}>
                          Logout
                        </button>
                      </>
                    ) : (
                      <>
                        <Link to="/login" onClick={() => setAccountOpen(false)}>
                          Sign In / Register
                        </Link>
                        <Link to="/track" onClick={() => setAccountOpen(false)}>
                          Track Your Order
                        </Link>
                        <Link to="/refills" onClick={() => setAccountOpen(false)}>
                          Find My Refills
                        </Link>
                      </>
                    )}
                  </div>
                </>
              )}
            </div>

            {/* Cart Circle Button */}
            <Link to="/cart" className="qm-icon-circle qm-cart-circle" aria-label="View cart">
              <CartSvg />
              {totalCartItems > 0 && <span className="qm-cart-badge">{totalCartItems}</span>}
            </Link>

            {/* Mobile Hamburger */}
            <button
              type="button"
              className="qm-icon-circle qm-mobile-menu-btn"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open menu"
            >
              ☰
            </button>
          </div>
        </div>

        {/* Mobile Search Row (Apex 2-row mobile header) */}
        <form onSubmit={handleSearchSubmit} className="qm-search-form qm-search-mobile" role="search">
          <span className="qm-search-icon" aria-hidden="true">
            <SearchSvg />
          </span>
          <input
            type="text"
            className="qm-search-input"
            placeholder="Search medicines, brands, symptoms..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            aria-label="Search medicines"
          />
          {searchQuery && (
            <button
              type="button"
              className="qm-search-clear"
              onClick={handleClearSearch}
              aria-label="Clear search"
            >
              ×
            </button>
          )}
        </form>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="qm-mobile-overlay" onClick={() => setMobileMenuOpen(false)}>
          <div className="qm-mobile-drawer" onClick={(e) => e.stopPropagation()}>
            <div className="qm-mobile-drawer-head">
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <img src={logoImg} alt="QuickMedics" className="qm-brand-logo" />
                <strong>QuickMedics</strong>
              </div>
              <button type="button" onClick={() => setMobileMenuOpen(false)} aria-label="Close menu">
                ×
              </button>
            </div>
            <nav className="qm-mobile-nav">
              <Link to="/" onClick={() => setMobileMenuOpen(false)}>All Medications</Link>
              <Link to="/featured" onClick={() => setMobileMenuOpen(false)}>Featured This Week</Link>
              <Link to="/track" onClick={() => setMobileMenuOpen(false)}>Track Your Order</Link>
              <Link to="/refills" onClick={() => setMobileMenuOpen(false)}>Find My Refills</Link>
              <div className="qm-mobile-divider" />
              <Link to="/training" onClick={() => setMobileMenuOpen(false)}>Pharmacy Training</Link>
              <Link to="/affiliate" onClick={() => setMobileMenuOpen(false)}>Affiliate Program</Link>
              <Link to="/contact" onClick={() => setMobileMenuOpen(false)}>Contact &amp; Location</Link>
              <Link to="/returns" onClick={() => setMobileMenuOpen(false)}>Return Policy</Link>
              <div className="qm-mobile-divider" />
              {isAuthenticated ? (
                <>
                  <Link to="/profile" onClick={() => setMobileMenuOpen(false)}>My Account</Link>
                  <Link to="/orders" onClick={() => setMobileMenuOpen(false)}>My Orders</Link>
                  <button type="button" className="danger" onClick={handleLogout}>Logout</button>
                </>
              ) : (
                <Link to="/login" onClick={() => setMobileMenuOpen(false)}>Sign In / Register</Link>
              )}
            </nav>
          </div>
        </div>
      )}
    </header>
  );
}
