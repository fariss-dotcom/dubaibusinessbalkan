import type {MetadataRoute} from 'next';
export const dynamic='force-static';
export default function robots():MetadataRoute.Robots{return {rules:process.env.VERCEL_ENV==='preview'?{userAgent:'*',disallow:'/'}:{userAgent:'*',allow:'/',disallow:'/api/'},sitemap:'https://dubaibusinessbalkan.com/sitemap.xml'}}
