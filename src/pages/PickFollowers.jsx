import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { FANS, CATEGORIES } from '../data/fans';
import { useApp } from '../store/AppContext';

export default function PickFollowers() {
  const navigate = useNavigate();
  const { onboard, skipOnboard } = useApp();
  const [selected, setSelected] = useState(new Set());
  const [filter, setFilter] = useState(null);

  const toggle = (id) => setSelected((prev) => {
    const next = new Set(prev);
    next.has(id) ? next.delete(id) : next.add(id);
    return next;
  });

  const done = () => { if (selected.size>=1) { onboard([...selected]); navigate('/write'); } };

  const fans = useMemo(() => filter ? FANS.filter(f=>f.cat===filter) : FANS, [filter]);
  const selFans = FANS.filter(f => selected.has(f.id));

  return (
    <div className="flex min-h-dvh flex-col page-bg page-enter">
      {/* Header */}
      <header className="flex items-center justify-between px-5 py-4">
        <span className="text-sm" style={{color:'var(--ink-faint)'}}>Step 1/1</span>
          <h1 className="text-lg font-medium font-doc" style={{color:'var(--ink)'}}>分享给谁看？</h1>
        <button
          onClick={selected.size>=1 ? done : () => { skipOnboard(); navigate('/write'); }}
          className="rounded-full px-5 py-1.5 text-sm font-medium transition-all active:scale-95"
          style={{
            background: selected.size>=1 ? 'var(--accent)' : 'var(--accent-wash)',
            color: selected.size>=1 ? 'white' : 'var(--ink-soft)',
          }}
        >
          {selected.size>=1 ? `好了(${selected.size})` : '跳过'}
        </button>
      </header>

      <p className="px-5 text-center text-sm" style={{color:'var(--ink-faint)'}}>
        不同的人会用不同的方式回应你，选至少 1 个
      </p>

      {/* Category filter */}
      <div className="mt-4 flex gap-1.5 overflow-x-auto px-5 pb-2 scrollbar-hide">
        <button onClick={()=>setFilter(null)} className={`cat-chip ${!filter?'active':''}`}>全部</button>
        {CATEGORIES.map(c=>(
          <button key={c.id} onClick={()=>setFilter(filter===c.id?null:c.id)} className={`cat-chip ${filter===c.id?'active':''}`}>
            {c.emoji} {c.name}
          </button>
        ))}
      </div>

      {/* Selected preview */}
      {selFans.length > 0 && (
        <div className="px-5 pb-2">
          <div className="flex items-center gap-2 rounded-2xl px-4 py-2.5"
            style={{ background:'var(--accent-wash)', border:'0.5px solid var(--accent-light)' }}>
            <span className="text-xs shrink-0" style={{color:'var(--accent)'}}>已选：</span>
            <div className="flex flex-wrap gap-1">
              {selFans.map(f => (
                <span key={f.id} className="text-sm">{f.emoji}</span>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Fan chips */}
      <div className="flex flex-1 flex-wrap content-start gap-2 overflow-y-auto px-5 py-4">
        {fans.map(f=>{
          const on = selected.has(f.id);
          return (
            <button key={f.id} onClick={()=>toggle(f.id)}
              className={`chip ${on?'selected':''}`}>
              <span>{f.emoji}</span>
              <span>{f.name}</span>
            </button>
          );
        })}
      </div>

      {/* Bottom */}
      <div className="safe-bottom px-5 py-4" style={{borderTop:'0.5px solid var(--membrane)'}}>
        <button disabled={selected.size<1} onClick={done}
          className="w-full rounded-full py-3.5 font-medium text-white disabled:opacity-25 transition-all active:scale-[0.98]"
          style={{ background: selected.size>=1 ? 'var(--accent)' : 'var(--accent-wash)' }}>
          {selected.size>=1 ? `完成 · 已选 ${selected.size} 人` : '至少选 1 人'}
        </button>
        <button onClick={()=>{skipOnboard();navigate('/write');}}
          className="mt-2 w-full py-2 text-sm transition-colors"
          style={{color:'var(--ink-faint)'}}>
          使用推荐组合（8人）
        </button>
      </div>
    </div>
  );
}
