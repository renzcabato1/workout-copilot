import { NextRequest } from 'next/server';
import { z } from 'zod';
import data from '../../../data/ingredients.json' assert { type: 'json' };
import { generateRationalesOpenAI } from '../../../lib/ai';

export const runtime = 'nodejs';

const BodySchema = z.object({
  goal: z.string(),
  schedule: z.record(z.any()).optional(),
  profile: z.object({
    caffeineSensitive: z.boolean().optional(),
    meds: z.array(z.string()).optional()
  }).optional()
});

type Ingredient = typeof data.ingredients[number];
type Source = typeof data.sources[number];

function pickCandidates(goal: string): string[] {
  switch(goal.toLowerCase()){
    case 'hypertrophy': return ['protein','performance'];
    case 'strength': return ['performance','protein'];
    case 'endurance': return ['hydration','protein'];
    default: return ['protein','performance','hydration'];
  }
}

export async function POST(req: NextRequest) {
  try {
    const json = await req.json();
    const body = BodySchema.parse(json);
    const categories = pickCandidates(body.goal);
    const sensitive = body.profile?.caffeineSensitive ?? false;

    const allowed = (data.ingredients as Ingredient[])
      .filter(i => i.status === 'allowed')
      .filter(i => categories.includes(i.category))
      .filter(i => sensitive ? i.name.toLowerCase().indexOf('caffeine')===-1 : true);

    const byId: Record<string, Source> = Object.fromEntries((data.sources as Source[]).map(s=>[s.id, s]));

    const items = allowed.map(i => ({
      ingredientId: i.id,
      name: i.name,
      category: i.category,
      dosage: { amount: i.default_dosage, unit: i.unit, timing: i.category==='protein'?'post-workout':'daily' },
      rationale: `Included for ${body.goal} based on category fit and safety status.`,
      compliance: { status: i.status, sourceRecordId: i.source_record_id, sourceTitle: byId[i.source_record_id]?.title || '', sourceUrl: byId[i.source_record_id]?.url || '#' }
    }));

    // Try to get LLM rationales if key is present
    const llm = await generateRationalesOpenAI(items.map(i => ({name:i.name, category:i.category, dosage:i.dosage, sourceRecordId:i.compliance.sourceRecordId})));
    if (llm && Array.isArray(llm)) {
      for (let idx=0; idx<items.length && idx<llm.length; idx++) {
        const r = llm[idx];
        if (r?.rationale && typeof r.rationale === 'string') {
          items[idx].rationale = r.rationale;
        }
      }
    }

    return new Response(JSON.stringify({ items }), { status: 200, headers: {'Content-Type':'application/json'} });
  } catch (e:any) {
    const msg = e?.message || 'Invalid request';
    const status = msg.includes('Required') || msg.includes('Invalid') ? 400 : 500;
    return new Response(JSON.stringify({ error: msg }), { status, headers: {'Content-Type':'application/json'} });
  }
}
