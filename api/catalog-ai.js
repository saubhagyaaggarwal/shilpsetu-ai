import {send,parseDataUrl,parseJson,askGemini} from './_common.js';
export default async function handler(req,res) {
  if (req.method!=='POST') return send(res,405,{error:'Method not allowed. Use POST.'});
  try {
    const body=req.body||{};
    const name=String(body.name||'Handmade Product').slice(0,120);
    const category=String(body.category||'Other / Mixed Craft').slice(0,100);
    const notes=String(body.source||'').slice(0,3500);
    const image=parseDataUrl(body.imageDataUrl||'');
    const prompt=[
      'You are SHILPSETU AI, catalogue support for an Indian artisan marketplace.',
      'Product name: '+name,'Selected category: '+category,'Artisan notes: '+(notes||'(none)'),
      'Create an accurate catalogue response in English and Hindi. Do not invent certifications, exact origin or materials.',
      'Return ONLY JSON with keys English, Hindi, category and tags. English and Hindi must be strings; category a short string; tags an array of 4-8 strings.'
    ].join('\n');
    const result=await askGemini(prompt,image);
    const parsed=parseJson(result.text);
    if (!parsed?.English || !parsed?.Hindi) return send(res,502,{error:'AI returned an incomplete catalogue response.'});
    const tags=Array.isArray(parsed.tags)?parsed.tags.slice(0,8).map(String):[];
    return send(res,200,{English:String(parsed.English),Hindi:String(parsed.Hindi),category:String(parsed.category||category),tags,craftKeywords:tags,provider:'Google Gemini '+result.model,multimodal:!!image});
  } catch(error) { return send(res,error.statusCode||500,{error:error.message||'Unable to generate catalogue intelligence.'}); }
}
