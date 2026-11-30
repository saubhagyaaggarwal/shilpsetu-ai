import {send,parseDataUrl,parseJson,askGemini} from './_common.js';
const ALLOWED=['Pottery & Terracotta','Textiles & Handloom','Embroidery & Needlework','Block Printing','Woodcraft','Bamboo & Cane Craft','Basketry & Natural Fibre','Metalcraft','Brass & Bell Metal','Jewellery & Beadwork','Leather Craft','Stone Craft','Paper & Paper-Mâché','Glass Craft','Folk & Tribal Painting','Madhubani Art','Warli Art','Phad & Pichwai Art','Rugs & Carpets','Toys & Dolls','Home Decor','Musical Instruments','Traditional Utility Craft','Other / Mixed Craft'];
function closestCategory(value){const text=String(value||'').trim();return ALLOWED.includes(text)?text:(ALLOWED.find(x=>x.toLowerCase().includes(text.toLowerCase()))||'Other / Mixed Craft');}
export default async function handler(req,res) {
  if (req.method!=='POST') return send(res,405,{error:'Method not allowed. Use POST.'});
  try {
    const body=req.body||{}; const image=parseDataUrl(body.imageDataUrl||'');
    if (!image) return send(res,400,{error:'A product image is required.'});
    if (!['image/jpeg','image/png','image/webp','image/heic','image/heif'].includes(image.mimeType)) return send(res,415,{error:'Unsupported image type.'});
    if (image.data.length>12000000) return send(res,413,{error:'Product image is too large.'});
    const prompt=[
      'Identify the main physical product in this image for an Indian artisan marketplace.',
      'Artisan notes: '+String(body.source||'').slice(0,1600),
      'Choose one category from: '+ALLOWED.join('; '),
      'Return ONLY JSON with productName (3-8 words), category, confidence (high/medium/low), visualEvidence (one short sentence). Do not invent origin, material, brand or certifications.'
    ].join('\n');
    const result=await askGemini(prompt,image); const parsed=parseJson(result.text);
    if (!parsed?.productName || !parsed?.category) return send(res,502,{error:'AI could not confidently identify this product.'});
    return send(res,200,{productName:String(parsed.productName).trim().slice(0,80),category:closestCategory(parsed.category),confidence:String(parsed.confidence||'medium'),visualEvidence:String(parsed.visualEvidence||''),provider:'Google Gemini '+result.model,multimodal:true});
  } catch(error) { return send(res,error.statusCode||500,{error:error.message||'Unable to identify product image.'}); }
}
