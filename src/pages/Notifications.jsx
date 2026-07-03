import { useNavigate } from 'react-router-dom';
import BottomNav from '../components/BottomNav';
import { IconButton } from '../components/SoftIcon';
import { useApp } from '../store/AppContext';

function relTime(iso) {
  const m = Math.floor((Date.now() - new Date(iso).getTime()) / 60000);
  if (m<1) return '刚刚'; if (m<60) return `${m}分钟`; if (m<1440) return `${Math.floor(m/60)}小时`; return `${Math.floor(m/1440)}天`;
}

export default function Notifications() {
  const navigate = useNavigate();
  const { posts, markNotifsRead } = useApp();

  const allNotifs = posts.flatMap(p=>p.replies.map(r=>({
    id:r.id, postId:p.id, text:r.text, fanName:r.traitName, fanEmoji:r.emoji,
    ts:r.arrivedAt, type:'reply',
  }))).sort((a,b)=>new Date(b.ts)-new Date(a.ts));

  return (
    <div className="min-h-dvh page-bg pb-16 page-enter">
      <header className="page-header">
        <div className="flex items-center justify-between px-4 py-3">
          <IconButton icon="back" onClick={() => navigate(-1)} label="返回" />
          <h1 className="doc-page-title">通知</h1>
          <button onClick={markNotifsRead} className="btn-ghost text-sm text-purple-500">全部已读</button>
        </div>
      </header>

      {allNotifs.length===0 ? (
        <div className="empty-state">
          <p className="empty-state-title">还没有通知</p>
          <p className="empty-state-desc">AI粉丝回复你的帖子时，这里会有提醒</p>
        </div>
      ) : (
        <div>
          {allNotifs.map(n=>(
            <button key={n.id} onClick={()=>navigate(`/post/${n.postId}`)}
              className="flex w-full gap-3 px-4 py-3.5 text-left border-b transition-all hover:bg-purple-50/50 dark:hover:bg-purple-950/10"
              style={{borderColor:'var(--glass-border)'}}>
              <span className="avatar avatar-sm flex-shrink-0 mt-0.5">{n.fanEmoji}</span>
              <div className="min-w-0 flex-1">
                <p className="text-[15px]">
                  <span className="font-bold">{n.fanName}</span>
                  <span className="text-neutral-400"> 回复了你的帖子</span>
                </p>
                <p className="mt-0.5 text-sm text-neutral-400 truncate">{n.text}</p>
                <p className="mt-0.5 text-xs text-neutral-300">{relTime(n.ts)}</p>
              </div>
            </button>
          ))}
        </div>
      )}

      <BottomNav />
    </div>
  );
}
