import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useDispatch } from 'react-redux';
import { addToCart } from '../../app/features/cart/cartSlice';
import { buildWhatsAppProductUrl, formatNaira } from '../../utils/catalogHelpers';
import './product-card.css';

const ProductCard = ({ productItem }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [imgError, setImgError] = useState(false);

  if (!productItem) return null;

  const stock = Number(productItem.stock ?? 10);
  const isOutOfStock = stock <= 0;
  const isLowStock = stock > 0 && stock <= 5;
  const hasDiscount = Number(productItem.discount || 0) > 0;
  const originalPrice = hasDiscount
    ? Math.round(productItem.price / (1 - productItem.discount / 100))
    : 0;

  const handleOpenDetail = () => {
    navigate(`/products/${productItem.id}`);
  };

  const handleAdd = (e) => {
    e.stopPropagation();
    if (isOutOfStock) return;
    dispatch(addToCart({ product: productItem, num: 1 }));
    toast.success(`Added ${productItem.productName} to cart`);
  };

  return (
    <article className="qm-drug-card" onClick={handleOpenDetail}>
      {/* Top Badge Row */}
      <div className="qm-drug-card-badges">
        <div className="qm-drug-badges-left">
          {productItem.isFeatured && <span className="qm-badge qm-badge-featured">Featured</span>}
          {productItem.isPrescriptionRequired && <span className="qm-badge qm-badge-rx">Rx</span>}
          {hasDiscount && (
            <span className="qm-badge" style={{ background: '#14532d', color: '#fff' }}>
              -{productItem.discount}%
            </span>
          )}
        </div>
        <span className="qm-badge qm-badge-unit">{productItem.volume || 'UNIT'}</span>
      </div>

      {/* Product Image */}
      <div className="qm-drug-img-box">
        {productItem.imgUrl && !imgError ? (
          <img
            loading="lazy"
            src={productItem.imgUrl}
            alt={productItem.productName}
            onError={() => setImgError(true)}
          />
        ) : (
          <div className="qm-drug-img-fallback" aria-hidden="true">
            <i className="fa-solid fa-capsules" />
          </div>
        )}
      </div>

      {/* Stock Pill */}
      <div className="qm-drug-stock-row">
        {isOutOfStock ? (
          <span className="qm-badge qm-badge-out-stock">Out of stock</span>
        ) : isLowStock ? (
          <span className="qm-badge qm-badge-low-stock">Low stock · {stock} left</span>
        ) : (
          <span className="qm-badge qm-badge-in-stock">In stock</span>
        )}
      </div>

      {/* Title & Active Ingredient */}
      <div className="qm-drug-body">
        <h3 className="qm-drug-title" title={productItem.productName}>
          {productItem.productName}
        </h3>
        {productItem.activeIngredient ? (
          <p className="qm-drug-api" title={productItem.activeIngredient}>
            {productItem.activeIngredient}
          </p>
        ) : (
          <p className="qm-drug-api">{productItem.category || 'Pharmacy essential'}</p>
        )}

        {/* Price Row */}
        <div className="qm-drug-price-row">
          <span className="qm-drug-price">{formatNaira(productItem.price)}</span>
          {hasDiscount && (
            <span className="qm-drug-old-price">{formatNaira(originalPrice)}</span>
          )}
          {!isOutOfStock && (
            <span className="qm-drug-qty-meta">{stock} avail.</span>
          )}
        </div>
      </div>

      {/* Action Buttons (Apex Style: Primary Add + WhatsApp Pharmacist) */}
      <div className="qm-drug-actions" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="qm-pill-btn qm-pill-btn-primary qm-drug-add-btn"
          disabled={isOutOfStock}
          onClick={handleAdd}
        >
          {isOutOfStock ? 'Out of stock' : '+ Add to cart'}
        </button>

        <a
          href={buildWhatsAppProductUrl(productItem.productName)}
          target="_blank"
          rel="noreferrer"
          className="qm-pill-btn qm-pill-btn-whatsapp qm-drug-wa-btn"
          title={`Chat with a pharmacist about ${productItem.productName} on WhatsApp`}
          aria-label={`Chat with a pharmacist about ${productItem.productName} on WhatsApp`}
        >
          <i className="fa-brands fa-whatsapp" />
          <span className="qm-wa-btn-label">WhatsApp</span>
        </a>
      </div>
    </article>
  );
};

export default ProductCard;
