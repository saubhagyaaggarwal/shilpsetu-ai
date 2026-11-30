import {send,parseDataUrl,parseJson,askGemini} from './_common.js';
export default async function handler(req,res) {
  if (req.method!=='POST') return send(res,405,{error:'Method not allowed. Use POST.'});
  try {
    const body=req.body||{};
    const name=String(body.name||'Handmade Product').slice(0,120);
    const category=String(body.category||'Handmade Craft').slice(0,100);
    const notes=String(body.source||'').slice(0,3000);
    const image=parseDataUrl(body.imageDataUrl||'');
    if (image && !['image/jpeg','image/png','image/webp','image/heic','image/heif'].includes(image.mimeType)) return send(res,415,{error:'Unsupported image type. Use JPEG, PNG, or WEBP.'});
    if (image && image.data.length>12000000) return send(res,413,{error:'The product image is too large.'});
    const prompt=[
      'Write a factual marketplace description for an Indian artisan product.',
      'Product: '+name,'Category: '+category,'Artisan notes: '+(notes||'(none)'),
      'Use only supplied facts and visible image details. Do not invent origin, certification, dimensions or authenticity claims.',
      'Return ONLY JSON with two string fields: English and Hindi. Each should be a concise natural product description.'
    ].join('\n');
    const result=await askGemini(prompt,image);
    const parsed=parseJson(result.text);
    if (!parsed?.English || !parsed?.Hindi) return send(res,502,{error:'AI did not return both English and Hindi descriptions.'});
    return send(res,200,{English:String(parsed.English).trim(),Hindi:String(parsed.Hindi).trim(),provider:'Google Gemini '+result.model,multimodal:!!image});
  } catch(error) { return send(res,error.statusCode||500,{error:error.message||'Unable to generate description.'}); }
}
