export const countries = ['Bosna i Hercegovina','Hrvatska','Srbija','Crna Gora','Slovenija','Sjeverna Makedonija','Njemačka','Austrija','Švicarska','UAE','Druga država'];
export const services = ['Otvaranje kompanija','Vize i rezidentnost','Bankovni računi','Krediti i finansiranje','Nekretnine i investicije','Poslovno savjetovanje','Računovodstvo i porezi','Preseljenje u Dubai','Više usluga / nisam siguran'];
export const timelines = ['','Što prije','U naredna 3 mjeseca','Za 3–6 mjeseci','Tek istražujem mogućnosti'];
export const attributionKeys = ['utm_source','utm_medium','utm_campaign','utm_content','utm_term','gclid','fbclid'] as const;
export function validateLead(input: unknown) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw new Error('Neispravan upit.');
  const p = input as Record<string, unknown>;
  const text = (key: string, max: number, min = 0) => {
    if (typeof p[key] !== 'string') throw new Error('Provjerite obavezna polja.');
    const value = (p[key] as string).trim();
    if (value.length < min || value.length > max || /[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(value)) throw new Error('Provjerite unesene podatke.');
    return value;
  };
  const eventId = text('eventId',36,36);
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(eventId)) throw new Error('Osvježite stranicu i pokušajte ponovo.');
  const name=text('name',120,3), phone=text('phone',25,7), email=text('email',254,5);
  if (!/^[+0-9 ()-]+$/.test(phone) || phone.replace(/\D/g,'').length < 7 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('Provjerite telefon i email adresu.');
  const country=text('country',60),service=text('service',80),timeline=text('timeline',80),message=text('message',3000);
  if (!countries.includes(country) || !services.includes(service) || !timelines.includes(timeline) || p.consent !== true || p.website !== '') throw new Error('Provjerite podatke i saglasnost.');
  const attribution: Record<string,string> = {};
  const a = p.attribution && typeof p.attribution==='object' ? p.attribution as Record<string,unknown> : {};
  for (const key of attributionKeys) if (typeof a[key] === 'string') attribution[key]=(a[key] as string).slice(0,500);
  const page=text('page',200);
  if (!/^\/(?!\/)[a-zA-Z0-9/_-]*$/.test(page)) throw new Error('Neispravna stranica upita.');
  return {eventId,name,phone,email,country,service,timeline,message,consent:true,attribution,page};
}
