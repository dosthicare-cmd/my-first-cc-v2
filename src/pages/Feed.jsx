import { useNavigate } from 'react-router-dom';
import BottomNav from '../components/BottomNav';
import Mascot from '../components/Mascot';
import PostCard from '../components/PostCard';
import { IconButton, UserBubble } from '../components/SoftIcon';
import { useApp } from '../store/AppContext';

const TOPICS = [
  '今天发生了什么？',
  '有什么让你开心的事？',
  '最近在烦恼什么？',
  '随便写点什么',
];

export default function Feed() {
  const navigate = useNavigate();
  const { posts, profile } = useApp();

  return (
    <div className="min-h-dvh page-bg pb-16 page-enter">
      <header className="page-header">
        <div className="flex items-center justify-between px-4 py-3">
          <UserBubble emoji={profile.avatarEmoji} size={36} onClick={() => navigate('/me')} />
          <h1 className="doc-page-title">过往记录</h1>
          <IconButton icon="bell" onClick={() => navigate('/notifications')} label="通知" />
        </div>
      </header>

      {posts.length === 0 ? (
        <div className="empty-state px-6">
          <Mascot size={80} glow className="mb-6" />
          <p className="empty-state-title">还没有碎碎念</p>
          <p className="empty-state-desc">写下第一条，AI 粉丝会第一时间回应你</p>

          <div className="flex flex-wrap justify-center gap-2 mt-8 mb-8">
            {TOPICS.map((t, i) => (
              <button key={i} onClick={() => navigate('/write')} className="prompt-bubble">
                {t}
              </button>
            ))}
          </div>

          <button onClick={() => navigate('/write')} className="publish-btn">
            开始书写
          </button>
        </div>
      ) : (
        <div className="pt-2">
          <p className="doc-section-label px-6 py-3">共 {posts.length} 篇</p>
          {posts.map(p => <PostCard key={p.id} post={p} profile={profile} />)}
        </div>
      )}

      <BottomNav />
    </div>
  );
}
