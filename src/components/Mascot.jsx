import { useId } from 'react';

/** IP — 虚拟呼吸光球，无实体，仅柔光与表情 */
export default function Mascot({ size = 64, className = '', glow = true, pulse = true }) {
  const uid = useId().replace(/:/g, '');

  return (
    <div
      className={`mascot-wrap ${pulse ? 'mascot-pulse' : ''} ${className}`}
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      {glow && (
        <span
          className="mascot-halo"
          style={{
            background: 'radial-gradient(circle, rgba(232, 200, 168, 0.55) 0%, rgba(200, 168, 140, 0.15) 45%, transparent 70%)',
          }}
        />
      )}

      <svg
        viewBox="0 0 80 80"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="mascot-body"
      >
        <defs>
          <radialGradient id={`${uid}-fill`} cx="45%" cy="40%" r="55%">
            <stop offset="0%" stopColor="#fffaf4" />
            <stop offset="55%" stopColor="#f0e0cc" />
            <stop offset="100%" stopColor="#dcc8b0" />
          </radialGradient>
          <filter id={`${uid}-blur`} x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="0.6" />
          </filter>
        </defs>

        {/* 外缘柔光 */}
        <ellipse cx="40" cy="42" rx="34" ry="33" fill={`url(#${uid}-fill)`} opacity="0.35" filter={`url(#${uid}-blur)`} />

        {/* 主体 — 略不规则圆 */}
        <path
          d="M40 10 C56 10 68 22 69 38 C70 54 58 68 40 70 C22 68 10 54 11 38 C12 22 24 10 40 10 Z"
          fill={`url(#${uid}-fill)`}
        />

        {/* 内层高光 */}
        <ellipse cx="34" cy="30" rx="12" ry="8" fill="white" opacity="0.35" />

        {/* 闭眼 — 弧线 */}
        <path d="M28 38 Q32 42 36 38" stroke="#a08878" strokeWidth="1.6" strokeLinecap="round" fill="none" opacity="0.7" />
        <path d="M44 38 Q48 42 52 38" stroke="#a08878" strokeWidth="1.6" strokeLinecap="round" fill="none" opacity="0.7" />

        {/* 微笑 */}
        <path d="M32 48 Q40 54 48 48" stroke="#b09888" strokeWidth="1.4" strokeLinecap="round" fill="none" opacity="0.55" />

        {/* 心形 S 印记 — 极淡 */}
        <text
          x="40"
          y="46"
          textAnchor="middle"
          fontSize="9"
          fontWeight="500"
          fill="#d89868"
          opacity="0.35"
          fontFamily="Georgia, serif"
        >
          S
        </text>
      </svg>
    </div>
  );
}
