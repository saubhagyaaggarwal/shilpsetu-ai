import {send,parseDataUrl,parseJson,askGemini} from './_common.js';
export default async function handler(req,res) {
  if (req.method!=='POST') return send(res,405,{error:'Method not allowed. Use POST.'});
  try {
    const body=req.body||{};
    const image=parseDataUrl(body.imageDataUrl||'');
    const prompt=[
      'You are the SHILPSETU AI listing safety moderator.',
      'Assess listing quality and risk conservatively. Do not claim authenticity from image alone.',
      'Product: '+String(body.name||'').slice(0,120),
      'Category: '+String(body.category||'').slice(0,80),
      'Artisan: '+String(body.artisan||'').slice(0,120),
      'Description: '+String(body.description||'').slice(0,2500),
      'Price: INR '+Number(body.price||0)+'; supplied cost basis: INR '+Number(body.costBasis||0),
      'Artisan notes: '+String(body.source||'').slice(0,1500),
      image?'A product image is attached. Check visible consistency and obvious safety concerns.':'No image supplied.',
      'Return ONLY JSON with riskScore (0-100), riskLevel (low/medium/high), decision (auto_publish/flag_for_review/hold_for_review), reasons (array), checks (object).'
    ].join('\n');
    const result=await askGemini(prompt,image); const parsed=parseJson(result.text);
    if (!parsed) return send(res,502,{error:'AI returned an invalid moderation response.'});
    const level=['low','medium','high'].includes(parsed.riskLevel)?parsed.riskLevel:'medium';
    const decision=['auto_publish','flag_for_review','hold_for_review'].includes(parsed.decision)?parsed.decision:(level==='low'?'auto_publish':level==='high'?'hold_for_review':'flag_for_review');
    return send(res,200,{riskScore:Math.max(0,Math.min(100,Math.round(Number(parsed.riskScore)||0))),riskLevel:level,decision,reasons:Array.isArray(parsed.reasons)?parsed.reasons.slice(0,5).map(String):[],checks:parsed.checks||{},provider:'Google Gemini '+result.model});
  } catch(error) { return send(res,error.statusCode||500,{error:error.message||'Unable to moderate listing.'}); }
}
