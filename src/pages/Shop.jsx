import React, { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import CategoryPills from '../components/CategoryPills';
import ProductCard from '../components/ProductCard/ProductCard';
import CatalogPagination from '../components/CatalogPagination';
import EasyReorderBand from '../components/EasyReorderBand';
import useWindowScrollToTop from '../hooks/useWindowScrollToTop';
import { fetchCategories, fetchDrugsCatalog } from '../api';
import { formatCategoryTitle, mapApiDrugToProduct } from '../utils/catalogHelpers';

const PAGE_LIMIT = 20;

const Shop = () => {
  useWindowScrollToTop();
  const [searchParams] = useSearchParams();
  const searchTerm = searchParams.get('search') || searchParams.get('q') || '';
  const categoryParam = searchParams.get('category') || '';

  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, categoryParam]);

  useEffect(() => {
    fetchCategories().then((cats) => setCategories(cats || []));
  }, []);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      try {
        const res = await fetchDrugsCatalog({
          page: currentPage,
          limit: PAGE_LIMIT,
          search: searchTerm,
          category: categoryParam,
          sortBy: 'name',
          sortOrder: 'asc',
        });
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
  }, [searchTerm, categoryParam, currentPage]);

  const title = searchTerm
    ? `Results for “${searchTerm}”`
    : categoryParam
    ? formatCategoryTitle(categoryParam)
    : 'All medications';

  return (
    <div>
      <CategoryPills categories={categories} activeCategory={categoryParam} />

      <section className="qm-section">
        <div className="qm-container">
          <div className="qm-section-header">
            <div>
              <h1 className="qm-section-title">{title}</h1>
              <p className="qm-section-subtitle">
                {loading
                  ? 'Loading catalog...'
                  : `${totalItems.toLocaleString()} product${totalItems === 1 ? '' : 's'}`}
              </p>
            </div>
            {(searchTerm || categoryParam) && (
              <Link to="/" className="qm-pill-btn qm-pill-btn-outline">
                ← All medications
              </Link>
            )}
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
          ) : products.length === 0 ? (
            <div
              style={{
                textAlign: 'center',
                padding: '50px 20px',
                border: '1px solid var(--qm-border)',
                borderRadius: '18px',
                background: '#fafcfb',
              }}
            >
              <h3 style={{ fontWeight: 800 }}>No medications found</h3>
              <p style={{ color: 'var(--qm-muted)', marginBottom: '18px' }}>
                Try another search term or browse all medications.
              </p>
              <Link to="/" className="qm-pill-btn qm-pill-btn-primary">
                Browse all medications
              </Link>
            </div>
          ) : (
            <>
              <div className="qm-product-grid">
                {products.map((item) => (
                  <ProductCard key={item.id} productItem={item} />
                ))}
              </div>
              <CatalogPagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={(p) => {
                  setCurrentPage(p);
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
};

export default Shop;
