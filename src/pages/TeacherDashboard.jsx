import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { IconButton } from '../components/SoftIcon';
import { useApp } from '../store/AppContext';

const RISK_CONFIG = {
  L3: { label: '高风险', color: '#dc2626', bg: '#fef2f2', border: '#fecaca', desc: '需立即关注' },
  L2: { label: '中风险', color: '#d97706', bg: '#fffbeb', border: '#fde68a', desc: '建议跟进' },
  L1: { label: '低风险', color: '#2563eb', bg: '#eff6ff', border: '#bfdbfe', desc: '持续观察' },
};

const SIGNAL_LABELS = {
  self_harm_suicide: '自伤/自杀倾向',
  self_harm_nssi: '非自杀性自伤',
  violence_others: '暴力伤人风险',
  severe_depression: '严重抑郁情绪',
  hopelessness: '无望感',
  worthlessness: '无价值感',
  crisis_urgency: '紧急危机',
  other: '其他风险信号',
};

function relTime(iso) {
  const m = Math.floor((Date.now() - new Date(iso).getTime()) / 60000);
  if (m < 1) return '刚刚'; if (m < 60) return `${m}分钟前`; if (m < 1440) return `${Math.floor(m/60)}小时前`;
  return `${Math.floor(m/1440)}天前`;
}

const DEMO_DATA = [
  {
    id: 'demo-1', riskLevel: 'L3', ts: new Date(Date.now() - 3600000).toISOString(),
    excerpt: '有时候照镜子就在想，我真的适合活着吗……',
    postContent: '有时候照镜子就在想，我真的适合活着吗。不是想死，就是觉得活着好累。周围所有人好像都知道自己在干嘛，就我每天都在演。演一个正常人。',
    signalTypes: ['self_harm_suicide', 'severe_depression', 'hopelessness'],
  },
  {
    id: 'demo-2', riskLevel: 'L2', ts: new Date(Date.now() - 7200000).toISOString(),
    excerpt: '第三次模考又退了20名，为什么越努力越差……',
    postContent: '第三次模考又退了20名。我每天早上5:30起来背书，晚上刷题到12点，为什么越努力越差。我妈说尽力就好但是她的眼神不是这么说的。我真的好累。',
    signalTypes: ['hopelessness', 'worthlessness'],
  },
  {
    id: 'demo-3', riskLevel: 'L1', ts: new Date(Date.now() - 86400000).toISOString(),
    excerpt: '今天生日，除了我妈没一个人记得……',
    postContent: '今天生日，除了我妈没一个人记得。最好的朋友也忘了。也不是生气，就是觉得……可能我在别人心里真的没那么重要吧。',
    signalTypes: ['worthlessness'],
  },
];

