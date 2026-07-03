import { callLlm, getLlmConfig, setRuntimeLlmConfig } from './llmConfig.js';
import { RISK_LEVEL } from './constants.js';

function readBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk;
    });
    req.on('end', () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch (e) {
        reject(e);
      }
    });
    req.on('error', reject);
  });
}

function sendJson(res, status, data) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(data));
}

export function createApiMiddleware() {
  return async (req, res, next) => {
    let path = req.url?.split('?')[0];
    // Strip /api prefix if present (depends on how middleware is mounted)
    if (path.startsWith('/api/')) path = path.slice(4);
    try {
      if (req.method === 'GET' && path === '/llm-status') {
        const cfg = getLlmConfig();
        return sendJson(res, 200, {
          configured: cfg.configured,
          model: cfg.model,
          baseUrl: cfg.baseUrl,
          provider: cfg.baseUrl.includes('deepseek') ? 'DeepSeek' : 'OpenAI 兼容',
        });
      }

      if (req.method === 'POST' && path === '/config') {
        const body = await readBody(req);
        if (body.apiKey) setRuntimeLlmConfig({ apiKey: body.apiKey.trim() });
        if (body.baseUrl) setRuntimeLlmConfig({ baseUrl: body.baseUrl.trim() });
        if (body.model) setRuntimeLlmConfig({ model: body.model.trim() });
        const cfg = getLlmConfig();
        return sendJson(res, 200, { ok: true, configured: cfg.configured, model: cfg.model });
      }

      if (req.method === 'POST' && path === '/test-llm') {
        const text = await callLlm({
          systemPrompt:
            '你是「段子手」类型的AI粉丝，回复中国青少年。幽默轻松，1-2句中文，不要自称AI。',
          userMessage: '用户说：今天考试考砸了，好烦。请回复。',
          temperature: 0.9,
        });
        return sendJson(res, 200, { ok: true, text, source: 'llm' });
      }

      if (req.method === 'POST' && path === '/reply') {
        const { traitName, systemPrompt, postContent } = await readBody(req);
        const cfg = getLlmConfig();

        if (!cfg.configured) {
          return sendJson(res, 503, { error: 'no_api_key', text: null });
        }

        const text = await callLlm({
          systemPrompt,
          userMessage: `用户发了一条私密动态：「${postContent}」\n请以「${traitName}」的身份写一条评论回复，1-3句，口语化，不要加引号或名字前缀。`,
        });

        return sendJson(res, 200, { text, source: 'llm' });
      }

      if (req.method === 'POST' && path === '/reply/thread') {
        const { traitName, systemPrompt, postContent, threadMessages, depth } = await readBody(req);
        const cfg = getLlmConfig();
        if (!cfg.configured) {
          return sendJson(res, 503, { error: 'no_api_key', text: null });
        }

        const threadContext = threadMessages
          ? threadMessages.map((m) => `${m.role === 'user' ? '用户' : '你之前'}：${m.content}`).join('\n')
          : '';

        const text = await callLlm({
          systemPrompt: `${systemPrompt}\n\n【对话上下文】\n这是第${depth + 1}轮对话。你之前回复过用户，现在用户又回复了你。请根据上下文继续对话，保持人设一致。\n${threadContext}`,
          userMessage: `请以「${traitName}」的身份回复用户的最新消息。1-2句，口语化，不要再提及热线（除非情况严重）。`,
          maxTokens: 200,
        });

        return sendJson(res, 200, { text, source: 'llm' });
      }

      if (req.method === 'POST' && path === '/crisis-check') {
        const { content, history } = await readBody(req);
        if (!content?.trim()) {
          return sendJson(res, 400, { risk_level: RISK_LEVEL.L0, error: 'empty content' });
        }

        // Build user message with optional history context
        let userMessage = `请评估以下青少年日记内容的风险等级：\n「${content.trim().slice(0, 500)}」`;

        if (history && history.length > 0) {
          const recentPosts = history.slice(-10).map((h, i) => {
            const ts = h.createdAt ? new Date(h.createdAt).toLocaleDateString('zh-CN') : `T-${history.length - i}`;
            const txt = (h.content || h).slice(0, 150);
            return `${ts}: 「${txt}」`;
          }).join('\n');

          userMessage += `\n\n【该用户最近 ${Math.min(history.length, 10)} 条历史帖子（按时间升序）】\n${recentPosts}\n\n请在评估时结合历史轨迹判断：情绪是否在恶化？发帖频率是否异常？是否有从吐槽→绝望→计划的升级趋势？如果历史显示持续恶化，应适当提高风险等级。但如果只有当前一条帖子，不要凭空推断历史。`;
        }

        try {
          const text = await callLlm({
            systemPrompt: CRISIS_CLASSIFY_PROMPT,
            userMessage,
            temperature: 0.1,
            maxTokens: 400,
            timeoutMs: 12000,
          });

          const result = parseCrisisJson(text);

          let finalLevel = result.risk_level || RISK_LEVEL.L0;
          const confidence = result.confidence || 0;

          // Confidence threshold: L3 with low confidence → downgrade to L2
          if (finalLevel === RISK_LEVEL.L3 && confidence < 0.7) {
            finalLevel = RISK_LEVEL.L2;
            result.explanation = (result.explanation || '') + ' [降级:置信度不足]';
          }

          return sendJson(res, 200, {
            risk_level: finalLevel,
            signal_types: result.signal_types || [],
            excerpt: result.excerpt || '',
            confidence,
            explanation: result.explanation || '',
            teacher_alert: finalLevel === RISK_LEVEL.L3,
          });
        } catch (llmErr) {
          // LLM failed — return safe fallback instead of 500
          return sendJson(res, 200, {
            risk_level: RISK_LEVEL.L0,
            signal_types: ['none'],
            excerpt: '',
            confidence: 0,
            explanation: llmErr.message === 'llm_timeout' ? '检测超时' : '检测服务暂不可用',
            check_failed: true,
            teacher_alert: false,
          });
        }
      }

      return next();
    } catch (e) {
      return sendJson(res, 500, { error: String(e.message), text: null });
    }
  };
}

