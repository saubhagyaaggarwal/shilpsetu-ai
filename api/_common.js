export function send(res,status,body) {
  res.statusCode=status;
  res.setHeader('Content-Type','application/json; charset=utf-8');
  res.end(JSON.stringify(body));
}
export function parseDataUrl(value) {
  if (typeof value!=='string') return null;
  const match=value.match(/^data:([^;,]+);base64,([A-Za-z0-9+/=]+)$/);
  return match ? {mimeType:match[1],data:match[2]} : null;
}
export function getText(data) {
  return (data?.candidates?.[0]?.content?.parts||[]).map(p=>typeof p?.text==='string'?p.text:'').join('\n').trim();
}
export function parseJson(text) {
  const raw=String(text||'').trim();
  try { return JSON.parse(raw); } catch {}
  const fenced=raw.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenced) { try { return JSON.parse(fenced[1]); } catch {} }
  const start=raw.indexOf('{'), end=raw.lastIndexOf('}');
  if (start>=0 && end>start) { try { return JSON.parse(raw.slice(start,end+1)); } catch {} }
  return null;
}
export async function askGemini(prompt,image) {
  const key=process.env.GEMINI_API_KEY;
  if (!key) {
    const error=new Error('GEMINI_API_KEY is not configured. The marketplace interface remains available without live AI.');
    error.statusCode=503; throw error;
  }
  const model='gemini-3.5-flash-lite';
  const parts=[];
  if (image) parts.push({inline_data:{mime_type:image.mimeType,data:image.data}});
  parts.push({text:prompt});
  const response=await fetch('https://generativelanguage.googleapis.com/v1beta/models/'+encodeURIComponent(model)+':generateContent',{
    method:'POST',
    headers:{'x-goog-api-key':key,'Content-Type':'application/json'},
    body:JSON.stringify({
      contents:[{role:'user',parts}],
      generationConfig:{temperature:0.2,maxOutputTokens:700}
    })
  });
  const data=await response.json();
  if (!response.ok) {
    const error=new Error(data?.error?.message||('Gemini returned HTTP '+response.status));
    error.statusCode=response.status>=500?502:response.status; throw error;
  }
  const text=getText(data);
  if (!text) { const error=new Error('Gemini returned an empty response.'); error.statusCode=502; throw error; }
  return {text,model};
}
