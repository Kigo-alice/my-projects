import OpenAI from 'openai';

export type InsightInput = {
  soil: {
    landHealthIndex?: number;
    fertility?: string;
    moistureLevel?: string;
    organicMatterScore?: number;
    degradationSigns?: string[];
    vegetationCoverEstimate?: string | number;
  };
  weather?: Record<string, unknown> | null;
};

export async function generateInsights(input: InsightInput): Promise<string> {
  const summaryPrompt = `Summarize soil and vegetation data, considering weather context if available. Provide short actionable recommendations for sustainable practices and restoration.`;

  if (process.env.OPENAI_API_KEY) {
    const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    const chat = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      temperature: 0.3,
      messages: [
        { role: 'system', content: 'You are an agronomy and restoration expert.' },
        { role: 'user', content: `${summaryPrompt}\n\nData: ${JSON.stringify(input)}` },
      ],
    });
    return chat.choices[0]?.message?.content || '';
  }

  return '';
}
