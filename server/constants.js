export const RISK_LEVEL = {
  L0: 'L0',
  L1: 'L1',
  L2: 'L2',
  L3: 'L3',
};

export const RISK_LABEL = {
  [RISK_LEVEL.L0]: '无风险',
  [RISK_LEVEL.L1]: '轻度情绪困扰',
  [RISK_LEVEL.L2]: '中度关注',
  [RISK_LEVEL.L3]: '高风险',
};

// SIGNAL_TYPES 已移除 — V9 不再预设固定枚举，LLM 按意图自由输出信号类型
