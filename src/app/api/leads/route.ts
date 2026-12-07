import { createHmac } from 'node:crypto';
import { validateLead } from '../../../lib/leads';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 30;
const headers = {'Cache-Control':'no-store'};
function configured() {
  return process.env.LEADS_ENABLED === 'true' && /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(process.env.GOOGLE_SHEETS_WEBHOOK_URL || '') && (process.env.GOOGLE_SHEETS_WEBHOOK_SECRET || '').length >= 32;
}
export async function GET() { return Response.json({enabled:configured()},{headers}); }
export async function POST(req: Request) {
  if (!configured()) return Response.json({error:'Slanje upita trenutno nije dostupno. Pokušajte ponovo kasnije.'},{status:503,headers});
  const allowed = ['https://dubaibusinessbalkan.vercel.app','https://dubaibusinessbalkan.com','https://www.dubaibusinessbalkan.com'];
  if (!allowed.includes(req.headers.get('origin') || '')) return Response.json({error:'Neispravan izvor upita.'},{status:403,headers});
  if (!req.headers.get('content-type')?.startsWith('application/json')) return Response.json({error:'Neispravan format upita.'},{status:415,headers});
  // Limit the stream itself, not just the client-controlled Content-Length.
  let body='';const reader=req.body?.getReader();let size=0;
  if (!reader) return Response.json({error:'Prazan upit.'},{status:400,headers});
  const decoder=new TextDecoder();
  try {
    while (true) {const {value,done}=await reader.read();if(done)break;size+=value.byteLength;if(size>16384){await reader.cancel();return Response.json({error:'Upit je predugačak.'},{status:413,headers});}body+=decoder.decode(value,{stream:true});}
    body+=decoder.decode();
  } catch {return Response.json({error:'Pokušajte ponovo.'},{status:400,headers});}
  let lead: ReturnType<typeof validateLead>;
  try {lead=validateLead(JSON.parse(body));}catch(error){return Response.json({error:error instanceof SyntaxError?'Neispravan upit.':(error as Error).message},{status:400,headers});}
  const secret=process.env.GOOGLE_SHEETS_WEBHOOK_SECRET!;
  const ip=req.headers.get('x-vercel-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
  const ipHash=createHmac('sha256',secret).update(ip).digest('hex');
  const payload=JSON.stringify({...lead,receivedAt:new Date().toISOString(),ipHash});
  const timestamp=Date.now().toString();
  const signature=createHmac('sha256',secret).update(timestamp+'.'+payload).digest('hex');
  try {
    const response=await fetch(process.env.GOOGLE_SHEETS_WEBHOOK_URL!,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({timestamp,payload,signature}),redirect:'follow',signal:AbortSignal.timeout(20000),cache:'no-store'});
    const result=await response.json();
    if (result.code==='rate_limit') return Response.json({error:'Poslali ste više upita u kratkom periodu. Pokušajte ponovo za sat vremena.'},{status:429,headers});
    if (!response.ok || result.ok!==true || result.eventId!==lead.eventId) throw new Error('Write not confirmed');
    return Response.json({ok:true,eventId:lead.eventId},{headers});
  } catch {
    // Never log contact information, shared secrets or the webhook response.
    return Response.json({error:'Nismo dobili potvrdu prijema. Pokušajte ponovo; isti upit neće biti dupliran.'},{status:502,headers});
  }
}
