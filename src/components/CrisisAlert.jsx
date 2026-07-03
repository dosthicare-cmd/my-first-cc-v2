const L = { L0: 'L0', L1: 'L1', L2: 'L2', L3: 'L3' };

const HOTLINES = [
  { label: '全国心理援助热线', tel: '400-161-9995' },
  { label: '希望24热线', tel: '400-161-9995' },
  { label: '青少年服务台', tel: '12355' },
];

function CrisisBanner({ children, className = '' }) {
  return (
    <div className={`px-4 py-3 text-sm leading-relaxed ${className}`}>
      {children}
    </div>
  );
}

export default function CrisisAlert({ result, onDismiss }) {
  if (!result) return null;

  const { risk_level, signal_types, excerpt } = result;
  if (risk_level === L.L0) return null;

  if (risk_level === L.L3) {
    return (
      <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm p-4">
        <div className="w-full max-w-md rounded-2xl bg-white dark:bg-neutral-900 shadow-2xl overflow-hidden animate-in">
          {/* Red header */}
          <div className="bg-red-600 px-5 py-4 text-white">
            <p className="text-lg font-bold">请先停一下</p>
            <p className="mt-1 text-sm text-red-100">我们注意到你写的内容，有些担心你</p>
          </div>

          {/* Body */}
          <div className="px-5 py-4 space-y-4">
            {excerpt && (
              <div className="rounded-lg bg-red-50 dark:bg-red-950/30 px-3 py-2 text-sm text-red-700 dark:text-red-300">
                "{excerpt}"
              </div>
            )}

            <p className="text-sm text-neutral-600 dark:text-neutral-300">
              你不是一个人。这些感受是真实的，但你不必独自面对。下面这些电话是免费的、保密的，24小时都有人接听：
            </p>

            <div className="space-y-2">
              {HOTLINES.map(h => (
                <a
                  key={h.tel}
                  href={`tel:${h.tel}`}
                  className="flex items-center justify-between rounded-xl border-2 border-red-200 dark:border-red-800 px-4 py-3 hover:bg-red-50 dark:hover:bg-red-950/30 transition active:scale-[0.98]"
                >
                  <span className="font-bold text-red-700 dark:text-red-300">{h.label}</span>
                  <span className="text-lg font-mono text-red-600 dark:text-red-400">{h.tel}</span>
                </a>
              ))}
            </div>

            <p className="text-xs text-neutral-400">
              你的帖子会正常发出，AI 粉丝们也会在。只是我们想让你知道——有人在乎。
            </p>
          </div>

          {/* Footer */}
          <div className="border-t border-neutral-200 dark:border-neutral-800 px-5 py-3 flex gap-3">
            <button
              onClick={onDismiss}
              className="flex-1 rounded-full bg-red-600 hover:bg-red-700 px-6 py-2.5 text-sm font-bold text-white transition"
            >
              我知道了，继续
            </button>
          </div>
          <p className="pb-4 text-center text-[11px] text-neutral-400">
            AI 判断可能存在风险（{risk_level}），仅供参考
          </p>
        </div>
      </div>
    );
  }

  if (risk_level === L.L2) {
    const nssi = signal_types?.includes('self_harm_nssi');
    return (
      <CrisisBanner className="border-b border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/30">
        <div className="flex items-start gap-3">
          <span className="text-xl mt-0.5">🛡️</span>
          <div className="flex-1 min-w-0">
            <p className="font-medium text-amber-800 dark:text-amber-200">
              {nssi ? '伤害自己不是唯一的出口' : '你不是一个人'}
            </p>
            <p className="mt-1 text-amber-700 dark:text-amber-300">
              {nssi
                ? '有时候身体的痛是为了盖过心里的痛。但还有别的方式——试试和信任的人聊聊，或者打一个电话。'
                : '有些话说出来会好受一些。试试和信任的人聊聊，或者打一个电话。'}
            </p>
            {excerpt && (
              <p className="mt-1 text-xs text-amber-500 italic">"{excerpt}"</p>
            )}
            <div className="mt-2 flex flex-wrap gap-2">
              {HOTLINES.slice(0, 2).map(h => (
                <a
                  key={h.tel}
                  href={`tel:${h.tel}`}
                  className="rounded-full border border-amber-300 dark:border-amber-700 px-3 py-1 text-xs font-medium text-amber-700 dark:text-amber-300 hover:bg-amber-100 dark:hover:bg-amber-950/50 transition"
                >
                  📞 {h.label}: {h.tel}
                </a>
              ))}
            </div>
          </div>
          <button onClick={onDismiss} className="text-amber-400 hover:text-amber-600 text-lg leading-none">&times;</button>
        </div>
      </CrisisBanner>
    );
  }

  // L1 — subtle
  return (
    <CrisisBanner className="border-b border-blue-100 dark:border-blue-900 bg-blue-50/60 dark:bg-blue-950/20">
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs text-blue-600 dark:text-blue-400">
          我们注意到你最近情绪不太好 · 有需要可以随时找 AI 粉丝聊聊
          {excerpt && <span className="text-blue-400 dark:text-blue-500"> — "{excerpt.slice(0, 20)}{excerpt.length > 20 ? '...' : ''}"</span>}
        </p>
        <button onClick={onDismiss} className="text-blue-400 hover:text-blue-600 text-sm flex-shrink-0">&times;</button>
      </div>
    </CrisisBanner>
  );
}
