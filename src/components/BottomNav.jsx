import { useLocation, useNavigate } from 'react-router-dom';
import Mascot from './Mascot';
import { SoftIcon } from './SoftIcon';
import { useApp } from '../store/AppContext';

const TABS = [
  { path: '/feed', label: '记录', icon: 'journal' },
  { path: '/notifications', label: '通知', icon: 'bell', badgeKey: 'notifications' },
  { path: '/write', label: '书写', isPrimary: true },
  { path: '/fans', label: '粉丝', icon: 'people' },
  { path: '/me', label: '我', icon: 'user' },
];

export default function BottomNav() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { notifications } = useApp();
  const unread = notifications.filter(n => !n.read).length;

  const isActive = (path) => {
    if (path === '/feed') return pathname === '/feed' || pathname.startsWith('/post/');
    if (path === '/write') return pathname === '/write';
    return pathname === path;
  };

  return (
    <nav className="bottom-nav safe-bottom">
      <div className="mx-auto flex max-w-[600px] items-center justify-around h-[58px]">
        {TABS.map(tab => {
          const active = isActive(tab.path);
          return (
            <button
              key={tab.path}
              onClick={() => navigate(tab.path)}
              className="relative flex flex-col items-center justify-center gap-1 flex-1 h-full transition-all"
            >
              {tab.isPrimary ? (
                <span className="bottom-nav-primary">
                  <Mascot size={36} glow pulse={false} />
                </span>
              ) : (
                <>
                  <SoftIcon
                    name={tab.icon}
                    size={18}
                    strokeWidth={1.4}
                    className={active ? 'opacity-100' : ''}
                    style={{ opacity: active ? 0.85 : 0.4 }}
                  />
                  <span
                    className="text-[10px] font-doc transition-all duration-700"
                    style={{
                      color: active ? 'var(--accent)' : 'var(--ink-faint)',
                      opacity: active ? 0.9 : 0.45,
                    }}
                  >
                    {tab.label}
                  </span>
                </>
              )}
              {tab.badgeKey === 'notifications' && unread > 0 && (
                <span className="notif-badge">{unread > 9 ? '9+' : unread}</span>
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
