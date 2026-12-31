import React, { useEffect, useState } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import HeroCarousel from '../components/HeroCarousel';
import CategoryPills from '../components/CategoryPills';
import ProductCard from '../components/ProductCard/ProductCard';
import BundleCard from '../components/BundleCard';
import EasyReorderBand from '../components/EasyReorderBand';
import CatalogPagination from '../components/CatalogPagination';
import useWindowScrollToTop from '../hooks/useWindowScrollToTop';
import {
  fetchHomeConfig,
  fetchCategories,
  fetchDrugsCatalog,
} from '../api';
import { mapApiDrugToProduct } from '../utils/catalogHelpers';

const PAGE_LIMIT = 20;

const ProductSkeletonGrid = ({ count = 8 }) => (
  <div className="qm-product-grid">
    {Array.from({ length: count }).map((_, i) => (
      <div key={i} className="qm-skeleton-card">
        <div className="qm-skeleton-box" style={{ height: '150px', marginBottom: '12px' }} />
        <div className="qm-skeleton-box" style={{ height: '16px', width: '80%', marginBottom: '8px' }} />
        <div className="qm-skeleton-box" style={{ height: '12px', width: '55%', marginBottom: '14px' }} />
        <div className="qm-skeleton-box" style={{ height: '36px', borderRadius: '9999px' }} />
      </div>
    ))}
  </div>
);

