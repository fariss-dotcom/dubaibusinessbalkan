// Deploy as a Google Apps Script web app, execute as owner.
// Script properties: SPREADSHEET_ID and WEBHOOK_SECRET (at least 32 characters).
function json_(value) { return ContentService.createTextOutput(JSON.stringify(value)).setMimeType(ContentService.MimeType.JSON); }
function hex_(bytes) { return bytes.map(function(b){return ('0'+((b+256)%256).toString(16)).slice(-2);}).join(''); }
function safe_(value) { var s=String(value == null ? '' : value);return /^[\s]*[=+\-@]/.test(s) ? "'"+s : s; }
function doGet() { return json_({ok:false}); }
function doPost(e) {
  var lock;
  try {
    if (!e || !e.postData || e.postData.contents.length>24000) return json_({ok:false});
    var envelope=JSON.parse(e.postData.contents);
    var props=PropertiesService.getScriptProperties();
    var secret=props.getProperty('WEBHOOK_SECRET');
    if (!secret || secret.length<32 || typeof envelope.payload!=='string' || !/^\d{13}$/.test(envelope.timestamp) || Math.abs(Date.now()-Number(envelope.timestamp))>300000) return json_({ok:false});
    var expected=hex_(Utilities.computeHmacSha256Signature(envelope.timestamp+'.'+envelope.payload,secret,Utilities.Charset.UTF_8));
    if (typeof envelope.signature!=='string' || envelope.signature.length!==expected.length) return json_({ok:false});
    var diff=0;for(var i=0;i<expected.length;i++)diff|=expected.charCodeAt(i)^envelope.signature.charCodeAt(i);
    if(diff!==0)return json_({ok:false});
    var p=JSON.parse(envelope.payload);
    if (!/^[0-9a-f-]{36}$/i.test(p.eventId) || !/^[0-9a-f]{64}$/.test(p.ipHash) || p.consent!==true || typeof p.name!=='string' || typeof p.email!=='string')return json_({ok:false});
    lock=LockService.getScriptLock();if(!lock.tryLock(10000))return json_({ok:false});
    var sheet=SpreadsheetApp.openById(props.getProperty('SPREADSHEET_ID')).getSheetByName('Leadovi');
    if(!sheet || sheet.getRange(1,1).getValue()!=='ID upita' || sheet.getRange(1,22).getValue()!=='Saglasnost')return json_({ok:false});
    var last=sheet.getLastRow();
    // Confirm retries against a durable row, even after a timeout or cache eviction.
    if(last>1 && sheet.getRange(2,1,last-1,1).createTextFinder(p.eventId).matchEntireCell(true).findNext())return json_({ok:true,eventId:p.eventId});
    var hour=String(Math.floor(Date.now()/3600000)), key='rate_'+hour+'_'+p.ipHash, totalKey='total_'+hour;
    var count=Number(props.getProperty(key)||0), total=Number(props.getProperty(totalKey)||0);
    if(count>=5 || total>=200)return json_({ok:false,code:'rate_limit'});
    // Prune expired counters; no raw IP addresses are stored.
    var all=props.getProperties();Object.keys(all).forEach(function(k){if((k.indexOf('rate_')===0||k.indexOf('total_')===0)&&k.split('_')[1]!==hour)props.deleteProperty(k);});
    props.setProperty(key,String(count+1));props.setProperty(totalKey,String(total+1));
    var a=p.attribution||{};
    var row=[p.eventId,new Date(p.receivedAt),p.name,p.phone,p.email,p.country,p.service,p.timeline,p.message,'Novi','','','',a.utm_source,a.utm_medium,a.utm_campaign,a.utm_content,a.utm_term,a.gclid,a.fbclid,p.page,'Da'];
    row=row.map(function(v){return v instanceof Date?v:safe_(v);});
    var target=last+1;if(target>sheet.getMaxRows())sheet.insertRowsAfter(sheet.getMaxRows(),100);
    sheet.getRange(target,1,1,22).setValues([row]);
    sheet.getRange(target,2).setNumberFormat('dd.mm.yyyy hh:mm');
    sheet.getRange(target,10).setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(['Novi','Kontaktiran','Kvalifikovan','Konsultacije zakazane','Ponuda poslana','Klijent','Odustao','Ne kontaktirati'],true).setAllowInvalid(false).build());
    SpreadsheetApp.flush();
    return json_({ok:true,eventId:p.eventId});
  }catch(error){return json_({ok:false});}
  finally{if(lock && lock.hasLock())lock.releaseLock();}
}
