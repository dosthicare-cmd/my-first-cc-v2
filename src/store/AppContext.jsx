import { createContext, useContext, useEffect, useState } from 'react';
import { RECOMMENDED } from '../data/fans';

const KEY = 'qingxin-v2';
const defaultProfile = { nickname:'小树', handle:'xiaoshu', bio:'普通小孩，爱碎碎念', avatarEmoji:'🌊' };
const defaults = {
  loggedIn: false, onboardingDone: false, myFanIds: [],
  posts: [], profile: defaultProfile,
  darkMode: false, crisisLog: [], notifications: [],
};

function load() {
  try {
    const r = localStorage.getItem(KEY);
    return r ? { ...defaults, ...JSON.parse(r), profile: { ...defaultProfile, ...JSON.parse(r).profile } } : null;
  } catch { return null; }
}
function save(s) { localStorage.setItem(KEY, JSON.stringify(s)); }

const Ctx = createContext(null);

export function AppProvider({ children }) {
  const [s, setS] = useState(() => load() || defaults);
  useEffect(() => { save(s); }, [s]);

  const login = () => setS(p => ({ ...p, loggedIn: true }));
  const onboard = (ids) => setS(p => ({ ...p, onboardingDone: true, myFanIds: ids }));
  const skipOnboard = () => onboard([...RECOMMENDED]);
  const setFans = (ids) => setS(p => ({ ...p, myFanIds: ids }));
  const toggleDark = () => setS(p => ({ ...p, darkMode: !p.darkMode }));
  const updateProfile = (pr) => setS(p => ({ ...p, profile: { ...p.profile, ...pr } }));

  const addPost = ({ content, audienceFanIds }) => {
    const post = {
      id: 'p' + Date.now(), content, audienceFanIds,
      replies: [], replyPhase: 0, createdAt: new Date().toISOString(),
    };
    setS(p => ({ ...p, posts: [post, ...p.posts] }));
    return post.id;
  };

  const appendReply = (postId, reply) => {
    setS(p => ({
      ...p,
      posts: p.posts.map(pp => {
        if (pp.id !== postId) return pp;
        return { ...pp, replies: [...pp.replies, reply] };
      }),
    }));
  };

  const toggleLike = (postId, replyId) => {
    setS(p => ({
      ...p,
      posts: p.posts.map(pp => {
        if (pp.id !== postId) return pp;
        return {
          ...pp,
          replies: pp.replies.map(r =>
            r.id === replyId ? { ...r, liked: !r.liked } : r
          ),
        };
      }),
    }));
  };

  const setFeedback = (postId, replyId, fb) => {
    setS(p => ({
      ...p,
      posts: p.posts.map(pp => {
        if (pp.id !== postId) return pp;
        return {
          ...pp,
          replies: pp.replies.map(r =>
            r.id === replyId ? { ...r, feedback: fb } : r
          ),
        };
      }),
    }));
  };

  const regenReply = (postId, replyId) => {
    setS(p => ({
      ...p,
      posts: p.posts.map(pp => {
        if (pp.id !== postId) return pp;
        return {
          ...pp,
          replies: pp.replies.map(r =>
            r.id === replyId ? { ...r, text: '🔄 重新生成中...', regened: (r.regened || 0) + 1 } : r
          ),
        };
      }),
    }));
  };

  /** 获取所有收藏（点赞过的AI回复）*/
  const getLikedReplies = () => {
    return s.posts.flatMap(p =>
      p.replies
        .filter(r => r.liked)
        .map(r => ({ ...r, postId: p.id, postContent: p.content }))
    ).sort((a, b) => new Date(b.arrivedAt || 0) - new Date(a.arrivedAt || 0));
  };

  const addCrisisLog = (e) => {
    setS(p => ({
      ...p,
      crisisLog: [{ ...e, id: 'c' + Date.now(), ts: new Date().toISOString() }, ...p.crisisLog].slice(0, 50),
    }));
  };

  const addNotification = (n) => {
    setS(p => ({
      ...p,
      notifications: [{ ...n, id: 'n' + Date.now(), ts: new Date().toISOString(), read: false }, ...p.notifications].slice(0, 100),
    }));
  };

  const markNotifsRead = () => {
    setS(p => ({ ...p, notifications: p.notifications.map(n => ({ ...n, read: true })) }));
  };

  const deletePost = (id) => {
    setS(p => ({ ...p, posts: p.posts.filter(pp => pp.id !== id) }));
  };

  const reset = () => { localStorage.removeItem(KEY); setS(defaults); };

  return (
    <Ctx.Provider value={{
      ...s, login, onboard, skipOnboard, setFans, toggleDark, updateProfile,
      addPost, appendReply, toggleLike, setFeedback,
      regenReply, getLikedReplies,
      addCrisisLog, addNotification, markNotifsRead, deletePost, reset,
    }}>
      {children}
    </Ctx.Provider>
  );
}

export function useApp() {
  const c = useContext(Ctx);
  if (!c) throw new Error('useApp');
  return c;
}
