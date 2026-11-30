import {send,parseDataUrl,parseJson,askGemini} from './_common.js';
function round10(value){return Math.max(1,Math.round(value/10)*10);}
export default async function handler(req,res) {
  if (req.method!=='POST') return send(res,405,{error:'Method not allowed. Use POST.'});
  try {
    const body=req.body||{};
    const name=String(body.name||'Handmade Product').slice(0,120);
    const category=String(body.category||'Handmade Craft').slice(0,100);
    const materialCost=Math.max(0,Number(body.materialCost||0));
    const labourHours=Math.max(0,Number(body.labourHours||0));
    const labourRate=Math.max(0,Number(body.labourRate||0));
    const overhead=Math.max(0,Number(body.overhead||0));
    if (![materialCost,labourHours,labourRate,overhead].every(Number.isFinite)) return send(res,400,{error:'Invalid numeric pricing inputs.'});
    const costBasis=materialCost+labourHours*labourRate+overhead;
    const notes=String(body.source||'').slice(0,2500);
    const image=parseDataUrl(body.imageDataUrl||'');
    const prompt=[
      'You are the SHILPSETU AI pricing assistant. Give an advisory estimate, not a market quote.',
      'Product: '+name,'Category: '+category,'Material cost: INR '+materialCost,'Labour: '+labourHours+' hours at INR '+labourRate+'/hour',
      'Packaging/overhead: INR '+overhead,'Cost basis: INR '+Math.round(costBasis),'Complexity: '+String(body.complexity||'detailed'),'Notes: '+notes,
      'Never suggest less than the supplied cost basis. Do not claim live competitor research.',
      'Return ONLY JSON: lower, upper, recommended (numbers), rationale (short string).'
    ].join('\n');
    const result=await askGemini(prompt,image);
    const parsed=parseJson(result.text);
    let lower=round10(Number(parsed?.lower)), upper=round10(Number(parsed?.upper)), recommended=round10(Number(parsed?.recommended));
    if (![lower,upper,recommended].every(Number.isFinite)) return send(res,502,{error:'AI returned invalid price values.'});
    const floor=round10(costBasis);
    lower=Math.max(lower,floor); recommended=Math.max(recommended,lower); upper=Math.max(upper,recommended);
    return send(res,200,{lower,upper,recommended,costBasis:round10(costBasis),marginPct:Math.max(0,Math.round((recommended-costBasis)/Math.max(costBasis,1)*100)),rationale:String(parsed.rationale||''),provider:'Google Gemini '+result.model,multimodal:!!image});
  } catch(error) { return send(res,error.statusCode||500,{error:error.message||'Unable to generate price suggestion.'}); }
}
