import type {Metadata} from 'next';
import Link from 'next/link';
import GuideShell from '@/components/GuideShell';
import {articles} from '@/content/articles';
export const metadata:Metadata={title:'Blog i vodiči za poslovanje u Dubaiju | Dubai Business Balkan',description:'Praktični vodiči za planiranje firme u UAE, pripremu konsultacija i budžet prve godine poslovanja.',alternates:{canonical:'/blog'},openGraph:{title:'Blog i vodiči za poslovanje u Dubaiju',url:'/blog',description:'Pripremite se za poslovni početak u UAE.',images:['/logo.png']}};
export default function Blog(){return <GuideShell><main id="main"><section className="guide-hero"><div className="wrap"><div className="eyebrow mint">ZNANJE ZA VAŠ SLJEDEĆI KORAK</div><h1>Poslovanje u Dubaiju, jasnije.</h1><p>Praktični vodiči za odluke koje prethode osnivanju kompanije.</p></div></section><section className="guide-body"><div className="wrap guide-related"><div>{articles.map(a=><Link href={'/blog/'+a.slug} key={a.slug}><small>27.12.2026. / PRIPREMA POSLOVANJA</small><h2>{a.title}</h2><p>{a.description}</p><span>Pročitajte vodič →</span></Link>)}</div></div></section></main></GuideShell>}
