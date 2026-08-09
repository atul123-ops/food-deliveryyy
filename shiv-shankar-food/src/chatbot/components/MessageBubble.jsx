/**
 * MessageBubble — renders a single chat message.
 *
 * Supports:
 *   - User and bot alignment
 *   - **bold** text via inline markdown-style parsing
 *   - Line breaks (\n)
 *   - Action buttons rendered below bot messages
 *
 * Action button routing:
 *   - Internal paths (start with /) → React Router navigate()
 *   - External URLs (http/https/tel/wa.me) → window.open / window.location
 */
import { useNavigate } from 'react-router-dom';

// ─── Bold + line-break parser ─────────────────────────────────────────────────

function parseBold(text) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={i}>{part.slice(2, -2)}</strong>;
    }
    return part;
  });
}

function MessageContent({ content }) {
  const lines = content.split('\n');
  return (
    <>
      {lines.map((line, i) => (
        <span key={i}>
          {parseBold(line)}
          {i < lines.length - 1 && <br />}
        </span>
      ))}
    </>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

export default function MessageBubble({ role, content, actions }) {
  // useNavigate is called here — at the top level of a real React component.
  // Previously it was called inside ActionButtons (a nested sub-component),
  // which caused the hook to lose its router context on re-renders.
  const navigate = useNavigate();
  const isUser = role === 'user';

  const handleActionClick = (action) => {
    console.log('[Chatbot] action clicked:', action);

    const url = action.url || '';

    if (!url) {
      console.warn('[Chatbot] action has no url:', action);
      return;
    }

    // Internal route — use React Router so the SPA doesn't hard-reload
    if (url.startsWith('/')) {
      navigate(url);
      return;
    }

    // Phone links — use location.href so the OS handles the tel: protocol
    if (url.startsWith('tel:')) {
      window.location.href = url;
      return;
    }

    // Everything else (https, wa.me, maps) — open in new tab
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <div style={{ display: 'flex', justifyContent: isUser ? 'flex-end' : 'flex-start' }}>
      <div
        style={{
          maxWidth: '82%',
          padding: '8px 12px',
          borderRadius: isUser ? '12px 12px 2px 12px' : '12px 12px 12px 2px',
          background: isUser ? 'var(--primary)' : 'var(--surface-2)',
          color: isUser ? 'white' : 'var(--text)',
          fontSize: 13,
          lineHeight: 1.6,
          border: isUser ? 'none' : '1px solid var(--border)',
          wordBreak: 'break-word',
        }}
      >
        <MessageContent content={content} />

        {/* Action buttons — only on bot messages */}
        {!isUser && actions && actions.length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
            {actions.map((action, i) => (
              <button
                key={i}
                type="button"
                onClick={() => handleActionClick(action)}
                style={{
                  padding: '5px 12px',
                  borderRadius: 8,
                  border: '1px solid var(--primary)',
                  background: 'rgba(192,57,43,0.08)',
                  color: 'var(--primary-light, #e05a4a)',
                  fontSize: 12,
                  fontWeight: 600,
                  cursor: 'pointer',
                  transition: 'background 0.15s',
                  whiteSpace: 'nowrap',
                  // Ensure nothing blocks the click
                  position: 'relative',
                  zIndex: 1,
                  pointerEvents: 'auto',
                }}
                onMouseEnter={e => { e.currentTarget.style.background = 'rgba(192,57,43,0.2)'; }}
                onMouseLeave={e => { e.currentTarget.style.background = 'rgba(192,57,43,0.08)'; }}
                aria-label={action.label}
              >
                {action.label}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
