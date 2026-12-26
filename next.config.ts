import type { NextConfig } from 'next';
const config: NextConfig = {poweredByHeader:false,images:{formats:['image/avif','image/webp']},async headers(){return [{source:'/:path*',has:[{type:'host',value:'.*\\.vercel\\.app'}],headers:[{key:'X-Robots-Tag',value:'noindex, follow'}]}]}};
export default config;
