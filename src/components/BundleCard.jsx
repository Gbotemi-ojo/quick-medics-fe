import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { toast } from 'react-toastify';
import { addToCart } from '../app/features/cart/cartSlice';
import { buildWhatsAppProductUrl, formatNaira } from '../utils/catalogHelpers';

export default function BundleCard({ bundle }) {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  if (!bundle) return null;

  const isAvailable = Boolean(bundle.isAvailable);
  const savings =
    bundle.retailTotal && bundle.retailTotal > bundle.price
      ? Math.round(bundle.retailTotal - bundle.price)
      : 0;

  const handleOpen = () => {
    navigate(`/products/${bundle.id}?kind=bundle`);
  };

  const handleAdd = (e) => {
    e.stopPropagation();
    if (!isAvailable) return;
    dispatch(
      addToCart({
        product: {
          id: `bundle-${bundle.id}`,
          productName: bundle.name,
          price: Number(bundle.price),
          imgUrl: bundle.imageUrl || bundle.items?.[0]?.drugImage || '',
          category: 'Bundle',
          volume: `${bundle.items?.length || 1} items`,
          isBundle: true,
          isPrescriptionRequired: Boolean(bundle.isPrescriptionRequired),
        },
        num: 1,
      })
    );
    toast.success(`Added ${bundle.name} to cart`);
  };

  return (
    <article className="qm-drug-card" onClick={handleOpen}>
      <div className="qm-drug-card-badges">
        <div className="qm-drug-badges-left">
          <span className="qm-badge qm-badge-bundle">Bundle</span>
          {bundle.isPrescriptionRequired && <span className="qm-badge qm-badge-rx">Rx</span>}
          {savings > 0 && (
            <span className="qm-badge qm-badge-featured">Save {formatNaira(savings)}</span>
          )}
        </div>
        <span className="qm-badge qm-badge-unit">{bundle.items?.length || 0} ITEMS</span>
      </div>

      <div className="qm-drug-img-box">
        {bundle.imageUrl || bundle.items?.[0]?.drugImage ? (
          <img
            loading="lazy"
            src={bundle.imageUrl || bundle.items[0].drugImage}
            alt={bundle.name}
          />
        ) : (
          <div className="qm-drug-img-fallback">
            <i className="fa-solid fa-kit-medical" />
          </div>
        )}
      </div>

      <div className="qm-drug-stock-row">
        {isAvailable ? (
          <span className="qm-badge qm-badge-in-stock">All items in stock</span>
        ) : (
          <span className="qm-badge qm-badge-out-stock">
            Item out of stock{bundle.outOfStockItems?.length ? ` (${bundle.outOfStockItems[0]})` : ''}
          </span>
        )}
      </div>

      <div className="qm-drug-body">
        <h3 className="qm-drug-title">{bundle.name}</h3>
        <p className="qm-drug-api" title={(bundle.items || []).map((i) => i.drugName).join(', ')}>
          Includes: {(bundle.items || []).map((i) => `${i.quantity}× ${i.drugName}`).join(', ')}
        </p>

        <div className="qm-drug-price-row">
          <span className="qm-drug-price">{formatNaira(bundle.price)}</span>
          {savings > 0 && (
            <span className="qm-drug-old-price">{formatNaira(bundle.retailTotal)}</span>
          )}
        </div>
      </div>

      <div className="qm-drug-actions" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="qm-pill-btn qm-pill-btn-primary qm-drug-add-btn"
          disabled={!isAvailable}
          onClick={handleAdd}
        >
          {isAvailable ? '+ Add bundle to cart' : 'Temporarily unavailable'}
        </button>

        <a
          href={buildWhatsAppProductUrl(`${bundle.name} (Bundle)`)}
          target="_blank"
          rel="noreferrer"
          className="qm-pill-btn qm-pill-btn-whatsapp qm-drug-wa-btn"
        >
          <i className="fa-brands fa-whatsapp" />
          <span>WhatsApp</span>
        </a>
      </div>
    </article>
  );
}