export default function TeacherDashboard() {
  const navigate = useNavigate();
  const { crisisLog } = useApp();
  const [expanded, setExpanded] = useState(new Set());
  const [smsPhone, setSmsPhone] = useState('');
  const [smsSaved, setSmsSaved] = useState(false);

  const displayLog = crisisLog.length > 0 ? crisisLog : DEMO_DATA;

  const toggleExpand = (id) => {
    setExpanded(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const saveSms = () => {
    if (smsPhone.trim()) {
      localStorage.setItem('teacher-sms-phone', smsPhone.trim());
      setSmsSaved(true);
      setTimeout(() => setSmsSaved(false), 2000);
    }
  };

  // Load saved SMS phone
  useState(() => {
    const saved = localStorage.getItem('teacher-sms-phone');
    if (saved) setSmsPhone(saved);
  });

  // Stats
  const l3Count = displayLog.filter(e => e.riskLevel === 'L3').length;
  const l2Count = displayLog.filter(e => e.riskLevel === 'L2').length;
  const l1Count = displayLog.filter(e => e.riskLevel === 'L1').length;

  return (
    <div className="min-h-dvh page-bg pb-20 page-enter">
      {/* Header */}
      <header className="page-header">
        <div className="flex items-center gap-3 px-5 py-3">
          <IconButton icon="back" onClick={() => navigate(-1)} label="返回" />
          <h1 className="text-lg font-medium" style={{color:'var(--ink)'}}>预警面板</h1>
          <span className="text-xs ml-auto px-2 py-1 rounded-full" style={{background:'var(--accent-wash)', color:'var(--accent)'}}>
            教师端
          </span>
        </div>
      </header>

      {/* 统计概览 */}
      <div className="px-5 py-4">
        <div className="grid grid-cols-3 gap-3">
          {[
            { count: l3Count, config: RISK_CONFIG.L3 },
            { count: l2Count, config: RISK_CONFIG.L2 },
            { count: l1Count, config: RISK_CONFIG.L1 },
          ].map(({ count, config }) => (
            <div key={config.label} className="card p-4 text-center"
              style={{borderLeft:`3px solid ${config.color}`}}>
              <p className="text-2xl font-medium" style={{color:config.color}}>{count}</p>
              <p className="text-xs mt-1" style={{color:'var(--ink-soft)'}}>{config.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* 预警列表 */}
      <div className="px-5 pb-4">
        <h2 className="text-sm font-medium mb-3" style={{color:'var(--ink-soft)'}}>
          预警记录 · {displayLog.length} 条
        </h2>

        {displayLog.length === 0 ? (
          <div className="card p-8 text-center">
            <p className="text-4xl mb-3">🌿</p>
            <p className="text-sm" style={{color:'var(--ink-soft)'}}>暂无预警记录</p>
            <p className="text-xs mt-1" style={{color:'var(--ink-faint)'}}>当学生发布高风险内容时，这里会出现预警</p>
          </div>
        ) : (
          <div className="space-y-3">
            {displayLog.map(e => {
              const config = RISK_CONFIG[e.riskLevel] || RISK_CONFIG.L1;
              const isOpen = expanded.has(e.id);
              return (
                <div key={e.id} className="card overflow-hidden"
                  style={{borderLeft:`3px solid ${config.color}`}}>
                  {/* Summary row */}
                  <button
                    onClick={() => toggleExpand(e.id)}
                    className="w-full px-4 py-3.5 text-left flex items-start gap-3"
                  >
                    <span className="text-xs font-medium px-2 py-0.5 rounded-full shrink-0 mt-0.5"
                      style={{background:config.bg, color:config.color, border:`1px solid ${config.border}`}}>
                      {config.label}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm line-clamp-1" style={{color:'var(--ink)'}}>
                        {e.excerpt || e.postContent?.slice(0, 60) || '(无内容)'}
                      </p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-xs" style={{color:'var(--ink-faint)'}}>
                          {relTime(e.ts)}
                        </span>
                        {e.signalTypes?.length > 0 && (
                          <span className="text-xs" style={{color:config.color}}>
                            {e.signalTypes.map(s => SIGNAL_LABELS[s] || s).join(' · ')}
                          </span>
                        )}
                      </div>
                    </div>
                    <span className="text-sm shrink-0" style={{color:'var(--ink-faint)'}}>
                      {isOpen ? '▲' : '▼'}
                    </span>
                  </button>

                  {/* Expanded detail */}
                  {isOpen && (
                    <div className="px-4 pb-4" style={{borderTop:'0.5px solid var(--membrane)'}}>
                      <div className="pt-3 space-y-2">
                        {/* Full content */}
                        {e.postContent && (
                          <div>
                            <p className="text-xs font-medium mb-1" style={{color:'var(--ink-soft)'}}>帖子全文</p>
                            <p className="text-sm leading-relaxed p-3 rounded-lg"
                              style={{background:'var(--accent-wash)', color:'var(--ink)', whiteSpace:'pre-wrap'}}>
                              {e.postContent}
                            </p>
                          </div>
                        )}

                        {/* Risk details */}
                        <div className="flex flex-wrap gap-1.5">
                          <span className="text-xs px-2 py-0.5 rounded" style={{background:config.bg, color:config.color}}>
                            等级: {e.riskLevel}
                          </span>
                          {e.signalTypes?.map(s => (
                            <span key={s} className="text-xs px-2 py-0.5 rounded"
                              style={{background:'var(--accent-wash)', color:'var(--ink-soft)'}}>
                              {SIGNAL_LABELS[s] || s}
                            </span>
                          ))}
                          <span className="text-xs px-2 py-0.5 rounded"
                            style={{background:'var(--accent-wash)', color:'var(--ink-faint)'}}>
                            {new Date(e.ts).toLocaleString('zh-CN')}
                          </span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 短信通知配置 */}
      <div className="px-5 pb-8">
        <h2 className="text-sm font-medium mb-3" style={{color:'var(--ink-soft)'}}>短信通知</h2>
        <div className="card p-4">
          <p className="text-xs mb-3" style={{color:'var(--ink-faint)'}}>
            配置后，高风险(L3)预警将通过短信发送到此号码
          </p>
          <div className="flex gap-2">
            <input
              type="tel"
              value={smsPhone}
              onChange={e => setSmsPhone(e.target.value)}
              placeholder="输入手机号"
              className="flex-1 px-4 py-2.5 rounded-xl text-sm outline-none"
              style={{
                background:'var(--accent-wash)',
                border:'1px solid var(--membrane-visible)',
                color:'var(--ink)',
              }}
            />
            <button
              onClick={saveSms}
              className="px-5 py-2.5 rounded-xl text-sm font-medium text-white transition-all active:scale-95"
              style={{background:smsSaved?'#4ade80':'var(--accent)'}}
            >
              {smsSaved ? '已保存 ✓' : '保存'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
