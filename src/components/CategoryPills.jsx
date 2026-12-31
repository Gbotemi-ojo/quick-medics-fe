import React, { useRef } from 'react';
import { Link } from 'react-router-dom';
import { formatCategoryTitle, slugifyCategory } from '../utils/catalogHelpers';

export default function CategoryPills({ categories = [], activeCategory = '' }) {
  const scrollRef = useRef(null);

  const scrollBy = (offset) => {
    if (scrollRef.current) {
      scrollRef.current.scrollBy({ left: offset, behavior: 'smooth' });
    }
  };

  const normalizedActive = activeCategory.trim().toLowerCase();

  return (
    <div
      style={{
        borderBottom: '1px solid var(--qm-border)',
        background: '#ffffff',
        padding: '14px 0',
      }}
      aria-label="Product categories"
    >
      <div className="qm-container" style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: '8px' }}>
        <button
          type="button"
          onClick={() => scrollBy(-280)}
          aria-label="Scroll categories left"
          className="qm-cat-arrow"
        >
          ‹
        </button>

        <div ref={scrollRef} className="qm-cat-pills-track">
          <Link
            to="/"
            className={`qm-cat-pill ${!normalizedActive ? 'active' : ''}`}
          >
            All medications
          </Link>

          {categories.map((cat) => {
            const catName = typeof cat === 'string' ? cat : cat.name;
            if (!catName) return null;
            const slug = slugifyCategory(catName);
            const isActive =
              normalizedActive === catName.toLowerCase() ||
              normalizedActive === slug.toLowerCase();

            return (
              <Link
                key={cat.id || catName}
                to={`/categories/${slug}`}
                className={`qm-cat-pill ${isActive ? 'active' : ''}`}
              >
                {formatCategoryTitle(catName)}
              </Link>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => scrollBy(280)}
          aria-label="Scroll categories right"
          className="qm-cat-arrow"
        >
          ›
        </button>
      </div>

      <style>{`
        .qm-cat-pills-track {
          display: flex;
          align-items: center;
          gap: 8px;
          overflow-x: auto;
          scrollbar-width: none;
          -ms-overflow-style: none;
          flex: 1;
          padding: 2px 0;
        }
        .qm-cat-pills-track::-webkit-scrollbar {
          display: none;
        }
        .qm-cat-pill {
          flex-shrink: 0;
          padding: 8px 16px;
          border-radius: 9999px;
          border: 1px solid var(--qm-border);
          background: #ffffff;
          color: var(--qm-ink-soft);
          font-size: 0.84rem;
          font-weight: 700;
          white-space: nowrap;
          transition: all 0.15s ease;
        }
        .qm-cat-pill:hover {
          border-color: var(--qm-primary);
          color: var(--qm-primary);
          background: var(--qm-brand-tint);
        }
        .qm-cat-pill.active {
          background: var(--qm-primary);
          border-color: var(--qm-primary);
          color: #ffffff;
        }
        .qm-cat-arrow {
          width: 32px;
          height: 32px;
          border-radius: 50%;
          border: 1px solid var(--qm-border);
          background: #ffffff;
          color: var(--qm-ink);
          font-size: 1.15rem;
          cursor: pointer;
          flex-shrink: 0;
          display: inline-flex;
          align-items: center;
          justify-content: center;
        }
        .qm-cat-arrow:hover {
          border-color: var(--qm-primary);
          color: var(--qm-primary);
        }
        @media (max-width: 768px) {
          .qm-cat-arrow {
            display: none;
          }
        }
      `}</style>
    </div>
  );
}
