/** Publish routes only after real content is approved. Do not add drafts to sitemap. */
export const plannedRoutes = ['otvaranje-firme-u-dubaiju','free-zone','mainland','offshore','rezidentna-viza','golden-visa','bankovni-racuni','krediti','nekretnine','porezi-u-dubaiju','racunovodstvo','poslovno-savjetovanje','blog'] as const;
export const locales = ['bs','hr','sr','en'] as const;
export type Lead = {name:string;phone:string;email:string;country:string;service:string;timeline?:string;message?:string;consent:boolean;attribution:Partial<Record<'utm_source'|'utm_medium'|'utm_campaign'|'utm_content'|'utm_term'|'gclid'|'fbclid',string>>;eventId:string};
