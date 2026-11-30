import {send,parseJson,askGemini} from './_common.js';
function fallback(catalog,behavior) {
  const weights=new Map();
  for (const item of behavior) { const key=String(item.category||item.craft||''); if(key) weights.set(key,(weights.get(key)||0)+(Number(item.weight)||1)); }
  const items=catalog.map((item,index)=>({...item,index,score:weights.get(String(item.category||''))||0})).sort((a,b)=>b.score-a.score||a.index-b.index);
  return {recommendedIds:items.slice(0,6).map(x=>String(x.name)),reason:'Based on your recent craft interests and catalogue activity.'};
}
export default async function handler(req,res) {
  if (req.method!=='POST') return send(res,405,{error:'Method not allowed. Use POST.'});
  const body=req.body||{}; const catalog=Array.isArray(body.catalog)?body.catalog.slice(0,40):[]; const behavior=Array.isArray(body.behavior)?body.behavior.slice(0,30):[];
  if (!catalog.length) return send(res,400,{error:'Catalog is required.'});
  try {
    const prompt=[
      'Recommend products only from this supplied SHILPSETU handmade craft catalogue.',
      'Use buyer interest signals. Never invent product names.',
      'Signals: '+JSON.stringify(behavior),'Catalogue: '+JSON.stringify(catalog),
      'Return ONLY JSON with recommendedIds (array of exact product names, maximum 6) and reason (short string).'
    ].join('\n');
    const result=await askGemini(prompt,null); const parsed=parseJson(result.text);
    const allowed=new Set(catalog.map(x=>String(x.name)));
    const ids=Array.isArray(parsed?.recommendedIds)?parsed.recommendedIds.map(String).filter(x=>allowed.has(x)).slice(0,6):[];
    if (!ids.length) return send(res,200,{...fallback(catalog,behavior),provider:'Heuristic fallback',live:false});
    return send(res,200,{recommendedIds:ids,reason:String(parsed.reason||'Based on your craft interests.'),provider:'Google Gemini '+result.model,live:true});
  } catch(error) {
    return send(res,200,{...fallback(catalog,behavior),provider:'Heuristic fallback',live:false,error:error.message});
  }
}
