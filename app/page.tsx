'use client';

import { useState } from 'react';

type Exercise = { name: string; sets: number; reps: number; day: string };
type Recommendation = {
  ingredientId: string; name: string; category: string;
  dosage: { amount:number; unit:string; timing:string };
  rationale: string;
  compliance: { status:string; sourceRecordId:string; sourceTitle:string; sourceUrl:string; };
};

export default function Page() {
  const [goal, setGoal] = useState('hypertrophy');
  const [caffeineSensitive, setCaffeineSensitive] = useState(false);
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [recos, setRecos] = useState<Recommendation[]|null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string| null>(null);

  function addExercise() {
    setExercises(prev => [...prev, { name: 'Bench Press', sets: 3, reps: 8, day: 'Mon' }]);
  }

  async function askCopilot() {
    setLoading(true); setError(null);
    try {
      const res = await fetch('/api/recommendations',{
        method:'POST',
        headers:{'Content-Type':'application/json'},
        body: JSON.stringify({ goal, schedule: {exercises}, profile: { caffeineSensitive } })
      });
      if(!res.ok) throw new Error('Request failed');
      const data = await res.json();
      setRecos(data.items || []);
    } catch(e:any) { setError(e.message || 'Error'); }
    finally { setLoading(false); }
  }

  return (
    <main style={{maxWidth:1000, margin:'0 auto', padding:'24px'}}>
      <h1 style={{fontSize:28, marginBottom:8}}>Workout & Supplement Copilot</h1>
      <p style={{opacity:0.8, marginBottom:16}}>Prototype vertical slice. Recommendations only include ingredients flagged as <i>allowed</i> with citations.</p>
      <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:16}}>
        <section style={{background:'#111318', padding:16, borderRadius:12}}>
          <h2>Workout Builder</h2>
          <label>Goal:&nbsp;
            <select value={goal} onChange={e=>setGoal(e.target.value)}>
              <option value="hypertrophy">Hypertrophy</option>
              <option value="strength">Strength</option>
              <option value="endurance">Endurance</option>
            </select>
          </label>
          <div style={{marginTop:8}}>
            <label>
              <input type="checkbox" checked={caffeineSensitive} onChange={e=>setCaffeineSensitive(e.target.checked)} /> Caffeine sensitive
            </label>
          </div>
          <div style={{marginTop:12}}>
            <button onClick={addExercise}>+ Add Example Exercise</button>
          </div>
          <ul style={{marginTop:12}}>
            {exercises.map((ex,i)=>(<li key={i}>{ex.day}: {ex.name} — {ex.sets}x{ex.reps}</li>))}
          </ul>
        </section>

        <section style={{background:'#111318', padding:16, borderRadius:12}}>
          <h2>Copilot Recommendations</h2>
          <button onClick={askCopilot} disabled={loading}>{loading? 'Thinking…':'Ask Copilot'}</button>
          {error && <p style={{color:'#f87171'}}>{error}</p>}
          <div style={{marginTop:12, display:'grid', gap:12}}>
            {recos && recos.length === 0 && <p>No safe recommendations for this profile.</p>}
            {recos && recos.map((r,i)=>(
              <div key={i} style={{padding:12, border:'1px solid #2a2e37', borderRadius:10}}>
                <div style={{display:'flex', justifyContent:'space-between'}}>
                  <strong>{r.name}</strong>
                  <span style={{fontSize:12, opacity:0.8}}>Compliance: {r.compliance.status}</span>
                </div>
                <div style={{fontSize:14, opacity:0.9, margin:'6px 0'}}>{r.rationale}</div>
                <div style={{fontSize:12}}>Dosage: {r.dosage.amount} {r.dosage.unit} — {r.dosage.timing}</div>
                <div style={{fontSize:12, marginTop:6}}>Source: <a href={r.compliance.sourceUrl} target="_blank" rel="noreferrer">{r.compliance.sourceRecordId}</a></div>
              </div>
            ))}
          </div>
          <p style={{fontSize:12, opacity:0.7, marginTop:12}}>Not medical advice. Consult a healthcare professional.</p>
        </section>
      </div>
    </main>
  );
}
