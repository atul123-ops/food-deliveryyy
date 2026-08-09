/**
 * MenuCard.jsx — Visual card for a single menu item inside the chatbot.
 *
 * Future-ready slots (props accepted but not yet wired to actions):
 *   onAddToCart  — Add to Cart button
 *   onOrderNow   — Order Now button
 *
 * Accessibility: image has descriptive alt text, card is keyboard-reachable.
 * Performance: image uses loading="lazy" and decoding="async".
 * Fallback: broken images fall back to a branded placeholder.
 */

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

// Placeholder shown when the item image fails to load
const FALLBACK_IMAGE = '/logo.png';

// Category display config — mirrors chatbotEngine.js
const CATEGORY_META = {
  soups:     { icon: '🍲', label: 'Soups' },
  starters:  { icon: '🥟', label: 'Starters' },
  mains:     { icon: '🍛', label: 'Main Course' },
  noodles:   { icon: '🍜', label: 'Noodles & Rice' },
  desserts:  { icon: '🍮', label: 'Desserts' },
  beverages: { icon: '🥤', label: 'Beverages' },
};

const spiceLabel = (level) => {
  if (!level) return null;
  return '🌶'.repeat(level);
};

/**
 * @param {object}   item          — menu item from menu.json
 * @param {function} [onAddToCart] — future: called with item when "Add to Cart" clicked
 * @param {function} [onOrderNow]  — future: called with item when "Order Now" clicked
 */
export default function MenuCard({ item, onAddToCart, onOrderNow }) {
  const [imgError, setImgError] = useState(false);
  const navigate = useNavigate();

  const meta    = CATEGORY_META[item.category] || { icon: '🍽️', label: item.category };
  const spice   = spiceLabel(item.spiceLevel);
  const imgSrc  = imgError || !item.image ? FALLBACK_IMAGE : item.image;

  const handleOrderNow = () => {
    if (onOrderNow) {
      onOrderNow(item);
    } else {
      navigate('/menu');
    }
  };

  return (
    <div
      style={{
        background: 'var(--surface)',
        border: '1px solid var(--border)',
        borderRadius: 10,
        overflow: 'hidden',
        width: '100%',
        maxWidth: 220,
        flexShrink: 0,
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Image */}
      <div style={{ position: 'relative', width: '100%', aspectRatio: '4/3', overflow: 'hidden', background: 'var(--surface-2)' }}>
        <img
          src={imgSrc}
          alt={item.name}
          loading="lazy"
          decoding="async"
          onError={() => setImgError(true)}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            display: 'block',
          }}
        />

        {/* Popular badge */}
        {item.isPopular && (
          <span style={{
            position: 'absolute', top: 6, left: 6,
            background: 'var(--primary)',
            color: 'white',
            fontSize: 9,
            fontWeight: 700,
            padding: '2px 7px',
            borderRadius: 20,
            letterSpacing: 0.5,
            textTransform: 'uppercase',
          }}>
            ⭐ Popular
          </span>
        )}

        {/* Veg / Non-Veg badge */}
        <span style={{
          position: 'absolute', top: 6, right: 6,
          width: 16, height: 16,
          border: `2px solid ${item.isVeg ? '#22C55E' : '#EF4444'}`,
          borderRadius: 2,
          background: 'white',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <span style={{
            width: 8, height: 8,
            borderRadius: '50%',
            background: item.isVeg ? '#22C55E' : '#EF4444',
            display: 'block',
          }} />
        </span>
      </div>

      {/* Body */}
      <div style={{ padding: '8px 10px', flex: 1, display: 'flex', flexDirection: 'column', gap: 3 }}>
        {/* Category chip */}
        <span style={{
          fontSize: 10,
          color: 'var(--text-muted)',
          background: 'var(--surface-2)',
          border: '1px solid var(--border)',
          borderRadius: 20,
          padding: '1px 7px',
          alignSelf: 'flex-start',
          whiteSpace: 'nowrap',
        }}>
          {meta.icon} {meta.label}
        </span>

        {/* Name */}
        <p style={{
          fontSize: 13,
          fontWeight: 700,
          color: 'var(--text)',
          lineHeight: 1.3,
          margin: 0,
        }}>
          {item.name}
        </p>

        {/* Description — clamped to 2 lines */}
        <p style={{
          fontSize: 11,
          color: 'var(--text-muted)',
          lineHeight: 1.4,
          margin: 0,
          display: '-webkit-box',
          WebkitLineClamp: 2,
          WebkitBoxOrient: 'vertical',
          overflow: 'hidden',
        }}>
          {item.description}
        </p>

        {/* Price + spice row */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 4 }}>
          <span style={{
            fontSize: 14,
            fontWeight: 800,
            color: 'var(--accent)',
            fontFamily: "'Cinzel', serif",
          }}>
            ₹{item.price}
          </span>
          {spice && (
            <span style={{ fontSize: 10, letterSpacing: -1 }} title={`Spice level ${item.spiceLevel}/3`}>
              {spice}
            </span>
          )}
        </div>

        {/* Order Now button — always visible, future onAddToCart slot ready */}
        <button
          type="button"
          onClick={handleOrderNow}
          style={{
            marginTop: 6,
            width: '100%',
            padding: '5px 0',
            background: 'rgba(192,57,43,0.1)',
            border: '1px solid var(--primary)',
            borderRadius: 6,
            color: 'var(--primary-light, #e05a4a)',
            fontSize: 11,
            fontWeight: 700,
            cursor: 'pointer',
            transition: 'background 0.15s',
            position: 'relative',
            zIndex: 1,
            pointerEvents: 'auto',
          }}
          onMouseEnter={e => { e.currentTarget.style.background = 'rgba(192,57,43,0.2)'; }}
          onMouseLeave={e => { e.currentTarget.style.background = 'rgba(192,57,43,0.1)'; }}
          aria-label={`Order ${item.name}`}
        >
          🛒 Order Now
        </button>
      </div>
    </div>
  );
}
