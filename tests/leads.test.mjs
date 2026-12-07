import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {createHmac,randomUUID} from 'node:crypto';
import {validateLead} from '../src/lib/leads.ts';
import ts from 'typescript';
const routeSource=fs.readFileSync(new URL('../src/app/api/leads/route.ts',import.meta.url),'utf8').replace("'../../../lib/leads'",JSON.stringify(new URL('../src/lib/leads.ts',import.meta.url).href));
const compiled=ts.transpileModule(routeSource,{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText;
const api=await import('data:text/javascript;base64,'+Buffer.from(compiled).toString('base64'));
const input=()=>({eventId:randomUUID(),name:'TEST Integration',phone:'+387 61 000 000',email:'test@example.com',country:'Bosna i Hercegovina',service:'Otvaranje kompanija',timeline:'Što prije',message:'TEST',consent:true,website:'',attribution:{utm_source:'test'},page:'/'});
test('validates required fields, selections and consent',()=>{
 assert.equal(validateLead(input()).phone,'+387 61 000 000');
 for(const change of [{consent:false},{website:'bot'},{phone:'abc1234'},{email:'bad'},{country:'unknown'},{eventId:'bad'},{message:'x'.repeat(3001)},{page:'https://evil.example'}]) assert.throws(()=>validateLead({...input(),...change}));
 assert.deepEqual(validateLead({...input(),attribution:{utm_source:'test',secret:'ignore'}}).attribution,{utm_source:'test'});
});
function receiver(){
 const secret='test-only-secret-'.repeat(4), rows=[], props=new Map([['WEBHOOK_SECRET',secret],['SPREADSHEET_ID','test']]);let held=false,fail=false;
 const sheet={getLastRow:()=>rows.length+1,getMaxRows:()=>1000,getRange:(row,col)=>({getValue:()=>col===1?'ID upita':'Saglasnost',createTextFinder:id=>({matchEntireCell:()=>({findNext:()=>rows.find(r=>r[0]===id)||null})}),setValues:([values])=>{if(fail)throw Error('offline');rows.push(values)},setNumberFormat:()=>{},setDataValidation:()=>{}})};
 const ctx=vm.createContext({Date,JSON,Object,String,Number,Math,ContentService:{MimeType:{JSON:'json'},createTextOutput:text=>({setMimeType:()=>JSON.parse(text)})},Utilities:{Charset:{UTF_8:'utf8'},computeHmacSha256Signature:(value,key)=>Array.from(createHmac('sha256',key).update(value).digest())},PropertiesService:{getScriptProperties:()=>({getProperty:k=>props.get(k),setProperty:(k,v)=>props.set(k,v),getProperties:()=>Object.fromEntries(props),deleteProperty:k=>props.delete(k)})},LockService:{getScriptLock:()=>({tryLock:()=>{if(held)return false;held=true;return true},hasLock:()=>held,releaseLock:()=>{held=false}})},SpreadsheetApp:{openById:()=>({getSheetByName:()=>sheet}),flush:()=>{},newDataValidation:()=>({requireValueInList:()=>({setAllowInvalid:()=>({build:()=>({})})})})}});
 vm.runInContext(fs.readFileSync(new URL('../integrations/google-sheets/Code.gs',import.meta.url),'utf8'),ctx);
 function send(p,override={}){const timestamp=String(Date.now()),payload=JSON.stringify({...validateLead(p),receivedAt:new Date().toISOString(),ipHash:'a'.repeat(64)});const signature=createHmac('sha256',secret).update(timestamp+'.'+payload).digest('hex');return ctx.doPost({postData:{contents:JSON.stringify({timestamp,payload,signature,...override})}});}
 return{send,rows,setFail:v=>{fail=v},ctx};
}
test('receiver appends once, escapes formulas, maps all fields and preserves retry',()=>{
 const r=receiver(), p={...input(),name:'=IMPORTXML("bad")',message:'@formula'};
 assert.equal(r.send(p).ok,true);assert.equal(r.send(p).ok,true);assert.equal(r.rows.length,1);
 assert.equal(r.rows[0].length,22);assert.equal(r.rows[0][2][0],"'");assert.equal(r.rows[0][3],"'+387 61 000 000");assert.equal(r.rows[0][8],"'@formula");assert.equal(r.rows[0][9],'Novi');assert.equal(r.rows[0][13],'test');assert.equal(r.rows[0][21],'Da');
});
test('receiver rejects unsigned, stale and throttled requests',()=>{
 const r=receiver();assert.equal(r.send(input(),{signature:'0'.repeat(64)}).ok,false);assert.equal(r.send(input(),{timestamp:'1000000000000'}).ok,false);assert.equal(r.rows.length,0);
 for(let i=0;i<5;i++)assert.equal(r.send(input()).ok,true);
 assert.equal(r.send(input()).code,'rate_limit');assert.equal(r.rows.length,5);
});
test('write failures never report success and release the lock for retry',()=>{
 const r=receiver(),p=input();r.setFail(true);assert.equal(r.send(p).ok,false);assert.equal(r.rows.length,0);
 r.setFail(false);assert.equal(r.send(p).ok,true);assert.equal(r.rows.length,1);
});
test('API gates configuration and validates origin, size, signature and receiver confirmation',async()=>{
 const saved={...process.env},realFetch=globalThis.fetch;
 const request=(body=input(),origin='https://dubaibusinessbalkan.vercel.app')=>new Request('https://dubaibusinessbalkan.vercel.app/api/leads',{method:'POST',headers:{origin,'content-type':'application/json'},body:JSON.stringify(body)});
 try{
  delete process.env.LEADS_ENABLED;assert.equal((await api.POST(request())).status,503);
  process.env.LEADS_ENABLED='true';process.env.GOOGLE_SHEETS_WEBHOOK_URL='https://script.google.com/macros/s/test/exec';process.env.GOOGLE_SHEETS_WEBHOOK_SECRET='testing-secret-'.repeat(4);
  assert.equal((await api.GET()).status,200);
  assert.equal((await api.POST(request(input(),'https://other.example'))).status,403);
  assert.equal((await api.POST(request({...input(),message:'x'.repeat(17000)}))).status,413);
  assert.equal((await api.POST(request({...input(),consent:false}))).status,400);
  globalThis.fetch=async(url,options)=>{
   const e=JSON.parse(options.body);assert.equal(e.signature,createHmac('sha256',process.env.GOOGLE_SHEETS_WEBHOOK_SECRET).update(e.timestamp+'.'+e.payload).digest('hex'));
   const p=JSON.parse(e.payload);assert.equal(p.ipHash.length,64);return Response.json({ok:true,eventId:p.eventId});
  };
  assert.equal((await api.POST(request())).status,200);
  globalThis.fetch=async()=>Response.json({ok:false});assert.equal((await api.POST(request())).status,502);
  globalThis.fetch=async()=>Response.json({ok:true,eventId:'wrong'});assert.equal((await api.POST(request())).status,502);
  globalThis.fetch=async()=>{throw Error('network')};assert.equal((await api.POST(request())).status,502);
 }finally{globalThis.fetch=realFetch;for(const key of ['LEADS_ENABLED','GOOGLE_SHEETS_WEBHOOK_URL','GOOGLE_SHEETS_WEBHOOK_SECRET']){if(saved[key]===undefined)delete process.env[key];else process.env[key]=saved[key];}}
});
