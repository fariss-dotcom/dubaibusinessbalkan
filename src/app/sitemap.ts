import type {MetadataRoute} from 'next';
import {services} from '@/content/services';
import {articles} from '@/content/articles';
export const dynamic='force-static';
export default function sitemap():MetadataRoute.Sitemap{const base='https://dubaibusinessbalkan.com';return [{url:base+'/',lastModified:'2026-12-27',priority:1},{url:base+'/blog',lastModified:'2026-12-27',priority:0.6},...services.map(s=>({url:base+'/'+s.slug,lastModified:'2026-12-27',priority:0.8})),...articles.map(a=>({url:base+'/blog/'+a.slug,lastModified:a.date,priority:0.6}))]}
