import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import BottomNav from '../components/BottomNav';
import { getFan } from '../data/fans';
import { FanBubble, IconButton, UserBubble } from '../components/SoftIcon';
import { useApp } from '../store/AppContext';

export default function Me() {
  const navigate = useNavigate();
  const { profile, posts, myFanIds, darkMode, toggleDark, reset, getLikedReplies } = useApp();
  const [llmOk, setLlmOk] = useState(null);

  useEffect(()=>{ fetch('/api/llm-status').then(r=>r.json()).then(d=>setLlmOk(d.configured)).catch(()=>setLlmOk(false)); },[]);

  const likedReplies = getLikedReplies();

  return (
    <div className="min-h-dvh page-bg pb-16 page-enter">
      <header className="page-header">
        <div className="flex items-center justify-between px-4 py-3">
          <IconButton icon="back" onClick={() => navigate(-1)} label="返回" />
          <h1 className="doc-page-title">我</h1>
          <IconButton icon="bell" onClick={() => navigate('/notifications')} label="通知" />
        </div>
      </header>

      {/* Profile */}
      <div className="px-4 pt-5 pb-4">
        <div className="card p-5">
          <div className="flex items-center gap-4">
            <UserBubble emoji={profile.avatarEmoji} size={64} />
            <div>
              <h2 className="text-xl font-doc">{profile.nickname}</h2>
              <p className="text-sm text-faint">@{profile.handle}</p>
              <p className="mt-1 text-[14px] text-muted">{profile.bio}</p>
            </div>
          </div>
          <div className="flex gap-5 mt-4 pt-4 border-t" style={{borderColor:'var(--membrane)'}}>
            <div className="text-center">
              <p className="text-lg font-doc">{posts.length}</p>
              <p className="text-xs text-faint">帖子</p>
            </div>
            <div className="text-center">
              <p className="text-lg font-doc">{myFanIds.length}</p>
              <p className="text-xs text-faint">关注</p>
            </div>
            <div className="text-center">
              <p className="text-lg font-doc">{likedReplies.length}</p>
              <p className="text-xs text-faint">收藏</p>
            </div>
          </div>
        </div>
      </div>

      {/* Favorites */}
      <div className="px-4 mb-5">
        <h3 className="doc-section-label px-2 mb-2">我的收藏</h3>
        <div className="card overflow-hidden">
          {likedReplies.length === 0 ? (
            <div className="py-10 text-center">
              <p className="text-sm text-faint">还没有收藏</p>
              <p className="text-xs text-faint mt-1 opacity-70">在帖子里点赞AI回复即可收藏</p>
            </div>
          ) : (
            likedReplies.slice(0, 8).map(r => {
              const f = getFan(r.fanId);
              return (
                <button key={r.id} onClick={() => navigate(`/post/${r.postId}`)}
                  className="flex w-full gap-3 px-4 py-3 text-left border-b transition-colors hover:bg-[var(--accent-wash)]"
                  style={{borderColor:'var(--membrane)'}}>
                  <FanBubble emoji={r.emoji || f?.emoji} color={f?.color} size={32} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <span className="text-sm font-medium" style={{color:f?.color}}>{r.traitName||f?.name}</span>
                    </div>
                    <p className="text-sm text-muted line-clamp-2 mt-0.5">{r.text}</p>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* Settings */}
      <div className="px-4 mb-5">
        <h3 className="doc-section-label px-2 mb-2">设置</h3>
        <div className="card overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3.5 border-b" style={{borderColor:'var(--membrane)'}}>
            <div>
              <p className="text-sm font-medium">大模型连接</p>
              <p className="text-xs text-faint mt-0.5">{llmOk===null?'检测中...':llmOk?'DeepSeek 已连接':'未连接'}</p>
            </div>
            <span className="w-2.5 h-2.5 rounded-full" style={{background:llmOk?'var(--plant-green)':'var(--accent-light)'}}/>
          </div>

          <div className="flex items-center justify-between px-4 py-3.5 border-b" style={{borderColor:'var(--membrane)'}}>
            <div>
              <p className="text-sm font-medium">暗色模式</p>
              <p className="text-xs text-faint mt-0.5">护眼省电</p>
            </div>
            <button onClick={toggleDark} className={`toggle-track ${darkMode?'on':''}`}>
              <span className="toggle-thumb" />
            </button>
          </div>

        </div>
      </div>

      <div className="px-4 pb-8 text-center">
        <button onClick={()=>{if(confirm('清空所有数据？此操作不可撤销。')){reset();navigate('/');}}}
          className="text-sm text-red-400 hover:text-red-500 transition-colors">
          重置所有数据
        </button>
      </div>
      <p className="pb-20 text-center text-[11px]" style={{color:'var(--ink-faint)'}}>青心日记 v2 · AI生成内容仅供参考</p>
      <div className="pb-4 text-center">
        <button onClick={() => navigate('/teacher')}
          className="text-[11px] opacity-30 hover:opacity-60 transition-opacity"
          style={{color:'var(--ink-soft)'}}>
          教师入口
        </button>
      </div>

      <BottomNav />
    </div>
  );
}
