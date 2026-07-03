/** 手绘感软图标 — 统一描边气质 */
const ICONS = {
  back: (
    <path d="M14 12 L6 20 L14 28 M6 20 H26" strokeLinecap="round" strokeLinejoin="round" />
  ),
  bell: (
    <>
      <path d="M16 8 C11 8 8 12 8 16 V22 L5 26 H27 L24 22 V16 C24 12 21 8 16 8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M12 26 C12 28 14 30 16 30 C18 30 20 28 20 26" strokeLinecap="round" />
    </>
  ),
  reply: (
    <>
      <path d="M6 10 C6 7 8 5 11 5 H23 C26 5 28 7 28 10 V18 C28 21 26 23 23 23 H14 L8 27 V23" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  heart: (
    <path d="M16 26 C10 21 5 17 5 12 C5 8 8 5 12 5 C14 5 16 6 16 8 C16 6 18 5 20 5 C24 5 27 8 27 12 C27 17 22 21 16 26" strokeLinecap="round" strokeLinejoin="round" />
  ),
  heartFill: (
    <path d="M16 26 C10 21 5 17 5 12 C5 8 8 5 12 5 C14 5 16 6 16 8 C16 6 18 5 20 5 C24 5 27 8 27 12 C27 17 22 21 16 26 Z" fill="currentColor" stroke="none" />
  ),
  refresh: (
    <>
      <path d="M24 10 C21 6 17 4 12 4 C6 4 2 8 2 14 C2 20 6 24 12 24" strokeLinecap="round" />
      <path d="M8 6 L2 10 L8 14" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M8 22 C11 26 15 28 20 28 C26 28 30 24 30 18 C30 12 26 8 20 8" strokeLinecap="round" />
      <path d="M24 26 L30 22 L24 18" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  thumbUp: (
    <path d="M8 14 V26 M8 14 C8 11 10 9 13 9 H16 C18 9 20 11 20 13 V18 C20 20 22 22 24 22 H10 C8 22 6 20 6 18 V16 C6 14 7 14 8 14" strokeLinecap="round" strokeLinejoin="round" />
  ),
  thumbDown: (
    <path d="M24 18 V6 M24 18 C24 21 22 23 19 23 H16 C14 23 12 21 12 19 V14 C12 12 10 10 8 10 H22 C24 10 26 12 26 14 V16 C26 18 25 18 24 18" strokeLinecap="round" strokeLinejoin="round" />
  ),
  user: (
    <>
      <circle cx="16" cy="11" r="5" />
      <path d="M6 28 C6 22 10 18 16 18 C22 18 26 22 26 28" strokeLinecap="round" />
    </>
  ),
  write: (
    <path d="M20 6 L26 12 L10 28 H4 V22 L20 6" strokeLinecap="round" strokeLinejoin="round" />
  ),
  journal: (
    <>
      <path d="M8 4 H22 C24 4 26 6 26 8 V26 C26 28 24 30 22 30 H8 C6 30 4 28 4 26 V8 C4 6 6 4 8 4" strokeLinecap="round" />
      <path d="M10 4 V30 M16 10 H22 M16 16 H22 M16 22 H20" strokeLinecap="round" opacity="0.6" />
    </>
  ),
  people: (
    <>
      <circle cx="11" cy="12" r="4" />
      <circle cx="22" cy="13" r="3.5" />
      <path d="M4 26 C4 21 7 18 11 18 C15 18 18 21 18 26" strokeLinecap="round" />
      <path d="M16 26 C16 22 18 20 22 20 C25 20 28 22 28 26" strokeLinecap="round" />
    </>
  ),
  dot: (
    <circle cx="16" cy="16" r="3" fill="currentColor" stroke="none" />
  ),
};

export function SoftIcon({ name, size = 20, className = '', filled = false, strokeWidth = 1.5, style }) {
  const paths = name === 'heart' && filled ? ICONS.heartFill : ICONS[name];
  if (!paths) return null;

  const isFillOnly = name === 'heart' && filled;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`soft-icon ${className}`}
      style={style}
      aria-hidden="true"
    >
      <g
        stroke="currentColor"
        strokeWidth={strokeWidth}
        fill={isFillOnly ? 'currentColor' : 'none'}
      >
        {paths}
      </g>
    </svg>
  );
}

export function IconButton({ icon, onClick, className = '', label, children, badge }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`icon-btn soft-icon-btn ${className}`}
      aria-label={label}
    >
      {children || <SoftIcon name={icon} size={18} />}
      {badge}
    </button>
  );
}

/** 用户头像 — 柔光气泡包裹 */
export function UserBubble({ emoji, size = 36, onClick, className = '' }) {
  const inner = Math.round(size * 0.55);
  const Tag = onClick ? 'button' : 'span';

  return (
    <Tag
      onClick={onClick}
      className={`user-bubble ${onClick ? 'cursor-pointer' : ''} ${className}`}
      style={{ width: size, height: size }}
      type={onClick ? 'button' : undefined}
    >
      <span className="user-bubble-glow" />
      <span className="user-bubble-face" style={{ fontSize: inner * 0.65 }}>
        {emoji}
      </span>
    </Tag>
  );
}

/** 粉丝头像 — 带色彩的柔光泡 */
export function FanBubble({ emoji, color, size = 32, className = '' }) {
  return (
    <span
      className={`fan-bubble ${className}`}
      style={{
        width: size,
        height: size,
        background: color ? `${color}18` : 'var(--accent-wash)',
        boxShadow: color ? `0 0 12px ${color}20` : 'none',
      }}
    >
      <span style={{ fontSize: size * 0.45 }}>{emoji}</span>
    </span>
  );
}

/** 操作按钮 + 软图标 */
export function SoftAction({ icon, count, onClick, active, filled, className = '' }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`action-btn soft-action ${active ? 'active liked' : ''} ${className}`}
    >
      <SoftIcon name={icon} size={16} filled={filled} strokeWidth={1.4} />
      {count !== undefined && <span>{count}</span>}
    </button>
  );
}
