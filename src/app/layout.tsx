import type { Metadata } from 'next';
import './globals.css';
export const metadata: Metadata = {
 metadataBase: new URL('https://dubaibusinessbalkan.com'),
 title: 'Dubai Business Balkan | Otvaranje firme, vize i poslovanje u UAE',
 description: 'Vaš poslovni partner za Dubai. Otvaranje kompanija, rezidentne vize, bankovni računi i podrška pri preseljenju. Zakažite besplatne konsultacije na našem jeziku.',
 alternates: { canonical: '/' }, robots: { index: false, follow: false },
 openGraph: {title:'Dubai Business Balkan',description:'Poslujte. Investirajte. Živite u Dubaiju.',locale:'bs_BA',type:'website',images:[{url:'/logo.png',width:2176,height:768}]}
};
export default function RootLayout({children}:{children:React.ReactNode}) {return <html lang="bs"><body>{children}</body></html>}
