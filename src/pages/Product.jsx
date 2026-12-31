import React, { useEffect, useState } from 'react';
import { useParams, useSearchParams, Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { toast } from 'react-toastify';
import { addToCart } from '../app/features/cart/cartSlice';
import ProductCard from '../components/ProductCard/ProductCard';
import EasyReorderBand from '../components/EasyReorderBand';
import useWindowScrollToTop from '../hooks/useWindowScrollToTop';
import { fetchDrugDetail, fetchBundleDetail, fetchDrugsCatalog } from '../api';
import {
  buildWhatsAppProductUrl,
  formatCategoryTitle,
  formatExpiryMonthYear,
  formatNaira,
  mapApiDrugToProduct,
  slugifyCategory,
} from '../utils/catalogHelpers';
import './product.css';

const Product = () => {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const isBundleMode = searchParams.get('kind') === 'bundle';
  const dispatch = useDispatch();

  const [product, setProduct] = useState(null);
  const [bundleData, setBundleData] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [imgError, setImgError] = useState(false);

  useWindowScrollToTop();

  useEffect(() => {
    let active = true;
    setQuantity(1);
    setActiveTab('overview');
    setImgError(false);

    const load = async () => {
      setLoading(true);
      try {
        if (isBundleMode) {
          const b = await fetchBundleDetail(id);
          if (!active) return;
          if (b) {
            setBundleData(b);
            setProduct({
              id: `bundle-${b.id}`,
              productName: b.name,
              activeIngredient: `${b.items?.length || 0} curated medications`,
              imgUrl: b.imageUrl || b.items?.[0]?.drugImage || '',
              category: 'Bundles',
              volume: `${b.items?.length || 0} items`,
              price: Number(b.price),
              stock: b.isAvailable ? 10 : 0,
              discount: 0,
              isFeatured: Boolean(b.isFeatured),
              isPrescriptionRequired: Boolean(b.isPrescriptionRequired),
              description: b.description || '',
              isBundle: true,
            });
          } else {
            setProduct(null);
          }
        } else {
          const item = await fetchDrugDetail(id);
          if (!active) return;
          if (item) {
            const mapped = mapApiDrugToProduct(item);
            setProduct(mapped);
            setBundleData(null);

            const relRes = await fetchDrugsCatalog({
              page: 1,
              limit: 8,
              category: item.category || '',
              sortBy: 'name',
              sortOrder: 'asc',
            });
            if (active && relRes?.items) {
              setRelatedProducts(
                relRes.items
                  .filter((p) => String(p.id) !== String(item.id))
                  .slice(0, 4)
                  .map(mapApiDrugToProduct)
              );
            }
          } else {
            setProduct(null);
          }
        }
      } catch (err) {
        console.error('Failed to load product:', err);
      } finally {
        if (active) setLoading(false);
      }
    };

    load();
    return () => {
      active = false;
    };
  }, [id, isBundleMode]);

  if (loading) {
    return (
      <div className="qm-container" style={{ padding: '60px 20px' }}>
        <div className="qm-pdp-grid">
          <div className="qm-skeleton-box" style={{ height: '380px', borderRadius: '20px' }} />
          <div>
            <div className="qm-skeleton-box" style={{ height: '32px', width: '75%', marginBottom: '14px' }} />
            <div className="qm-skeleton-box" style={{ height: '20px', width: '45%', marginBottom: '20px' }} />
            <div className="qm-skeleton-box" style={{ height: '54px', borderRadius: '9999px' }} />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="qm-container" style={{ padding: '80px 20px', textAlign: 'center' }}>
        <h2 style={{ fontWeight: 800 }}>Medication not found</h2>
        <p style={{ color: 'var(--qm-muted)', marginBottom: '20px' }}>
          This product may have been removed or is no longer listed.
        </p>
        <Link to="/" className="qm-pill-btn qm-pill-btn-primary">
          Back to catalog
        </Link>
      </div>
    );
  }

  const isOutOfStock = product.stock <= 0;
  const isLowStock = product.stock > 0 && product.stock <= 5;
  const maxQty = product.stock > 0 ? product.stock : 1;
  const lineTotal = product.price * quantity;

  const handleAdd = () => {
    if (isOutOfStock) return;
    dispatch(addToCart({ product, num: quantity }));
    toast.success(`Added ${quantity}× ${product.productName} to cart`);
  };

  return (
    <div className="qm-pdp-page">
      <div className="qm-container">
        {/* Breadcrumb: Catalog › Unit/Category › Product Name */}
        <nav className="qm-breadcrumb" aria-label="Breadcrumb">
          <Link to="/">Catalog</Link>
          <span>›</span>
          {!isBundleMode && product.category ? (
            <>
              <Link to={`/categories/${slugifyCategory(product.category)}`}>
                {formatCategoryTitle(product.category)}
              </Link>
              <span>›</span>
            </>
          ) : (
            <>
              <span>Bundle</span>
              <span>›</span>
            </>
          )}
          <span className="current">{product.productName}</span>
        </nav>

        {/* Main 2-Column Product Hero */}
        <div className="qm-pdp-grid">
          {/* Left: Product Image Frame */}
          <div className="qm-pdp-media">
            <div className="qm-pdp-media-badges">
              {product.isBundle && <span className="qm-badge qm-badge-bundle">Bundle</span>}
              {product.isFeatured && <span className="qm-badge qm-badge-featured">Featured</span>}
              {product.isPrescriptionRequired && <span className="qm-badge qm-badge-rx">Rx Required</span>}
              {product.discount > 0 && (
                <span className="qm-badge" style={{ background: '#14532d', color: '#fff' }}>
                  -{product.discount}% OFF
                </span>
              )}
            </div>

            {product.imgUrl && !imgError ? (
              <img src={product.imgUrl} alt={product.productName} onError={() => setImgError(true)} />
            ) : (
              <div className="qm-drug-img-fallback" style={{ width: '96px', height: '96px', fontSize: '2.4rem' }}>
                <i className={isBundleMode ? 'fa-solid fa-kit-medical' : 'fa-solid fa-capsules'} />
              </div>
            )}
          </div>

          {/* Right: Title, Price, Stepper, Actions & Spec Grid */}
          <div className="qm-pdp-info">
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '10px' }}>
              <span className="qm-badge qm-badge-unit">{product.volume || 'UNIT'}</span>
              {isOutOfStock ? (
                <span className="qm-badge qm-badge-out-stock">Out of stock</span>
              ) : isLowStock ? (
                <span className="qm-badge qm-badge-low-stock">Low stock · {product.stock} left</span>
              ) : (
                <span className="qm-badge qm-badge-in-stock">In stock · {product.stock} available</span>
              )}
            </div>

            <h1 className="qm-pdp-title">{product.productName}</h1>

            {product.activeIngredient && (
              <p className="qm-pdp-api">
                Active ingredient: <strong>{product.activeIngredient}</strong>
              </p>
            )}

            <div className="qm-pdp-price-block">
              <span className="qm-pdp-price">{formatNaira(product.price)}</span>
              {bundleData?.retailTotal > product.price && (
                <span className="qm-drug-old-price" style={{ fontSize: '1rem' }}>
                  {formatNaira(bundleData.retailTotal)}
                </span>
              )}
              <span className="qm-pdp-unit-note">per {product.volume || 'unit'}</span>
            </div>

            {/* Prescription Notice (Apex Style) */}
            {product.isPrescriptionRequired && (
              <div className="qm-rx-notice">
                <div className="qm-rx-notice-icon">Rx</div>
                <div>
                  <strong>Prescription medication</strong>
                  <p>
                    We’ll confirm your prescription before dispatch — you can present it at pickup,
                    share via WhatsApp, or email it to <strong>admin@quickmedics.ng</strong> after
                    ordering.
                  </p>
                </div>
              </div>
            )}

            {/* Bundle Out-of-stock Component Alert */}
            {isBundleMode && bundleData && !bundleData.isAvailable && (
              <div className="qm-rx-notice" style={{ background: '#fffaeb', borderColor: '#fedf89' }}>
                <div className="qm-rx-notice-icon" style={{ background: '#d97706' }}>!</div>
                <div>
                  <strong>Component temporarily out of stock</strong>
                  <p>
                    Unavailable item(s): {bundleData.outOfStockItems?.join(', ')}. Chat with our
                    pharmacist for an immediate alternative.
                  </p>
                </div>
              </div>
            )}

            {/* Quantity Stepper + Add to Cart + WhatsApp */}
            <div className="qm-pdp-action-row">
              <div className="qm-qty-stepper">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  disabled={isOutOfStock || quantity <= 1}
                  aria-label="Decrease quantity"
                >
                  −
                </button>
                <input
                  type="number"
                  min="1"
                  max={maxQty}
                  value={quantity}
                  onChange={(e) => {
                    const val = parseInt(e.target.value, 10) || 1;
                    setQuantity(Math.min(maxQty, Math.max(1, val)));
                  }}
                  aria-label="Quantity"
                />
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))}
                  disabled={isOutOfStock || quantity >= maxQty}
                  aria-label="Increase quantity"
                >
                  +
                </button>
              </div>

              <button
                type="button"
                className="qm-pill-btn qm-pill-btn-primary qm-pdp-add-btn"
                disabled={isOutOfStock}
                onClick={handleAdd}
              >
                {isOutOfStock
                  ? 'Out of stock'
                  : `${formatNaira(lineTotal)} · Add to cart`}
              </button>

              <a
                href={buildWhatsAppProductUrl(product.productName)}
                target="_blank"
                rel="noreferrer"
                className="qm-pill-btn qm-pill-btn-whatsapp qm-pdp-wa-btn"
                title="Ask a QuickMedics pharmacist on WhatsApp"
              >
                <i className="fa-brands fa-whatsapp fa-lg" />
                <span>Ask Pharmacist</span>
              </a>
            </div>

            {/* 4-Card Spec Grid (Exact Apex PDP Pattern) */}
            <div className="qm-spec-grid">
              <div className="qm-spec-card">
                <span className="qm-spec-label">Prescription</span>
                <strong>{product.isPrescriptionRequired ? 'Required (Rx)' : 'Not required'}</strong>
              </div>
              <div className="qm-spec-card">
                <span className="qm-spec-label">Earliest expiry</span>
                <strong>{formatExpiryMonthYear(product.expiry)}</strong>
              </div>
              <div className="qm-spec-card">
                <span className="qm-spec-label">Delivery</span>
                <strong>Same day before 4pm</strong>
              </div>
              <div className="qm-spec-card">
                <span className="qm-spec-label">{isBundleMode ? 'Includes' : 'Pack size'}</span>
                <strong>
                  {isBundleMode
                    ? `${bundleData?.items?.length || 0} medications`
                    : product.volume || 'Standard unit'}
                </strong>
              </div>
            </div>
          </div>
        </div>

        {/* 3-Tab Info Panel (Overview / Details or Components / Usage & warnings) */}
        <section className="qm-pdp-tabs-card">
          <div className="qm-pdp-tab-bar" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'overview'}
              className={activeTab === 'overview' ? 'active' : ''}
              onClick={() => setActiveTab('overview')}
            >
              Overview
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'details'}
              className={activeTab === 'details' ? 'active' : ''}
              onClick={() => setActiveTab('details')}
            >
              {isBundleMode ? 'Components' : 'Details'}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'usage'}
              className={activeTab === 'usage' ? 'active' : ''}
              onClick={() => setActiveTab('usage')}
            >
              Usage &amp; warnings
            </button>
          </div>

          <div className="qm-pdp-tab-body">
            {activeTab === 'overview' && (
              <div>
                <p>
                  {product.description ||
                    `${product.productName}${
                      product.activeIngredient ? ` (${product.activeIngredient})` : ''
                    } is dispensed directly from QuickMedics Pharmacy Ltd in Lagos. Every pack is sourced from licensed pharmaceutical distributors and verified for NAFDAC authenticity before dispatch.`}
                </p>
              </div>
            )}

            {activeTab === 'details' &&
              (isBundleMode && bundleData ? (
                <div className="qm-bundle-components">
                  {(bundleData.items || []).map((comp) => (
                    <Link
                      to={`/products/${comp.drugId}`}
                      key={comp.id || comp.drugId}
                      className="qm-bundle-comp-row"
                    >
                      <div>
                        <strong>
                          {comp.quantity}× {comp.drugName}
                        </strong>
                        <span>{comp.drugVolume || 'Unit'}</span>
                      </div>
                      <span
                        className={`qm-badge ${
                          Number(comp.drugStock) >= Number(comp.quantity)
                            ? 'qm-badge-in-stock'
                            : 'qm-badge-out-stock'
                        }`}
                      >
                        {Number(comp.drugStock) >= Number(comp.quantity) ? 'In stock' : 'Out of stock'}
                      </span>
                    </Link>
                  ))}
                </div>
              ) : (
                <dl className="qm-details-dl">
                  <div>
                    <dt>Product Name</dt>
                    <dd>{product.productName}</dd>
                  </div>
                  <div>
                    <dt>Active Ingredient</dt>
                    <dd>{product.activeIngredient || 'See pack insert'}</dd>
                  </div>
                  <div>
                    <dt>Category</dt>
                    <dd>{formatCategoryTitle(product.category)}</dd>
                  </div>
                  <div>
                    <dt>Unit / Pack Size</dt>
                    <dd>{product.volume || 'Standard unit'}</dd>
                  </div>
                  <div>
                    <dt>Prescription Status</dt>
                    <dd>{product.isPrescriptionRequired ? 'Prescription Required (Rx)' : 'Over-the-counter (OTC)'}</dd>
                  </div>
                  <div>
                    <dt>Dispensed By</dt>
                    <dd>QuickMedics Pharmacy Ltd, Megida-Ipaja, Lagos</dd>
                  </div>
                </dl>
              ))}

            {activeTab === 'usage' && (
              <div>
                {product.usageWarnings ? (
                  <p style={{ whiteSpace: 'pre-line' }}>{product.usageWarnings}</p>
                ) : (
                  <ul className="qm-usage-list">
                    <li>Use strictly as directed by your doctor, pharmacist, or the enclosed patient leaflet.</li>
                    <li>Store in a cool, dry place below 25°C, away from direct sunlight and moisture.</li>
                    <li>Keep all medicines out of the sight and reach of children.</li>
                    <li>
                      If you are pregnant, breastfeeding, taking other medications, or unsure of the
                      right dose, chat with a QuickMedics pharmacist on WhatsApp before use.
                    </li>
                  </ul>
                )}
              </div>
            )}
          </div>
        </section>

        {/* Related Medications */}
        {relatedProducts.length > 0 && (
          <section className="qm-section" style={{ paddingBottom: '20px' }}>
            <div className="qm-section-header">
              <div>
                <h2 className="qm-section-title">Related medications</h2>
                <p className="qm-section-subtitle">More in {formatCategoryTitle(product.category)}</p>
              </div>
              <Link
                to={`/categories/${slugifyCategory(product.category)}`}
                className="qm-view-all-link"
              >
                View category →
              </Link>
            </div>
            <div className="qm-product-grid">
              {relatedProducts.map((item) => (
                <ProductCard key={item.id} productItem={item} />
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Sticky Mobile Action Bar (Apex Style) */}
      <div className="qm-pdp-sticky-bar">
        <a
          href={buildWhatsAppProductUrl(product.productName)}
          target="_blank"
          rel="noreferrer"
          className="qm-pill-btn qm-pill-btn-whatsapp"
          aria-label="WhatsApp Pharmacist"
          style={{ padding: '10px 14px' }}
        >
          <i className="fa-brands fa-whatsapp fa-lg" />
        </a>
        <button
          type="button"
          className="qm-pill-btn qm-pill-btn-primary"
          style={{ flex: 1 }}
          disabled={isOutOfStock}
          onClick={handleAdd}
        >
          {isOutOfStock ? 'Out of stock' : `${formatNaira(lineTotal)} · Add to cart`}
        </button>
      </div>

      <EasyReorderBand />
    </div>
  );
};

export default Product;
