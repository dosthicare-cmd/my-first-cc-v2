/** 回复生成服务 · v3 */
import { buildPrompt, buildCrossTalkPrompt } from '../utils/promptBuilder';
import { getFan } from '../data/fans';

const FALLBACKS = {
  'always-you':'你不是一个人在面对这些。','warm-hug':'我在这里，你慢慢说。',
  'cheer-squad':'你已经很勇敢了，真的。','joker':'活着就行，地球还没炸。',
  'calm-analysis':'事情拆开看，会清楚很多。','peer-vent':'我懂，这种时候就是很难受。',
  'doom-squad':'确实很糟，但我陪着你。','hard-truth':'难受就难受吧，不骗自己也是第一步。',
  'psy-edu':'你的感受很正常。需要时 12355 随时可以打。',
  default:'看到了，我在认真听。',
};

/**
 * 获取AI粉丝回复
 */
export async function fetchReply({ fanId, postContent, previousReplies = [], mode = 'reply' }) {
  const fan = getFan(fanId);
  const isDeepTalk = mode === 'deeptalk';

  try {
    const prompt = buildPrompt(fanId, { previousReplies, isDeepTalk });
    const res = await fetch('/api/reply', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        traitName: fan?.name,
        systemPrompt: prompt,
        postContent,
        temperature: fan?.persona?.temperature || 0.85,
      }),
    });
    const d = await res.json();
    if (res.ok && d.text?.trim()) return { text: d.text.trim(), source: 'llm' };
    throw new Error(d.error || 'api');
  } catch {
    return { text: FALLBACKS[fanId] || FALLBACKS.default, source: 'fallback' };
  }
}

export async function fetchCrossTalk({ replyingFanId, targetFanId, postContent, targetReplyText }) {
  const fan = getFan(replyingFanId);
  try {
    const prompt = buildCrossTalkPrompt(replyingFanId, targetFanId, postContent, targetReplyText);
    const res = await fetch('/api/reply', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        traitName: fan?.name,
        systemPrompt: prompt,
        postContent: `用户说：「${postContent.slice(0, 150)}」。请以「${fan?.name}」的身份，@${getFan(targetFanId)?.name} 回复。`,
        temperature: fan?.persona?.temperature || 0.85,
      }),
    });
    const d = await res.json();
    if (res.ok && d.text?.trim()) return d.text.trim();
    throw new Error('api');
  } catch { return null; }
}
