/**
 * lib/llm.ts
 * ----------------------------------------
 * 调用 MiniMax(MiniMax)Chat Completion API
 * 这是一个 OpenAI 兼容的接口
 * ----------------------------------------
 */

export interface GenerateInput {
  productName: string;
  productDesc: string;
  audience: string;
  sellingPoints: string[];
  channel: string;
  tone: string;
}

export interface GenerateOutput {
  headline: string;
  subheadline: string;
  cta: string;
  shortCopies: string[];
  longCopy: string;
}

const SYSTEM_PROMPT = `你是一位顶级的营销文案专家,精通中文互联网各类平台的文案风格。
你的任务是根据用户提供的输入,生成结构化的营销文案。
要求:
1. 紧扣产品卖点和目标用户
2. 匹配投放渠道的语言风格(小红书要 emoji 友好、朋友圈要真诚、邮件要专业)
3. 符合指定语气(专业/活泼/幽默/真诚/紧迫)
4. 文案有吸引力、能引发点击或购买
5. 严格返回 JSON,不要任何其他文字、解释或 markdown 标记`;

function buildUserPrompt(input: GenerateInput): string {
  const points = input.sellingPoints
    .filter((p) => p.trim())
    .map((p, i) => `  ${i + 1}. ${p}`)
    .join("\n");

  return `请根据以下信息生成营销文案:

【产品名】${input.productName}
【产品介绍】${input.productDesc}
【目标用户】${input.audience || "未指定"}
【核心卖点】
${points || "  (无)"}
【投放渠道】${input.channel}
【语气风格】${input.tone}

请返回严格符合以下 JSON 结构的文案(只返回 JSON,不要 markdown 代码块标记):
{
  "headline": "主标题(10-20 字,吸睛,核心利益点)",
  "subheadline": "副标题(15-30 字,补充价值或场景)",
  "cta": "行动号召(3-8 字,引导用户下一步)",
  "shortCopies": ["短文案 1(适合社交媒体,20-50 字)", "短文案 2", "短文案 3"],
  "longCopy": "长文案(150-300 字,讲场景+卖点+行动号召)"
}`;
}

function tryParseJson(text: string): GenerateOutput {
  let cleaned = text.trim();

  if (cleaned.startsWith("```")) {
    cleaned = cleaned.replace(/^```(?:json)?\s*/i, "").replace(/```\s*$/, "").trim();
  }

  const jsonMatch = cleaned.match(/\{[\s\S]*\}/);
  if (jsonMatch) {
    cleaned = jsonMatch[0];
  }

  const parsed = JSON.parse(cleaned);

  if (!parsed.headline || !parsed.subheadline || !parsed.cta) {
    throw new Error("LLM 返回的 JSON 缺少必要字段");
  }

  return {
    headline: String(parsed.headline),
    subheadline: String(parsed.subheadline),
    cta: String(parsed.cta),
    shortCopies: Array.isArray(parsed.shortCopies)
      ? parsed.shortCopies.map(String)
      : [],
    longCopy: String(parsed.longCopy || ""),
  };
}

export async function generateMarketingCopy(
  input: GenerateInput
): Promise<GenerateOutput> {
  const url = process.env.LLM_API_URL;
  const key = process.env.LLM_API_KEY;
  const model = process.env.LLM_MODEL;

  if (!url || !key || !model) {
    throw new Error("LLM 环境变量未配置(LLM_API_URL / LLM_API_KEY / LLM_MODEL)");
  }

  const endpoint = `${url.replace(/\/$/, "")}/chat/completions`;

  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${key}`,
    },
    body: JSON.stringify({
      model,
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: buildUserPrompt(input) },
      ],
      temperature: 0.8,
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`LLM API 请求失败 (${response.status}): ${errorText.slice(0, 200)}`);
  }

  const data = await response.json();
  const content = data?.choices?.[0]?.message?.content;

  if (!content) {
    throw new Error("LLM 返回内容为空");
  }

  return tryParseJson(content);
}
