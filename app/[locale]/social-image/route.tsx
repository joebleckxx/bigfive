import { ImageResponse } from 'next/og';
import { getTranslations } from 'next-intl/server';
import { locales } from '@/i18n/routing';

export async function GET(_request: Request, { params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!locales.some(value => value === locale)) return new Response(null, {status:404});
  const [home, pay] = await Promise.all([
    getTranslations({locale, namespace:'Home'}),
    getTranslations({locale, namespace:'Pay'}),
  ]);
  return new ImageResponse(<div style={{width:'100%',height:'100%',display:'flex',flexDirection:'column',justifyContent:'center',padding:'64px',background:'#0b0c14',color:'#eeeaf4',fontFamily:'sans-serif'}}>
    <div style={{fontSize:36,color:'#65d89c',marginBottom:28}}>tellmejoe.</div>
    <div style={{fontSize:58,fontWeight:700,lineHeight:1.1}}>{home('landing.headline')}</div>
    <div style={{fontSize:58,fontWeight:700,color:'#b9b2ff',lineHeight:1.1}}>{home('landing.headlineAccent')}</div>
    <div style={{fontSize:28,marginTop:28}}>{home('landing.questions')}</div>
    <div style={{fontSize:28,marginTop:16,color:'#65d89c'}}>{home('reportOffer.body')}</div>
    <div style={{fontSize:24,marginTop:12}}>{pay('note')}</div>
  </div>,{width:1200,height:630});
}
