import React from 'react';
import { Link } from 'react-router-dom';

export default function EasyReorderBand() {
  return (
    <section className="qm-reorder-band" aria-label="Easy reorder">
      <div className="qm-container">
        <div className="qm-reorder-inner">
          <div className="qm-reorder-left">
            <div className="qm-reorder-icon" aria-hidden="true">
              <i className="fa-solid fa-rotate-right fa-lg" />
            </div>
            <div>
              <h3>Easy reorder</h3>
              <p>
                Reorder your previous medications in one tap. We’ll automatically check live stock and
                apply any current promotions.
              </p>
            </div>
          </div>

          <Link to="/refills" className="qm-pill-btn qm-pill-btn-outline">
            Find my refills <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
