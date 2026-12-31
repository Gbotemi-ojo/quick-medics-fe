import React, { useEffect, useState } from 'react';
import { fetchBanners } from '../api';
import qmImg2 from '../Images/qm-2.jpg';
import qmImg3 from '../Images/qm-3.jpg';
import qmImg4 from '../Images/qm-4.jpg';
import qmImg6 from '../Images/qm-6.jpg';
import './HeroCarousel.css';

const DEFAULT_SLIDES = [
  {
    id: 'default-1',
    badge: 'FREE Health checks at QuickMedics Ipaja',
    title: 'Your neighbourhood pharmacy, now online',
    description: 'Order NAFDAC-verified medications with same-day delivery across Lagos or quick in-store pickup.',
    imageUrl: qmImg2,
  },
  {
    id: 'default-2',
    badge: 'Trusted Family Wellness',
    title: 'Vitamins, Immunity & Daily Essentials',
    description: 'Hand-picked multivitamins, supplements, and everyday wellness packs curated by our pharmacists.',
    imageUrl: qmImg3,
  },
  {
    id: 'default-3',
    badge: 'Chronic Care & Prescription Support',
    title: 'Never miss a refill again',
    description: 'Manage ongoing prescriptions seamlessly with quick one-tap refills and WhatsApp pharmacist guidance.',
    imageUrl: qmImg4,
  },
  {
    id: 'default-4',
    badge: 'Licensed Pharmacists Available',
    title: 'Genuine Medicines, Delivered Fast',
    description: 'Speak directly with a QuickMedics pharmacist before you order for confident, safe healthcare.',
    imageUrl: qmImg6,
  },
];

export default function HeroCarousel({ onBrowseClick }) {
  const [slides, setSlides] = useState(DEFAULT_SLIDES);
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    let active = true;
    const load = async () => {
      const apiBanners = await fetchBanners();
      if (!active) return;
      if (apiBanners && apiBanners.length > 0) {
        const mapped = apiBanners.map((b, idx) => ({
          id: `banner-${b.id}`,
          badge: idx === 0 ? 'FREE Health checks at QuickMedics Ipaja' : 'QuickMedics Pharmacy',
          title: b.title || 'Your Everyday Health Marketplace',
          description: b.description || 'Authentic medications delivered same day across Lagos.',
          imageUrl: b.imageUrl,
        }));
        setSlides(mapped);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (paused || slides.length <= 1) return undefined;
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % slides.length);
    }, 5500);
    return () => clearInterval(timer);
  }, [paused, slides.length]);

  const activeSlide = slides[current] || slides[0];

  const handleBrowse = () => {
    if (onBrowseClick) {
      onBrowseClick();
    } else {
      const el = document.getElementById('all-medications');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="qm-hero-wrapper">
      <div className="qm-container">
        <section className="qm-hero-card" aria-label="Your Everyday Health Marketplace">
          <img
            src={activeSlide.imageUrl}
            alt={activeSlide.title}
            className="qm-hero-bg"
          />
          <div className="qm-hero-scrim" />

          <div className="qm-hero-content">
            <span className="qm-hero-badge">
              <i className="fa-solid fa-heart-pulse" /> {activeSlide.badge}
            </span>
            <h1 className="qm-hero-title">{activeSlide.title}</h1>
            {activeSlide.description && (
              <p className="qm-hero-desc">{activeSlide.description}</p>
            )}
            <div className="qm-hero-cta-row">
              <button type="button" className="qm-hero-cta" onClick={handleBrowse}>
                Browse all medications <span aria-hidden="true">→</span>
              </button>
            </div>
          </div>

          {slides.length > 1 && (
            <div className="qm-hero-controls">
              <div className="qm-hero-dots" role="tablist" aria-label="Hero banners">
                {slides.map((s, idx) => (
                  <button
                    key={s.id}
                    type="button"
                    className={`qm-hero-dot ${idx === current ? 'active' : ''}`}
                    onClick={() => setCurrent(idx)}
                    aria-label={`Go to banner ${idx + 1}`}
                  />
                ))}
              </div>
              <button
                type="button"
                className="qm-hero-pause"
                onClick={() => setPaused((p) => !p)}
                aria-label={paused ? 'Start automatic banner rotation' : 'Stop automatic banner rotation'}
                title={paused ? 'Resume slides' : 'Pause slides'}
              >
                {paused ? '▶' : '❚❚'}
              </button>
            </div>
          )}
        </section>
      </div>

      {/* Apex-style Value-Prop Strip */}
      <div className="qm-value-strip">
        <div className="qm-container qm-value-strip-inner">
          <span>
            <i className="fa-regular fa-calendar-check" /> Same-day delivery available
          </span>
          <span>
            <i className="fa-solid fa-shield-halved" /> 100% NAFDAC-verified medications
          </span>
          <span>
            <i className="fa-solid fa-user-doctor" /> Free pharmacist guidance on WhatsApp
          </span>
        </div>
      </div>
    </div>
  );
}
