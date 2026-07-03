/** 运行时 LLM 配置（.env 或设置页填入） */
let runtime = {};

export function setRuntimeLlmConfig(partial) {
  runtime = { ...runtime, ...partial };
}

export function getLlmConfig() {
  const apiKey =
    runtime.apiKey?.trim() ||
    process.env.DEEPSEEK_API_KEY?.trim() ||
    process.env.LLM_API_KEY?.trim() ||
    '';

  return {
    apiKey,
    baseUrl: (runtime.baseUrl || process.env.LLM_BASE_URL || 'https://api.deepseek.com').replace(/\/$/, ''),
    model: runtime.model || process.env.LLM_MODEL || 'deepseek-chat',
    configured: Boolean(apiKey && apiKey !== 'sk-your-key-here'),
  };
}

export async function callLlm({ systemPrompt, userMessage, temperature = 0.85, maxTokens = 200, timeoutMs = 15000 }) {
  const { apiKey, baseUrl, model, configured } = getLlmConfig();
  if (!configured) {
    throw new Error('no_api_key');
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  let response;
  try {
    response = await fetch(`${baseUrl}/v1/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userMessage },
        ],
        max_tokens: maxTokens,
        temperature,
      }),
      signal: controller.signal,
    });
  } catch (err) {
    if (err.name === 'AbortError') {
      throw new Error('llm_timeout');
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }

  if (!response.ok) {
    const errText = await response.text().catch(() => '');
    throw new Error(`LLM ${response.status}: ${errText.slice(0, 120)}`);
  }

  const json = await response.json();
  const text = json.choices?.[0]?.message?.content?.trim();
  if (!text) throw new Error('empty_response');
  return text;
}