const Home = () => {
  useWindowScrollToTop();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const searchQuery = (searchParams.get('q') || searchParams.get('search') || '').trim();

  // Shared categories & homepage highlights
  const [categories, setCategories] = useState([]);
  const [featuredDrugs, setFeaturedDrugs] = useState([]);
  const [totalFeaturedCount, setTotalFeaturedCount] = useState(0);
  const [bundles, setBundles] = useState([]);
  const [homeLoading, setHomeLoading] = useState(true);

  // Full catalog / search pagination
  const [catalogItems, setCatalogItems] = useState([]);
  const [catalogPage, setCatalogPage] = useState(1);
  const [catalogTotalPages, setCatalogTotalPages] = useState(1);
  const [catalogTotalItems, setCatalogTotalItems] = useState(0);
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [catalogError, setCatalogError] = useState(false);
  const [retryTick, setRetryTick] = useState(0);

  // Reset page when search query changes
  useEffect(() => {
    setCatalogPage(1);
  }, [searchQuery]);

  // Load categories, featured drugs, and bundles
  useEffect(() => {
    let active = true;
    const loadHomeMeta = async () => {
      setHomeLoading(true);
      try {
        const [cats, homeConfig] = await Promise.all([
          fetchCategories(),
          fetchHomeConfig(),
        ]);

        if (!active) return;
        setCategories(cats || homeConfig?.allCategories || []);
        setBundles(homeConfig?.bundles || []);

        // Build Featured this week: prefer explicit featuredDrugs, fallback to first homepage section or top items
        let featured = (homeConfig?.featuredDrugs || []).map(mapApiDrugToProduct);
        let featuredTotal = Number(homeConfig?.totalFeaturedCount || featured.length);

        if (featured.length === 0 && homeConfig?.sections?.length > 0) {
          const sectionItems = homeConfig.sections.flatMap((s) => s.items || []);
          featured = sectionItems.slice(0, 8).map(mapApiDrugToProduct);
          featuredTotal = featured.length;
        }

        if (featured.length === 0) {
          const topRes = await fetchDrugsCatalog({ page: 1, limit: 8, sortBy: 'created_at', sortOrder: 'desc' });
          if (active && topRes?.items) {
            featured = topRes.items.map(mapApiDrugToProduct);
            featuredTotal = featured.length;
          }
        }

        if (active) {
          setFeaturedDrugs(featured.slice(0, 8));
          setTotalFeaturedCount(featuredTotal);
        }
      } catch (err) {
        console.error('Home meta load error:', err);
      } finally {
        if (active) setHomeLoading(false);
      }
    };

    loadHomeMeta();
    return () => {
      active = false;
    };
  }, [retryTick]);

  // Load All Medications or Search Results (20/page)
  useEffect(() => {
    let active = true;
    const loadCatalog = async () => {
      setCatalogLoading(true);
      setCatalogError(false);
      try {
        const res = await fetchDrugsCatalog({
          page: catalogPage,
          limit: PAGE_LIMIT,
          search: searchQuery,
          sortBy: searchQuery ? 'name' : 'name',
          sortOrder: 'asc',
        });
        if (!active) return;
        setCatalogItems((res.items || []).map(mapApiDrugToProduct));
        setCatalogTotalItems(Number(res.totalItems || 0));
        setCatalogTotalPages(Number(res.totalPages || 1));
      } catch (err) {
        console.error('Catalog load error:', err);
        if (active) setCatalogError(true);
      } finally {
        if (active) setCatalogLoading(false);
      }
    };

    loadCatalog();
    return () => {
      active = false;
    };
  }, [catalogPage, searchQuery, retryTick]);

  const handlePageChange = (page) => {
    setCatalogPage(page);
    const anchor = document.getElementById('all-medications');
    if (anchor) {
      anchor.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // --- SEARCH RESULTS VIEW (EXACT APEX BEHAVIOR: /?q=term) ---
  if (searchQuery) {
    return (
      <div>
        <CategoryPills categories={categories} />

        <section className="qm-section" id="all-medications">
          <div className="qm-container">
            <div className="qm-section-header">
              <div>
                <h1 className="qm-section-title">Results for “{searchQuery}”</h1>
                <p className="qm-section-subtitle">
                  {catalogLoading
                    ? 'Searching pharmacy catalog...'
                    : `${catalogTotalItems.toLocaleString()} matching medication${catalogTotalItems === 1 ? '' : 's'}`}
                </p>
              </div>
              <button
                type="button"
                className="qm-pill-btn qm-pill-btn-outline"
                onClick={() => navigate('/')}
              >
                ← Clear search
              </button>
            </div>

            {catalogLoading ? (
              <ProductSkeletonGrid count={8} />
            ) : catalogItems.length === 0 ? (
              <div
                style={{
                  textAlign: 'center',
                  padding: '56px 20px',
                  border: '1px solid var(--qm-border)',
                  borderRadius: '18px',
                  background: '#fafcfb',
                }}
              >
                <h3 style={{ fontWeight: 800, marginBottom: '8px' }}>
                  No medications found for “{searchQuery}”
                </h3>
                <p style={{ color: 'var(--qm-muted)', maxWidth: '460px', margin: '0 auto 20px' }}>
                  Try a broader term like “Paracetamol”, “Amoxicillin”, or “Vitamin”, or message our
                  pharmacist on WhatsApp to source it for you.
                </p>
                <button
                  type="button"
                  className="qm-pill-btn qm-pill-btn-primary"
                  onClick={() => navigate('/')}
                >
                  Browse all medications
                </button>
              </div>
            ) : (
              <>
                <div className="qm-product-grid">
                  {catalogItems.map((item) => (
                    <ProductCard key={item.id} productItem={item} />
                  ))}
                </div>
                <CatalogPagination
                  currentPage={catalogPage}
                  totalPages={catalogTotalPages}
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

  // --- DEFAULT APEX-STYLE HOMEPAGE ---
  return (
    <div>
      <HeroCarousel />

      <CategoryPills categories={categories} />

      {/* Featured This Week */}
      <section className="qm-section">
        <div className="qm-container">
          <div className="qm-section-header">
            <div>
              <h2 className="qm-section-title">Featured this week</h2>
              <p className="qm-section-subtitle">Hand-picked by our pharmacists.</p>
            </div>
            <Link to="/featured" className="qm-view-all-link">
              View all{totalFeaturedCount > 8 ? ` ${totalFeaturedCount}` : ''} featured products →
            </Link>
          </div>

          {homeLoading ? (
            <ProductSkeletonGrid count={4} />
          ) : (
            <div className="qm-product-grid">
              {featuredDrugs.map((item) => (
                <ProductCard key={item.id} productItem={item} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Bundles (Combo Packs) — rendered when active bundles exist */}
      {bundles.length > 0 && (
        <section className="qm-section" style={{ paddingTop: '8px' }}>
          <div className="qm-container">
            <div className="qm-section-header">
              <div>
                <h2 className="qm-section-title">Bundles</h2>
                <p className="qm-section-subtitle">Combo packs — multiple products, one price.</p>
              </div>
            </div>

            <div className="qm-product-grid">
              {bundles.map((bundle) => (
                <BundleCard key={bundle.id} bundle={bundle} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Full Paginated Catalog ("All medications") */}
      <section className="qm-section" id="all-medications" style={{ paddingTop: '12px' }}>
        <div className="qm-container">
          <div className="qm-section-header">
            <div>
              <h2 className="qm-section-title">All medications</h2>
              <p className="qm-section-subtitle">
                {catalogTotalItems > 0
                  ? `${catalogTotalItems.toLocaleString()} authentic pharmacy products`
                  : 'Browse our complete verified inventory'}
              </p>
            </div>
          </div>

          {catalogLoading ? (
            <ProductSkeletonGrid count={8} />
          ) : catalogError ? (
            <div
              style={{
                textAlign: 'center',
                padding: '44px 20px',
                border: '1px solid var(--qm-border)',
                borderRadius: '18px',
                background: '#fafcfb',
              }}
            >
              <h3 style={{ fontWeight: 800, marginBottom: '8px' }}>
                Could not load medications right now
              </h3>
              <p style={{ color: 'var(--qm-muted)', marginBottom: '18px' }}>
                Please check your connection and try again.
              </p>
              <button
                type="button"
                className="qm-pill-btn qm-pill-btn-primary"
                onClick={() => setRetryTick((t) => t + 1)}
              >
                Retry loading catalog
              </button>
            </div>
          ) : (
            <>
              <div className="qm-product-grid">
                {catalogItems.map((item) => (
                  <ProductCard key={item.id} productItem={item} />
                ))}
              </div>

              <CatalogPagination
                currentPage={catalogPage}
                totalPages={catalogTotalPages}
                onPageChange={handlePageChange}
              />
            </>
          )}
        </div>
      </section>

      <EasyReorderBand />
    </div>
  );
};

export default Home;
