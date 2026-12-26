import type { Metadata } from 'next';
import './globals.css';
export const metadata: Metadata = {
 metadataBase: new URL('https://dubaibusinessbalkan.com'),
 title: 'Otvaranje firme u Dubaiju i UAE | Dubai Business Balkan',
 description: 'Vaš poslovni partner za Dubai. Otvaranje kompanija, rezidentne vize, bankovni računi i podrška pri preseljenju. Zakažite besplatne konsultacije na našem jeziku.',
 alternates: { canonical: '/' }, robots: { index: process.env.VERCEL_ENV !== 'preview', follow: true, googleBot: { index: process.env.VERCEL_ENV !== 'preview', follow: true, 'max-image-preview': 'large' } },
 openGraph: {title:'Dubai Business Balkan',description:'Poslujte. Investirajte. Živite u Dubaiju.',locale:'bs_BA',type:'website',images:[{url:'/logo.png',width:2176,height:768}]}
};
export default function RootLayout({children}:{children:React.ReactNode}) {return <html lang="bs"><body>{children}</body></html>}
