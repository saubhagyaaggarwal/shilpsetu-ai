import {send} from './_common.js';
export default async function handler(req,res) {
  if (req.method!=='GET') return send(res,405,{ok:false,error:'Method not allowed.'});
  return send(res,200,{ok:true,configured:!!process.env.GEMINI_API_KEY,model:'gemini-3.5-flash-lite',message:process.env.GEMINI_API_KEY?'Gemini is configured.':'AI key not set; marketplace remains available.'});
}
