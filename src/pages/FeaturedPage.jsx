import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import ProductCard from '../components/ProductCard/ProductCard';
import CatalogPagination from '../components/CatalogPagination';
import EasyReorderBand from '../components/EasyReorderBand';
import useWindowScrollToTop from '../hooks/useWindowScrollToTop';
import { fetchDrugsCatalog } from '../api';
import { mapApiDrugToProduct } from '../utils/catalogHelpers';

export default function FeaturedPage() {
  useWindowScrollToTop();
  const [products, setProducts] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      try {
        let res = await fetchDrugsCatalog({
          page,
          limit: 20,
          featured: 'true',
          sortBy: 'created_at',
          sortOrder: 'desc',
        });

        // Graceful fallback if none flagged isFeatured yet
        if (active && (!res.items || res.items.length === 0) && page === 1) {
          res = await fetchDrugsCatalog({
            page: 1,
            limit: 20,
            sortBy: 'created_at',
            sortOrder: 'desc',
          });
        }

        if (!active) return;
        setProducts((res.items || []).map(mapApiDrugToProduct));
        setTotalItems(Number(res.totalItems || 0));
        setTotalPages(Number(res.totalPages || 1));
      } catch (err) {
        console.error(err);
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [page]);

  return (
    <div>
      <section className="qm-section">
        <div className="qm-container">
          <div className="qm-breadcrumb">
            <Link to="/">Catalog</Link>
            <span>›</span>
            <span className="current">Featured this week</span>
          </div>

          <div className="qm-section-header">
            <div>
              <h1 className="qm-section-title">Featured this week</h1>
              <p className="qm-section-subtitle">
                Hand-picked by our pharmacists · {totalItems.toLocaleString()} medications
              </p>
            </div>
            <Link to="/" className="qm-pill-btn qm-pill-btn-outline">
              ← Browse all medications
            </Link>
          </div>

          {loading ? (
            <div className="qm-product-grid">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="qm-skeleton-card">
                  <div className="qm-skeleton-box" style={{ height: '150px', marginBottom: '12px' }} />
                  <div className="qm-skeleton-box" style={{ height: '16px', width: '75%', marginBottom: '8px' }} />
                  <div className="qm-skeleton-box" style={{ height: '36px', borderRadius: '9999px' }} />
                </div>
              ))}
            </div>
          ) : (
            <>
              <div className="qm-product-grid">
                {products.map((item) => (
                  <ProductCard key={item.id} productItem={item} />
                ))}
              </div>
              <CatalogPagination
                currentPage={page}
                totalPages={totalPages}
                onPageChange={(p) => {
                  setPage(p);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            </>
          )}
        </div>
      </section>

      <EasyReorderBand />
    </div>
  );
}
