import { useNavigate } from 'react-router-dom';
import BottomNav from '../components/BottomNav';
import { IconButton } from '../components/SoftIcon';
import { FANS, CATEGORIES } from '../data/fans';
import { useApp } from '../store/AppContext';

export default function Fans() {
  const navigate = useNavigate();
  const { myFanIds, setFans } = useApp();

  const toggle = (id) => {
    if (myFanIds.includes(id)) {
      if (myFanIds.length <= 1) return;
      setFans(myFanIds.filter(x => x !== id));
    } else setFans([...myFanIds, id]);
  };

  return (
    <div className="min-h-dvh page-bg pb-20 page-enter">
      <header className="page-header">
        <div className="flex items-center gap-3 px-5 py-3">
          <IconButton icon="back" onClick={() => navigate(-1)} label="返回" />
          <h1 className="doc-page-title">你的回声</h1>
          <span className="text-sm ml-auto" style={{color:'var(--ink-faint)'}}>{myFanIds.length} 人</span>
        </div>
      </header>

      {/* 全部粉丝按类别展示，已关注的带标记 */}
      <div className="px-5 py-4 space-y-6">
        {CATEGORIES.map(cat => {
          const catFans = FANS.filter(f => f.cat === cat.id);
          return (
            <div key={cat.id}>
              {/* 类别头 — 有机，有呼吸感 */}
              <div className="flex items-center gap-2 mb-3 px-1">
                <span className="text-base">{cat.emoji}</span>
                <span className="text-sm font-medium" style={{color:'var(--ink-soft)'}}>{cat.name}</span>
                <span className="text-xs" style={{color:'var(--ink-faint)'}}>{cat.desc}</span>
              </div>

              {/* 粉丝芯片 */}
              <div className="flex flex-wrap gap-2">
                {catFans.map(f => {
                  const following = myFanIds.includes(f.id);
                  return (
                    <button
                      key={f.id}
                      onClick={() => toggle(f.id)}
                      className="chip flex items-center gap-2"
                      style={{
                        background: following ? 'var(--accent-wash)' : 'transparent',
                        borderColor: following ? 'var(--accent-light)' : 'var(--membrane)',
                      }}
                    >
                      {/* 头像 — 卵石形，有微动 */}
                      <span
                        className="flex items-center justify-center text-sm transition-transform duration-700"
                        style={{
                          width: 22, height: 22,
                          borderRadius: '52% 48% 55% 45%',
                          background: 'var(--accent-wash)',
                        }}
                      >
                        {f.emoji}
                      </span>
                      <span className="text-sm font-normal" style={{color:'var(--ink)'}}>
                        {f.name}
                      </span>
                      {following && (
                        <span style={{color:'var(--accent)', fontSize:11, fontWeight:450}}>
                          ✓
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      <BottomNav />
    </div>
  );
}
