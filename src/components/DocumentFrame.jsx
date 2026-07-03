/** 新艺术风文档边框 — 参考塔罗牌装饰框架 */
export default function DocumentFrame({ children, className = '', label }) {
  return (
    <div className={`doc-frame ${className}`}>
      <svg className="doc-frame-corner doc-frame-tl" viewBox="0 0 48 48" aria-hidden="true">
        <path d="M4 44 Q4 4 44 4" stroke="var(--frame-gold)" strokeWidth="1.2" fill="none" />
        <path d="M8 36 Q6 12 32 6" stroke="var(--plant-green)" strokeWidth="0.8" fill="none" opacity="0.7" />
        <circle cx="12" cy="12" r="3" fill="var(--plant-green)" opacity="0.35" />
        <path d="M16 8 Q20 14 14 18" stroke="var(--plant-green)" strokeWidth="0.6" fill="none" opacity="0.5" />
      </svg>
      <svg className="doc-frame-corner doc-frame-tr" viewBox="0 0 48 48" aria-hidden="true">
        <path d="M4 44 Q4 4 44 4" stroke="var(--frame-gold)" strokeWidth="1.2" fill="none" />
        <path d="M8 36 Q6 12 32 6" stroke="var(--plant-green)" strokeWidth="0.8" fill="none" opacity="0.7" />
        <circle cx="12" cy="12" r="3" fill="var(--plant-green)" opacity="0.35" />
      </svg>
      <svg className="doc-frame-corner doc-frame-bl" viewBox="0 0 48 48" aria-hidden="true">
        <path d="M4 44 Q4 4 44 4" stroke="var(--frame-gold)" strokeWidth="1.2" fill="none" />
        <circle cx="12" cy="12" r="3" fill="var(--plant-green)" opacity="0.35" />
      </svg>
      <svg className="doc-frame-corner doc-frame-br" viewBox="0 0 48 48" aria-hidden="true">
        <path d="M4 44 Q4 4 44 4" stroke="var(--frame-gold)" strokeWidth="1.2" fill="none" />
        <circle cx="12" cy="12" r="3" fill="var(--plant-green)" opacity="0.35" />
      </svg>

      {label && <span className="doc-frame-label">{label}</span>}

      <div className="doc-frame-inner">
        {children}
      </div>
    </div>
  );
}
