/**
 * QuickReplies — renders a row of suggestion chip buttons.
 *
 * @param {string[]}          replies   Array of quick reply labels
 * @param {(label: string) => void} onSelect  Called with the label when clicked
 */
export default function QuickReplies({ replies, onSelect }) {
  if (!replies || replies.length === 0) return null;

  return (
    <div
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: 6,
        marginTop: 4,
      }}
      role="group"
      aria-label="Quick reply options"
    >
      {replies.map(label => (
        <button
          key={label}
          onClick={() => onSelect(label)}
          style={{
            padding: '5px 11px',
            borderRadius: 20,
            border: '1px solid var(--border)',
            background: 'var(--surface)',
            color: 'var(--text)',
            fontSize: 12,
            cursor: 'pointer',
            transition: 'border-color 0.15s, color 0.15s',
            whiteSpace: 'nowrap',
          }}
          onMouseEnter={e => {
            e.currentTarget.style.borderColor = 'var(--primary)';
            e.currentTarget.style.color = 'var(--primary-light, #e05a4a)';
          }}
          onMouseLeave={e => {
            e.currentTarget.style.borderColor = 'var(--border)';
            e.currentTarget.style.color = 'var(--text)';
          }}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
