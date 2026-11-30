import OpenAI from 'openai';
import 'dotenv/config';

// The client is created on the first AI request, not when the server starts.
// Without a key (e.g. on a test deploy) the rest of the app still runs and
// only the AI summary answers with an error.
// OPENAIN_API_KEY (sic) is the name used on the existing deploys.
let client: OpenAI | null = null;
const getClient = () => {
  const apiKey = process.env.OPENAIN_API_KEY ?? process.env.OPENAI_API_KEY;
  if (!apiKey) throw new Error('OpenAI API key is not set');
  if (!client) client = new OpenAI({ apiKey });
  return client;
};

export const AIController = {
  async ChatSummary(snapshot) {
    const prompt = `
    Wygeneruj podsumowanie miesiąca dla dashboardu w języku polskim.
    Zwróć WYŁĄCZNIE poprawny JSON w formacie:
    {
      "title": string,
      "highlights": string[],        // 3-6 punktów
      "clients": { "top": string[], "note": string },
      "team": { "top": string[], "note": string },
      "trends": string[],            // piki/dołki/trendy
      "risks": string[],             // ryzyka / anomalie
      "recommendations": string[]    // 3-6 konkretnych działań
    }
    Używaj liczb z danych. Jeśli czegoś brakuje, napisz to w "risks".
    Dane:
    ${JSON.stringify(snapshot)}
    `;

    const completion = await getClient().chat.completions.create({
      model: 'gpt-4o-mini',
      temperature: 0.4,
      messages: [
        {
          role: 'system',
          content:
            'Jesteś analitykiem operacyjnym. Pisz konkretnie, bez lania wody.',
        },
        { role: 'user', content: prompt },
      ],
      response_format: { type: 'json_object' },
    });

    const json = completion.choices[0].message.content;
    return json;
  },
};
