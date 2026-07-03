import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DocumentFrame from '../components/DocumentFrame';
import Mascot from '../components/Mascot';
import PaperDecor from '../components/PaperDecor';
import { useApp } from '../store/AppContext';

export default function Welcome() {
  const navigate = useNavigate();
  const { login, onboardingDone } = useApp();
  const [entering, setEntering] = useState(false);

  const enter = () => {
    setEntering(true);
    login();
    setTimeout(() => navigate(onboardingDone ? '/write' : '/pick'), 500);
  };

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center page-bg px-6 text-center page-enter relative overflow-hidden">
      <PaperDecor variant="welcome" />

      <div className="relative z-10 w-full max-w-sm animate-in">
        <DocumentFrame label="I">
          <div className="flex flex-col items-center pt-2 pb-1">
            <Mascot size={96} glow className="mb-5" />

            <h1 className="font-doc text-2xl" style={{ color: 'var(--ink)' }}>
              青心日记
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-faint">
              一片安静的角落，有人听你说话
            </p>
            <p className="mt-1 text-sm text-faint" style={{ opacity: 0.7 }}>
              AI 粉丝用不同的声音回应你
            </p>
          </div>
        </DocumentFrame>

        <button
          onClick={enter}
          disabled={entering}
          className="mt-10 w-full btn-primary py-4 animate-in"
          style={{ animationDelay: '0.4s' }}
        >
          {entering ? '...' : '轻轻推门'}
        </button>

        <p className="mt-8 text-xs text-faint animate-in" style={{ animationDelay: '0.55s', opacity: 0.45 }}>
          演示版 · 数据仅存本机
        </p>
      </div>
    </div>
  );
}
