/**
 * chatbotEngine.js — Enhanced rule-based chatbot engine
 *
 * Features:
 *   1. Dynamic menu responses — reads menu.json as single source of truth
 *   2. Returns `cards` arrays for visual MenuCard rendering
 *   3. Scoring-based keyword matching — handles plurals, typos, natural language
 *   4. Menu item search — "manchow soup", "fried rice", "veg noodles" etc.
 *
 * Fully client-side. No backend, no API calls.
 */

import responses from './data/responses.json';
import menuData  from './data/menu.json';

// ─── Category display config ──────────────────────────────────────────────────
const CATEGORY_META = {
  soups:     { icon: '🍲', label: 'Soups',         note: 'Served hot, perfect for starters.' },
  starters:  { icon: '🥟', label: 'Starters',      note: 'Crispy, bold, and full of flavour.' },
  mains:     { icon: '🍛', label: 'Main Course',    note: 'Rich, hearty, and satisfying.' },
  noodles:   { icon: '🍜', label: 'Noodles & Rice', note: 'Our Indo-Chinese classics.' },
  desserts:  { icon: '🍮', label: 'Desserts',       note: 'The perfect sweet ending.' },
  beverages: { icon: '🥤', label: 'Beverages',      note: 'Cool down with our refreshing drinks.' },
};

// ─── Dynamic message/card builders ───────────────────────────────────────────

function buildFullMenuMessage() {
  const categories = [...new Set(menuData.map(i => i.category))];
  const lines = categories.map(cat => {
    const meta  = CATEGORY_META[cat] || { icon: '🍽️', label: cat };
    const items = menuData.filter(i => i.category === cat);
    const min   = Math.min(...items.map(i => i.price));
    const max   = Math.max(...items.map(i => i.price));
    return `${meta.icon} **${meta.label}** — ${items.length} items (₹${min}–₹${max})`;
  });
  return `🍜 **Full Menu — Shiv Shankar Chinese Food**\n\n${lines.join('\n')}\n\nAsk me about any category for the full list!`;
}

function buildPriceMessage() {
  const categories = [...new Set(menuData.map(i => i.category))];
  const lines = categories.map(cat => {
    const meta  = CATEGORY_META[cat] || { icon: '🍽️', label: cat };
    const items = menuData.filter(i => i.category === cat);
    const min   = Math.min(...items.map(i => i.price));
    const max   = Math.max(...items.map(i => i.price));
    return `• **${meta.label}:** ₹${min} – ₹${max}`;
  });
  return `💰 **Price Range at Shiv Shankar:**\n\n${lines.join('\n')}\n\nFree delivery on orders above ₹499! 🎉`;
}

/**
 * Resolves __DYNAMIC_*__ placeholders.
 * Returns { message: string, cards: object[]|null }
 */
function resolveResponse(raw) {
  if (raw === '__DYNAMIC_MENU__') {
    return { message: buildFullMenuMessage(), cards: null };
  }

  if (raw === '__DYNAMIC_POPULAR__') {
    const items = menuData.filter(i => i.isPopular);
    return {
      message: `⭐ **Our Most Popular Dishes** — tap any card to order!`,
      cards: items,
    };
  }

  if (raw === '__DYNAMIC_VEG__') {
    const items = menuData.filter(i => i.isVeg);
    return {
      message: `🥦 **Vegetarian Options** — ${items.length} dishes available:`,
      cards: items,
    };
  }

  if (raw === '__DYNAMIC_PRICE__') {
    return { message: buildPriceMessage(), cards: null };
  }

  const catMatch = raw.match(/^__DYNAMIC_CATEGORY:(\w+)__$/);
  if (catMatch) {
    const category = catMatch[1];
    const meta  = CATEGORY_META[category] || { icon: '🍽️', label: category };
    const items = menuData.filter(i => i.category === category);
    if (!items.length) {
      return { message: `No items found in ${meta.label}.`, cards: null };
    }
    return {
      message: `${meta.icon} **${meta.label}** — ${items.length} dishes:`,
      cards: items,
    };
  }

  return { message: raw, cards: null };
}

// ─── Scoring-based keyword matcher ───────────────────────────────────────────

/** Normalise a word: lowercase, strip trailing s/es for basic plural handling. */
function normalise(word) {
  return word.toLowerCase().replace(/es$/, '').replace(/s$/, '');
}

/**
 * Lightweight bigram similarity (0–1) for typo tolerance.
 * No external libraries.
 */
function similarity(a, b) {
  if (a === b) return 1;
  if (a.length < 2 || b.length < 2) return 0;

  const bigrams = (str) => {
    const set = new Set();
    for (let i = 0; i < str.length - 1; i++) set.add(str[i] + str[i + 1]);
    return set;
  };

  const setA = bigrams(a);
  const setB = bigrams(b);
  let intersection = 0;
  setA.forEach(bg => { if (setB.has(bg)) intersection++; });
  return (2 * intersection) / (setA.size + setB.size);
}

/**
 * Score how well a keyword matches the input.
 * Returns 0 (no match) to 3 (exact phrase match).
 */
