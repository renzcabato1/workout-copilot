import OpenAI from 'openai';

export async function generateRationalesOpenAI(items: Array<{name:string; category:string; dosage:{amount:number,unit:string,timing:string}, sourceRecordId:string}>) {
  if (!process.env.OPENAI_API_KEY) return null;
  const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  const prompt = `You are a careful sports nutrition assistant. For each item, write 1 sentence (<60 words) explaining why it might help for the user's training goal. Do not invent sources; include the given sourceRecordId token verbatim like <SRC:ID>. Output JSON array of objects with keys: rationale, sourceRecordId.`;
  const list = items.map(i => ({ name: i.name, category: i.category, dosage: i.dosage, sourceRecordId: i.sourceRecordId }));
  const content = JSON.stringify(list, null, 2);
  const messages = [
    { role: 'system', content: 'Return strictly valid JSON. No prose.' },
    { role: 'user', content: prompt + "\nItems:\n" + content }
  ] as const;
  const resp = await client.chat.completions.create({
    model: 'gpt-4o-mini',
    messages,
    temperature: 0.2,
    response_format: { type: 'json_object' }
  });
  try {
    const text = resp.choices[0].message.content ?? '{}';
    const parsed = JSON.parse(text);
    if (Array.isArray(parsed)) return parsed;
    if (Array.isArray(parsed.items)) return parsed.items;
    return null;
  } catch { return null; }
}
