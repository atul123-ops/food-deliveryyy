/**
 * ChatWidget.jsx — Enhanced rule-based chatbot widget
 *
 * Enhancements over v1:
 *   - Chat history persisted to localStorage (survives page refresh)
 *   - Improved welcome experience with richer quick replies
 *   - Action buttons on relevant responses
 *   - Analytics-friendly console event hooks
 *   - "New Chat" button to explicitly clear history
 *   - Unread badge count
 *
 * No backend. No API calls. Fully client-side.
 */

import { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageCircle, X, Send, RotateCcw } from 'lucide-react';
import { getResponse, quickReplyToInput } from '../chatbotEngine';
import MessageBubble from './MessageBubble';
import MenuCardList from './MenuCardList';
import QuickReplies from './QuickReplies';
import TypingIndicator from './TypingIndicator';

const BOT_REPLY_DELAY  = 600;
const STORAGE_KEY      = 'ssf_chat_history';
const MAX_STORED_MSGS  = 60; // cap localStorage size

// ─── Analytics event logger ───────────────────────────────────────────────────
// Lightweight hooks — replace console.log bodies with GA4 / gtag calls later.
const analytics = {
  opened:          ()      => console.log('[Chat] chatbot_opened'),
  closed:          ()      => console.log('[Chat] chatbot_closed'),
  messageSent:     (text)  => console.log('[Chat] chatbot_message_sent:', text),
  quickReplyClick: (label) => console.log('[Chat] chatbot_quick_reply_clicked:', label),
};

// ─── Welcome message ──────────────────────────────────────────────────────────
const WELCOME_MESSAGE = {
  role: 'bot',
  content: ' 🙏 **Namaste! Welcome to Shiv Shankar Chinese Food, Hinjawadi** 🍜\n\nCraving something delicious? Explore our menu, check delivery options, find our location, or reserve a table.\n\nHow can I help you today?',
  quickReplies: ['🍜 Menu', '🥣 Soups', '🍛 Main Course', '🚚 Delivery', '📍 Location', '📞 Contact'],
  actions: [],
  ts: Date.now(),
};

// ─── localStorage helpers ─────────────────────────────────────────────────────
function loadHistory() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) return parsed;
  } catch {
    // corrupted storage — ignore
  }
  return null;
}

function saveHistory(messages) {
  try {
    // Keep only the most recent N messages to avoid bloating localStorage
    const toStore = messages.slice(-MAX_STORED_MSGS);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(toStore));
  } catch {
    // storage full or unavailable — silently ignore
  }
}

function clearHistory() {
  try { localStorage.removeItem(STORAGE_KEY); } catch { /* ignore */ }
}

