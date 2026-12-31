import React from 'react';
import { getPaginationNumbers } from '../utils/catalogHelpers';

export default function CatalogPagination({ currentPage, totalPages, onPageChange }) {
  if (!totalPages || totalPages <= 1) return null;

  const pages = getPaginationNumbers(currentPage, totalPages);

  return (
    <nav className="qm-pagination" aria-label="Catalog pagination">
      <button
        type="button"
        className="qm-page-btn"
        disabled={currentPage <= 1}
        onClick={() => onPageChange(currentPage - 1)}
      >
        ← Prev
      </button>

      {pages.map((p, idx) =>
        p === '...' ? (
          <span key={`ellipsis-${idx}`} style={{ padding: '0 6px', color: 'var(--qm-muted)', fontWeight: 700 }}>
            …
          </span>
        ) : (
          <button
            key={p}
            type="button"
            className={`qm-page-btn ${p === currentPage ? 'active' : ''}`}
            onClick={() => onPageChange(p)}
          >
            {p}
          </button>
        )
      )}

      <button
        type="button"
        className="qm-page-btn"
        disabled={currentPage >= totalPages}
        onClick={() => onPageChange(currentPage + 1)}
      >
        Next →
      </button>
    </nav>
  );
}
