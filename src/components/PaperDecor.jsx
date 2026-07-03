/** 水彩感背景装饰 — 轻量散点与云絮 */
export default function PaperDecor({ variant = 'default' }) {
  if (variant === 'welcome') {
    return (
      <div className="paper-decor" aria-hidden="true">
        <span className="decor-star decor-star-1">✦</span>
        <span className="decor-star decor-star-2">✦</span>
        <span className="decor-dot decor-dot-1" />
        <span className="decor-dot decor-dot-2" />
        <span className="decor-dot decor-dot-3" />
        <span className="decor-cloud decor-cloud-1" />
        <span className="decor-cloud decor-cloud-2" />
      </div>
    );
  }

  return (
    <div className="paper-decor paper-decor-subtle" aria-hidden="true">
      <span className="decor-dot decor-dot-1" />
      <span className="decor-dot decor-dot-2" />
    </div>
  );
}