// ─── Component ────────────────────────────────────────────────────────────────
export default function ChatWidget() {
  // Restore from localStorage on first render, fall back to welcome message
  const [messages, setMessages] = useState(() => loadHistory() || [WELCOME_MESSAGE]);
  const [isOpen, setIsOpen]     = useState(false);
  const [input, setInput]       = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  const messagesEndRef = useRef(null);
  const inputRef       = useRef(null);

  // ── Persist history whenever messages change ────────────────────────────────
  useEffect(() => {
    saveHistory(messages);
  }, [messages]);

  // ── Auto-scroll ─────────────────────────────────────────────────────────────
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  // ── Open/close side-effects ─────────────────────────────────────────────────
  useEffect(() => {
    if (isOpen) {
      setUnreadCount(0);
      analytics.opened();
      setTimeout(() => inputRef.current?.focus(), 250);
    } else {
      analytics.closed();
    }
  }, [isOpen]);

  // ── Core send ───────────────────────────────────────────────────────────────
  const handleSend = useCallback((text) => {
    const userText = (text || input).trim();
    if (!userText || isTyping) return;

    setInput('');
    analytics.messageSent(userText);

    const userMsg = { role: 'user', content: userText, ts: Date.now() };
    setMessages(prev => [...prev, userMsg]);
    setIsTyping(true);

    setTimeout(() => {
      const { message, quickReplies, actions, cards } = getResponse(userText);
      const botMsg = { role: 'bot', content: message, quickReplies, actions: actions || [], cards: cards || null, ts: Date.now() };
      setMessages(prev => [...prev, botMsg]);
      setIsTyping(false);

      if (!isOpen) setUnreadCount(c => c + 1);
    }, BOT_REPLY_DELAY);
  }, [input, isTyping, isOpen]);

  // ── Quick reply ─────────────────────────────────────────────────────────────
  const handleQuickReply = useCallback((label) => {
    analytics.quickReplyClick(label);
    handleSend(quickReplyToInput(label));
  }, [handleSend]);

  // ── New chat ────────────────────────────────────────────────────────────────
  const handleNewChat = useCallback(() => {
    clearHistory();
    setMessages([{ ...WELCOME_MESSAGE, ts: Date.now() }]);
    setUnreadCount(0);
  }, []);

  // ── Keyboard ────────────────────────────────────────────────────────────────
  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const canSend = input.trim().length > 0 && !isTyping;

  return (
    <>
      {/* ── Chat Window ──────────────────────────────────────────────────────── */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            className="chat-window"
            role="dialog"
            aria-label="Shiv Shankar Chat Support"
            aria-modal="true"
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.2 }}
          >
            {/* Header */}
            <div
              style={{
                padding: '14px 16px',
                background: 'var(--primary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexShrink: 0,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{ position: 'relative' }}>
                  <span style={{ fontSize: 24 }}>🍜</span>
                  <span style={{
                    position: 'absolute', bottom: 0, right: -2,
                    width: 8, height: 8, borderRadius: '50%',
                    background: '#22C55E', border: '1.5px solid var(--primary)',
                  }} />
                </div>
                <div>
                  <p style={{ fontSize: 14, fontWeight: 700, color: 'white', fontFamily: "'Cinzel', serif" }}>
                    Shiv Shankar Support
                  </p>
                  <p style={{ fontSize: 11, color: 'rgba(255,255,255,0.8)' }}>
                    ● Online · Always available
                  </p>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                {/* New chat button */}
                <button
                  onClick={handleNewChat}
                  title="Start new chat"
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.75)', padding: 4 }}
                  aria-label="Start new chat"
                >
                  <RotateCcw size={15} />
                </button>
                <button
                  onClick={() => setIsOpen(false)}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'white', padding: 4 }}
                  aria-label="Close chat"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            {/* Message list */}
            <div
              role="log"
              aria-live="polite"
              aria-label="Chat messages"
              style={{
                flex: 1,
                overflowY: 'auto',
                padding: '12px 14px',
                display: 'flex',
                flexDirection: 'column',
                gap: 10,
              }}
            >
              {messages.map((msg, i) => {
                const isLastBot = msg.role === 'bot' && i === messages.length - 1 && !isTyping;
                return (
                  <div key={i}>
                    <MessageBubble role={msg.role} content={msg.content} actions={msg.actions} />
                    {/* Card grid — shown for menu/search responses */}
                    {msg.role === 'bot' && msg.cards?.length > 0 && (
                      <MenuCardList cards={msg.cards} />
                    )}
                    {isLastBot && msg.quickReplies?.length > 0 && (
                      <div style={{ marginTop: 6 }}>
                        <QuickReplies replies={msg.quickReplies} onSelect={handleQuickReply} />
                      </div>
                    )}
                  </div>
                );
              })}

              {isTyping && <TypingIndicator />}
              <div ref={messagesEndRef} />
            </div>

            {/* Input bar */}
            <div
              style={{
                padding: '10px 12px',
                borderTop: '1px solid var(--border)',
                display: 'flex',
                gap: 8,
                alignItems: 'center',
                flexShrink: 0,
              }}
            >
              <input
                ref={inputRef}
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Type a message..."
                className="input-dark"
                style={{ flex: 1, padding: '8px 12px', fontSize: 13 }}
                disabled={isTyping}
                aria-label="Chat message input"
              />
              <button
                onClick={() => handleSend()}
                disabled={!canSend}
                style={{
                  width: 36, height: 36, borderRadius: '50%',
                  background: canSend ? 'var(--primary)' : 'var(--surface-2)',
                  border: 'none',
                  cursor: canSend ? 'pointer' : 'not-allowed',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: 'white',
                  transition: 'background 0.2s',
                  flexShrink: 0,
                }}
                aria-label="Send message"
              >
                <Send size={14} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Floating trigger button ───────────────────────────────────────────── */}
      <button
        onClick={() => setIsOpen(v => !v)}
        style={{
          position: 'fixed', bottom: 24, right: 24,
          width: 56, height: 56, borderRadius: '50%',
          background: 'var(--primary)', border: 'none', cursor: 'pointer',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: 'white', zIndex: 1000,
          boxShadow: '0 4px 20px rgba(192,57,43,0.5)',
        }}
        aria-label={isOpen ? 'Close chat support' : 'Open chat support'}
        aria-expanded={isOpen}
      >
        {!isOpen && (
          <span style={{
            position: 'absolute', inset: 0, borderRadius: '50%',
            background: 'var(--primary)',
            animation: 'pulse-ring 1.5s ease-out infinite',
            opacity: 0.6,
          }} />
        )}

        {isOpen ? <X size={22} /> : <MessageCircle size={22} />}

        {/* Unread badge */}
        {!isOpen && unreadCount > 0 && (
          <span
            style={{
              position: 'absolute', top: -2, right: -2,
              background: '#EF4444', color: 'white',
              borderRadius: '50%', width: 18, height: 18,
              fontSize: 10, fontWeight: 700,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              border: '2px solid var(--bg, #0d0d0d)',
            }}
            aria-label={`${unreadCount} unread message${unreadCount > 1 ? 's' : ''}`}
          >
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>
    </>
  );
}
