/**
 * TypingIndicator — animated three-dot loader shown while the bot "thinks".
 * Uses the same .typing-dot CSS class already defined in the global stylesheet.
 */
export default function TypingIndicator() {
  return (
    <div style={{ display: 'flex', justifyContent: 'flex-start' }} aria-label="Bot is typing" aria-live="polite">
      <div
        style={{
          padding: '10px 14px',
          borderRadius: '12px 12px 12px 2px',
          background: 'var(--surface-2)',
          border: '1px solid var(--border)',
          display: 'flex',
          gap: 4,
          alignItems: 'center',
        }}
      >
        {[0, 1, 2].map(i => (
          <span
            key={i}
            className="typing-dot"
            style={{
              width: 6,
              height: 6,
              borderRadius: '50%',
              background: 'var(--text-muted)',
              display: 'block',
              animationDelay: `${i * 0.15}s`,
            }}
          />
        ))}
      </div>
    </div>
  );
}
