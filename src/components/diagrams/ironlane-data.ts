// Numbers for the Ironlane model-test charts (post "choosing-an-ai-model-eight-models"). They are the values of the
// author's original charts, kept as the author printed them: price strings keep the author's rounding.
// A row with `score: null` is a request that returned HTTP 503 and no text.

export interface TaskRow {
  name: string;
  score: number | null;
  usd: string;
  seconds: string;
  words: number | null;
}

export const longScene: TaskRow[] = [
  { name: 'GPT-6.3 Astra', score: 9.5, usd: '0.09', seconds: '53.8', words: 639 },
  { name: 'Claude Fable 5.2', score: 8.5, usd: '0.33', seconds: '96.4', words: 597 },
  { name: 'Qwen4-Max', score: 8.0, usd: '0.03', seconds: '93.2', words: 609 },
  { name: 'GPT-6 Luna', score: 6.5, usd: '0.00243', seconds: '39.4', words: 489 },
  { name: 'Claude Sonnet 5', score: 6.5, usd: '0.02', seconds: '43.3', words: 603 },
  { name: 'DeepSeek V4.1 Flash', score: 5.5, usd: '0.00228', seconds: '9.4', words: 613 },
  { name: 'Gemini 3.8 Flash', score: null, usd: '0', seconds: '115.1', words: null },
  { name: 'Gemini 4 Argon', score: null, usd: '0', seconds: '115.1', words: null },
];
export const longSceneLimit = { min: 600, max: 800 };

export const qaSummary: TaskRow[] = [
  { name: 'GPT-6.3 Astra', score: 9.5, usd: '0.03', seconds: '7.0', words: 127 },
  { name: 'Claude Fable 5.2', score: 9.0, usd: '0.10', seconds: '17.7', words: 135 },
  { name: 'Qwen4-Max', score: 9.0, usd: '0.01', seconds: '27.4', words: 138 },
  { name: 'GPT-6 Luna', score: 8.5, usd: '0.00124', seconds: '13.8', words: 138 },
  { name: 'Gemini 3.8 Flash', score: 8.5, usd: '0.01', seconds: '22.9', words: 121 },
  { name: 'Gemini 4 Argon', score: 8.5, usd: '0.25', seconds: '93.3', words: 134 },
  { name: 'Claude Sonnet 5', score: 7.5, usd: '0.00882', seconds: '9.2', words: 152 },
  { name: 'DeepSeek V4.1 Flash', score: 6.0, usd: '0.000573', seconds: '1.1', words: 96 },
];
export const qaSummaryLimit = { min: 110, max: 135 };

export const editTask: TaskRow[] = [
  { name: 'GPT-6.3 Astra', score: 9.5, usd: '0.01', seconds: '4.2', words: 98 },
  { name: 'GPT-6 Luna', score: 8.5, usd: '0.000461', seconds: '6.0', words: 101 },
  { name: 'Claude Fable 5.2', score: 8.0, usd: '0.07', seconds: '14.7', words: 105 },
  { name: 'Qwen4-Max', score: 7.5, usd: '0.02', seconds: '32.2', words: 99 },
  { name: 'DeepSeek V4.1 Flash', score: 7.5, usd: '0.000438', seconds: '0.9', words: 105 },
  { name: 'Gemini 3.8 Flash', score: 7.5, usd: '0.02', seconds: '26.2', words: 107 },
  { name: 'Gemini 4 Argon', score: 7.5, usd: '0.20', seconds: '88.4', words: 109 },
  { name: 'Claude Sonnet 5', score: 7.0, usd: '0.00372', seconds: '6.8', words: 100 },
];
export const editTaskLimit = { min: 95, max: 120 };

/** Edit task plus QA summary: total seconds, total price, then the two scores (edit, summary). */
export const shortTasks = [
  { name: 'DeepSeek V4.1 Flash', seconds: 2.1, usd: '0.0010', edit: '7.5', qa: '6.0' },
  { name: 'GPT-6.3 Astra', seconds: 11.2, usd: '0.04', edit: '9.5', qa: '9.5' },
  { name: 'Claude Sonnet 5', seconds: 16.0, usd: '0.013', edit: '7.0', qa: '7.5' },
  { name: 'GPT-6 Luna', seconds: 19.8, usd: '0.0017', edit: '8.5', qa: '8.5' },
  { name: 'Claude Fable 5.2', seconds: 32.4, usd: '0.17', edit: '8.0', qa: '9.0' },
  { name: 'Gemini 3.8 Flash', seconds: 49.2, usd: '0.03', edit: '7.5', qa: '8.5' },
  { name: 'Qwen4-Max', seconds: 59.6, usd: '0.03', edit: '7.5', qa: '9.0' },
  { name: 'Gemini 4 Argon', seconds: 181.6, usd: '0.45', edit: '7.5', qa: '8.5' },
];

export const sceneDuration = [
  { name: 'DeepSeek V4.1 Flash', seconds: 9.4, failed: false },
  { name: 'GPT-6 Luna', seconds: 39.4, failed: false },
  { name: 'Claude Sonnet 5', seconds: 43.3, failed: false },
  { name: 'GPT-6.3 Astra', seconds: 53.8, failed: false },
  { name: 'Qwen4-Max', seconds: 93.2, failed: false },
  { name: 'Claude Fable 5.2', seconds: 96.4, failed: false },
  { name: 'Gemini 3.8 Flash', seconds: 115.1, failed: true },
  { name: 'Gemini 4 Argon', seconds: 115.1, failed: true },
];

/** Three shared tasks together. `mean` is the exact mean of the three scores; `usd` is the sum of the three prices. */
export const priceScore = [
  { name: 'GPT-6.3 Astra', mean: 9.5, usd: 0.13, usdText: '0.13', side: 'left' },
  { name: 'Claude Fable 5.2', mean: 8.5, usd: 0.5, usdText: '0.50', side: 'left-above' },
  { name: 'Qwen4-Max', mean: (8 + 7.5 + 9) / 3, usd: 0.06, usdText: '0.06', side: 'right-below' },
  { name: 'GPT-6 Luna', mean: (6.5 + 8.5 + 8.5) / 3, usd: 0.0041, usdText: '0.0041', side: 'right' },
  { name: 'Claude Sonnet 5', mean: 7.0, usd: 0.033, usdText: '0.033', side: 'right' },
  { name: 'DeepSeek V4.1 Flash', mean: (5.5 + 7.5 + 6) / 3, usd: 0.0033, usdText: '0.0033', side: 'right' },
] as const;

/** Decimal comma in Ukrainian, decimal point in English. */
export const num = (s: string, loc: string) => (loc === "uk" ? s.replace(".", ",") : s);
