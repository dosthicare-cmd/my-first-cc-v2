import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import BottomNav from '../components/BottomNav';
import CrisisAlert from '../components/CrisisAlert';
import Mascot from '../components/Mascot';
import PaperDecor from '../components/PaperDecor';
import { IconButton, UserBubble } from '../components/SoftIcon';
import { FANS } from '../data/fans';
import { useApp } from '../store/AppContext';

const GREETINGS = [
  { range: [5, 12], text: '早上好' },
  { range: [12, 18], text: '下午好' },
  { range: [18, 22], text: '晚上好' },
  { range: [22, 24], text: '夜深了' },
  { range: [0, 5], text: '夜深了' },
];

const PROMPTS = [
  '今天发生了什么？',
  '有什么想说的吗？',
  '有什么让你开心或不开心的事？',
  '如果今天是一部电影，叫什么名字？',
  '给自己写一句话吧',
  '脑子里在想什么？随便写写',
  '最近有什么让你特别在意的事？',
  '不用想太多，写就是了',
];

function getGreeting() {
  const h = new Date().getHours();
  return GREETINGS.find(g => h >= g.range[0] && h < g.range[1]) || GREETINGS[0];
}

export default function Write() {
  const navigate = useNavigate();
  const { posts, profile, myFanIds, addPost, addCrisisLog } = useApp();
  const [text, setText] = useState('');
  const [publishing, setPublishing] = useState(false);
  const [crisisResult, setCrisisResult] = useState(null);
  const [audienceIds, setAudienceIds] = useState([...myFanIds]);
  const [showAudience, setShowAudience] = useState(false);

  const greeting = useMemo(() => getGreeting(), []);
  const [prompt] = useState(() => PROMPTS[Math.floor(Math.random() * PROMPTS.length)]);
  const myFans = FANS.filter(f => myFanIds.includes(f.id));
  const audienceFans = FANS.filter(f => audienceIds.includes(f.id));

  const toggleAudience = (id) => {
    setAudienceIds(prev => {
      if (prev.includes(id)) {
        if (prev.length <= 1) return prev;
        return prev.filter(x => x !== id);
      }
      return [...prev, id];
    });
  };

  const publish = async () => {
    if (!text.trim()) return;
    setPublishing(true);
    const content = text.trim();

    const recentHistory = posts.slice(0, 10).map(p => ({
      content: p.content, createdAt: p.createdAt,
    }));

    try {
      const res = await fetch('/api/crisis-check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content, history: recentHistory }),
      });
      const crisis = await res.json();
      if (crisis.risk_level !== 'L0') {
        setCrisisResult(crisis);
        addCrisisLog({
          riskLevel: crisis.risk_level,
          excerpt: crisis.excerpt || content.slice(0, 40),
          signalTypes: crisis.signal_types,
          postContent: content,
        });
      }
    } catch { /* crisis check is best-effort */ }

    const id = addPost({ content, audienceFanIds: audienceIds });
    setText('');
    setPublishing(false);
    setTimeout(() => navigate(`/post/${id}`), 100);
  };

  return (
    <div className="flex min-h-dvh flex-col page-bg pb-20 page-enter relative">
      <PaperDecor />

      <header className="flex items-center justify-between px-5 py-3 relative z-10">
        <UserBubble emoji={profile.avatarEmoji} size={36} onClick={() => navigate('/me')} />
        <span className="doc-section-label">书写</span>
        <IconButton icon="bell" onClick={() => navigate('/notifications')} label="通知" />
      </header>

      <CrisisAlert result={crisisResult} onDismiss={() => setCrisisResult(null)} />

      {/* 问候区 — 文档页头风格 */}
      <div className="px-5 pt-2 pb-4 animate-in relative z-10">
        <div className="flex items-start gap-4">
          <Mascot size={48} glow pulse className="flex-shrink-0 mt-0.5" />
          <div className="flex-1 min-w-0">
            <p className="doc-section-label mb-1">今日一页</p>
            <h2 className="text-xl write-greeting">
              {greeting.text}，{profile.nickname}
            </h2>
            <p className="mt-2 text-sm text-faint leading-relaxed">
              想说点什么都可以，这里很安全
            </p>
          </div>
        </div>
      </div>

      {/* 书写区 */}
      <div className="px-4 flex-1 flex flex-col animate-in relative z-10" style={{ animationDelay: '0.15s' }}>
        <div className="write-card-visible flex-1 flex flex-col p-5 min-h-[200px]">
          <textarea
            value={text}
            onChange={e => setText(e.target.value)}
            placeholder={prompt + '...'}
            autoFocus
            className="write-textarea flex-1 w-full resize-none bg-transparent outline-none placeholder:select-none"
          />
        </div>

        {/* 提示词 */}
        <div className="flex flex-wrap gap-2 mt-4">
          {PROMPTS.slice(0, 4).map((p, i) => (
            <button key={i} onClick={() => setText(p + '，')} className="prompt-bubble">
              {p}
            </button>
          ))}
        </div>

        {/* 底部操作栏 */}
        <div className="flex items-center justify-between py-4">
          <div className="flex items-center gap-2">
            <button onClick={() => setShowAudience(true)} className="fan-presence">
              {audienceFans.slice(0, 4).map(f => (
                <span key={f.id} className="fan-presence-avatar" style={{ background: f.color + '20' }}>
                  {f.emoji}
                </span>
              ))}
              {audienceFans.length > 4 && (
                <span className="text-xs ml-0.5 text-faint">+{audienceFans.length - 4}</span>
              )}
              <span className="text-xs ml-1 mr-1 text-faint">▾</span>
            </button>
            {text.length > 0 && (
              <span className="text-xs text-faint">{text.length} 字</span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button onClick={() => navigate('/feed')} className="btn-ghost text-sm">
              记录
            </button>
            <button
              onClick={publish}
              disabled={!text.trim() || publishing}
              className="publish-btn"
            >
              {publishing ? '...' : '发布'}
            </button>
          </div>
        </div>
      </div>

      {showAudience && (
        <div className="fixed inset-0 z-50 flex items-end justify-center" onClick={() => setShowAudience(false)}>
          <div className="fixed inset-0 bg-black/25" />
          <div
            className="relative w-full max-w-[600px] rounded-t-2xl sheet-enter max-h-[70vh] flex flex-col page-bg"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-4" style={{ borderBottom: '0.5px solid var(--membrane)' }}>
              <h3 className="font-doc text-lg">分享给谁看？</h3>
              <button onClick={() => setShowAudience(false)} className="text-sm font-medium" style={{ color: 'var(--accent)' }}>完成</button>
            </div>
            <p className="px-5 py-2 text-sm text-faint">选中的粉丝会看到这条帖子</p>
            <div className="flex-1 overflow-y-auto px-5 py-3">
              <div className="flex flex-wrap gap-2">
                {myFans.map(f => {
                  const on = audienceIds.includes(f.id);
                  return (
                    <button key={f.id} onClick={() => toggleAudience(f.id)} className={`chip ${on ? 'selected' : ''}`}>
                      {f.emoji} {f.name}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      <BottomNav />
    </div>
  );
}
