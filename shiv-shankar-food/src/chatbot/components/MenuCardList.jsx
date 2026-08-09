/**
 * MenuCardList.jsx — Horizontal scrollable strip of MenuCards.
 *
 * Rendered inside the chat message list when a bot response includes
 * a `cards` array. Keeps the chat scroll smooth by using a separate
 * overflow-x container that doesn't affect the vertical chat scroll.
 */

import MenuCard from './MenuCard';

/**
 * @param {object[]} cards  — array of menu item objects from menu.json
 */
export default function MenuCardList({ cards }) {
  if (!cards || cards.length === 0) return null;

  // Single card: render full-width, no scroll needed
  if (cards.length === 1) {
    return (
      <div style={{ marginTop: 8, maxWidth: 220 }}>
        <MenuCard item={cards[0]} />
      </div>
    );
  }

  return (
    <div
      style={{
        marginTop: 8,
        // Negative margin trick: let cards bleed to the edge of the bubble area
        marginLeft: -14,
        marginRight: -14,
        paddingLeft: 14,
        paddingRight: 14,
        overflowX: 'auto',
        overflowY: 'visible',
        // Hide scrollbar visually but keep it functional
        scrollbarWidth: 'none',       // Firefox
        msOverflowStyle: 'none',      // IE/Edge
        WebkitOverflowScrolling: 'touch',
      }}
      // Hide scrollbar in WebKit
      onMouseEnter={e => { e.currentTarget.style.scrollbarWidth = 'thin'; }}
      onMouseLeave={e => { e.currentTarget.style.scrollbarWidth = 'none'; }}
      aria-label="Menu items"
    >
      <div
        style={{
          display: 'flex',
          gap: 10,
          paddingBottom: 4,   // room for box-shadow
          width: 'max-content',
        }}
      >
        {cards.map(item => (
          <MenuCard key={item.id} item={item} />
        ))}
      </div>
    </div>
  );
}