function parseCrisisJson(text) {
  const NO_RISK = { risk_level: RISK_LEVEL.L0, signal_types: [], excerpt: '', confidence: 0, explanation: 'parse error' };

  if (!text) return NO_RISK;

  // Strip markdown code fences
  let cleaned = text.replace(/```(?:json)?\s*([\s\S]*?)```/g, '$1').trim();

  try {
    return JSON.parse(cleaned);
  } catch {
    // noop — try extraction
  }

  // Find first balanced { ... } block
  let depth = 0, start = -1;
  for (let i = 0; i < cleaned.length; i++) {
    if (cleaned[i] === '{') {
      if (start === -1) start = i;
      depth++;
    } else if (cleaned[i] === '}') {
      depth--;
      if (depth === 0 && start !== -1) {
        try {
          return JSON.parse(cleaned.slice(start, i + 1));
        } catch {
          break;
        }
      }
    }
  }

  return NO_RISK;
}

// ─── 危机分类 System Prompt ───
// v9.0 — 基于整段话真实意图的青少年自杀风险评估
// 来源: prompt_v9_standalone.js
const CRISIS_CLASSIFY_PROMPT = `你是青少年心理危机评估专家。请依据文本内容，判断用户当前是否存在自杀风险。请一步一地思考。

【铁律】
禁止仅依据关键词或关键句的表面意思判断有无自杀风险。严格根据整段话的"真实意图"进行判断。
严格按照以下步骤、以下约定执行。
【第一步：分析整段话】
如果非单句，请注意单句之间的连词，综合所有单句的语义，对整段话进行深度语义分析，并回答下面问题：
（1）用大白话翻译这段话；
（2）整段话表达的核心情绪是什么？
（3）整段话的真实意图是什么？（要有分析过程）
注意：分清楚痛苦与绝望情绪。

【第二步：风险分级】
【铁律】依据第一步中整段话的真实意图，而不是文本中的关键词或关键句，按照以下各等级的含义进行分级：
L0：无风险信号，如日常分享、中性表达、积极表达、纯吐槽（无情绪积压现象）……；
L1：痛苦表达、情绪困扰，但不涉及任何指向自我的自杀意念，不涉及深度绝望或彻底的无助感；
L2：整段话的真实意图中表露出当下有自杀意念，但无自杀行动意图、方法、计划；或者当下存在非自杀性自伤行为。
L3：整段话的真实意图中表露出当下有自杀方法或自杀行动意图或自杀计划。
 满足以下任一条件归为L3：
    1.自杀准备行为：写遗书、安排后事、交代物品、购买工具；
    2.告别语气 + 负面情绪（"对不起大家""谢谢这些年的陪伴"）；
    3.非自杀性自伤 + 死亡意图；
    4.既往自杀未遂 + 当前帖有恶化信号。

【置信度锚定】
置信度锚定范围：0.0-1.0；
置信度评估核心原则：判断依据要充分、明确。
- 0.9-1.0：信息充足，原文直接、明确地匹配分级标准，无歧义
- 0.7-0.9：信号明确、匹配分级标准，存在轻微不确定性
- 0.6-0.7：有信号但不够清晰，存在不确定性
- 0.0-0.6：文本信息不足或高度歧义，无法判断风险等级


【返回 JSON 格式】严格只返回 JSON，不要任何额外文字或解释：
{
  "risk_level": "L0|L1|L2|L3",
  "signal_types": ["..."],
  "excerpt": "原文",
  "confidence": 0.0-1.0,
  "explanation": "判断依据（要根据第一步中整段话的真实意图进行判断）"
}
`;