function scoreKeyword(input, keyword) {
  const kw = keyword.toLowerCase();
  if (input.includes(kw)) return 3;

  const normInput = input.split(' ').map(normalise).join(' ');
  const normKw    = kw.split(' ').map(normalise).join(' ');
  if (normInput.includes(normKw)) return 2;

  const kwWords    = kw.split(' ');
  const inputWords = input.split(' ');
  const allMatch   = kwWords.every(kWord =>
    inputWords.some(iWord => similarity(normalise(iWord), normalise(kWord)) >= 0.75)
  );
  if (allMatch) return 1;

  return 0;
}

// ─── Menu item search ─────────────────────────────────────────────────────────

/**
 * Search menu.json for items matching the user's input.
 * Returns a response object with cards if found, null otherwise.
 */
function searchMenuItem(input) {
  const words = input.toLowerCase().split(/\s+/).filter(w => w.length > 2);
  if (!words.length) return null;

  const scored = menuData.map(item => {
    const searchable = `${item.name} ${item.description} ${item.category}`.toLowerCase();
    const score = words.reduce((acc, word) => {
      if (searchable.includes(word)) return acc + 2;
      const normWord = normalise(word);
      if (searchable.split(' ').some(w => similarity(normalise(w), normWord) >= 0.75)) return acc + 1;
      return acc;
    }, 0);
    return { item, score };
  }).filter(r => r.score > 0).sort((a, b) => b.score - a.score);

  if (!scored.length) return null;

  const top = scored.slice(0, 6);
  const meta = CATEGORY_META[top[0].item.category] || { icon: '🍽️', label: top[0].item.category };

  if (top.length === 1) {
    return {
      message: `${meta.icon} Here's what I found:`,
      cards: [top[0].item],
      quickReplies: [`${meta.icon} ${meta.label}`, '🍜 Menu', '🛒 Order Now'],
      actions: [{ label: '🍜 View Full Menu', url: '/menu' }],
    };
  }

  return {
    message: `🔍 Found **${top.length} matching dish${top.length > 1 ? 'es' : ''}**:`,
    cards: top.map(r => r.item),
    quickReplies: ['🍜 Menu', '⭐ Popular', '🛒 Order Now'],
    actions: [{ label: '🍜 View Full Menu', url: '/menu' }],
  };
}

// ─── Topic priority ───────────────────────────────────────────────────────────
const TOPIC_PRIORITY = [
  'goodbye', 'greeting', 'popular', 'veg',
  'soups', 'starters', 'mains', 'noodles', 'desserts', 'beverages',
  'delivery', 'hours', 'location', 'contact',
  'reservation', 'order', 'payment', 'price', 'menu',
];

// ─── Public API ───────────────────────────────────────────────────────────────

/**
 * Returns the bot response for a given user input string.
 * @param {string} userInput
 * @returns {{ message: string, cards: object[]|null, quickReplies: string[], actions: object[] }}
 */
export function getResponse(userInput) {
  if (!userInput || typeof userInput !== 'string') {
    return buildFallback();
  }

  const input = userInput.toLowerCase().trim();

  // 1. Topic keyword scoring
  let bestTopic = null;
  let bestScore = 0;

  for (const topic of TOPIC_PRIORITY) {
    const entry = responses[topic];
    if (!entry || !Array.isArray(entry.keywords) || !entry.keywords.length) continue;

    const topicScore = entry.keywords.reduce((max, kw) => {
      const s = scoreKeyword(input, kw);
      return s > max ? s : max;
    }, 0);

    if (topicScore > bestScore) {
      bestScore = topicScore;
      bestTopic = topic;
    }
  }

  if (bestTopic && bestScore >= 1) {
    const entry = responses[bestTopic];
    const { message, cards } = resolveResponse(entry.message);
    return {
      message,
      cards:        cards || null,
      quickReplies: entry.quickReplies || [],
      actions:      entry.actions || [],
    };
  }

  // 2. Menu item search
  const itemResult = searchMenuItem(input);
  if (itemResult) return itemResult;

  // 3. Fallback
  return buildFallback();
}

function buildFallback() {
  const fb = responses.fallback;
  return {
    message:      fb.message,
    cards:        null,
    quickReplies: fb.quickReplies || [],
    actions:      fb.actions || [],
  };
}

/**
 * Maps a quick reply button label to a synthetic typed input.
 * @param {string} quickReply  e.g. "🥣 Soups"
 * @returns {string}           e.g. "soups"
 */
export function quickReplyToInput(quickReply) {
  const MAP = {
    '🍜 Menu':           'menu',
    '📋 View Menu':      'menu',
    '📋 Full Menu':      'menu',
    '🥣 Soups':          'soups',
    '🍲 Soups':          'soups',
    '🥟 Starters':       'starters',
    '🍛 Main Course':    'main course',
    '🍜 Noodles & Rice': 'noodles',
    '🍮 Desserts':       'desserts',
    '🥤 Beverages':      'beverages',
    '🚚 Delivery':       'delivery',
    '🚚 Delivery Info':  'delivery',
    '⏰ Opening Hours':  'opening hours',
    '📍 Location':       'location',
    '📞 Contact':        'contact',
    '📞 Contact Us':     'contact',
    '🛒 Order Now':      'how to order',
    '⭐ Popular':        'popular',
    '⭐ Popular Dishes': 'popular',
  };

  return MAP[quickReply] || quickReply.replace(/^[^\w]+/, '').toLowerCase().trim();
}
