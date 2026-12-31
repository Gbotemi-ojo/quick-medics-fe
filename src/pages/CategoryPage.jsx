import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import HeroCarousel from '../components/HeroCarousel';
import CategoryPills from '../components/CategoryPills';
import ProductCard from '../components/ProductCard/ProductCard';
import CatalogPagination from '../components/CatalogPagination';
import EasyReorderBand from '../components/EasyReorderBand';
import useWindowScrollToTop from '../hooks/useWindowScrollToTop';
import { fetchCategories, fetchDrugsCatalog } from '../api';
import { formatCategoryTitle, mapApiDrugToProduct, slugifyCategory } from '../utils/catalogHelpers';

const PAGE_LIMIT = 20;

export default function CategoryPage() {
  useWindowScrollToTop();
  const { slug } = useParams();

  const [categories, setCategories] = useState([]);
  const [resolvedCategoryName, setResolvedCategoryName] = useState('');
  const [products, setProducts] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setPage(1);
  }, [slug]);

  useEffect(() => {
    let active = true;
    const loadCats = async () => {
      const cats = await fetchCategories();
      if (!active) return;
      setCategories(cats || []);
      const decoded = decodeURIComponent(slug || '');
      const match = (cats || []).find(
        (c) =>
          slugifyCategory(c.name).toLowerCase() === encodeURIComponent(decoded).toLowerCase() ||
          c.name.toLowerCase() === decoded.toLowerCase() ||
          c.name.toLowerCase().replace(/\s+/g, '-') === decoded.toLowerCase()
      );
      setResolvedCategoryName(match ? match.name : decoded.replace(/-/g, ' '));
    };
    loadCats();
    return () => {
      active = false;
    };
  }, [slug]);

  useEffect(() => {
    if (!resolvedCategoryName) return;
    let active = true;
    const loadProducts = async () => {
      setLoading(true);
      try {
        const res = await fetchDrugsCatalog({
          page,
          limit: PAGE_LIMIT,
          category: resolvedCategoryName,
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
    loadProducts();
    return () => {
      active = false;
    };
  }, [resolvedCategoryName, page]);

  const handlePageChange = (nextPage) => {
    setPage(nextPage);
    const el = document.getElementById('category-catalog');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div>
      <HeroCarousel
        onBrowseClick={() => {
          const el = document.getElementById('category-catalog');
          if (el) el.scrollIntoView({ behavior: 'smooth' });
        }}
      />

      <CategoryPills categories={categories} activeCategory={resolvedCategoryName || slug || ''} />

      <section className="qm-section" id="category-catalog">
        <div className="qm-container">
          <div className="qm-section-header">
            <div>
              <h1 className="qm-section-title">
                {formatCategoryTitle(resolvedCategoryName || slug || 'Category')}
              </h1>
              <p className="qm-section-subtitle">
                {loading
                  ? 'Loading medications...'
                  : `${totalItems.toLocaleString()} product${totalItems === 1 ? '' : 's'}`}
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
              <h3 style={{ fontWeight: 800 }}>No products found in this category yet</h3>
              <p style={{ color: 'var(--qm-muted)', marginBottom: '18px' }}>
                Explore our full pharmacy catalog or chat with a pharmacist on WhatsApp.
              </p>
              <Link to="/" className="qm-pill-btn qm-pill-btn-primary">
                View all medications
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
                currentPage={page}
                totalPages={totalPages}
                onPageChange={handlePageChange}
              />
            </>
          )}
        </div>
      </section>

      <EasyReorderBand />
    </div>
  );
}
