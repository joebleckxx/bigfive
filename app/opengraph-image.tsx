import { ImageResponse } from 'next/og';
export const alt = 'tellmejoe. — free personality test, $1 full report';
export const size = { width:1200, height:630 };
export const contentType = 'image/png';
export default function SocialImage() {
  return new ImageResponse(<div style={{width:'100%',height:'100%',display:'flex',flexDirection:'column',justifyContent:'center',padding:'80px',background:'#0b0c14',color:'#eeeaf4',fontFamily:'sans-serif'}}>
    <div style={{fontSize:36,color:'#65d89c',marginBottom:36}}>tellmejoe.</div>
    <div style={{fontSize:68,fontWeight:700,lineHeight:1.1}}>Find your personality type</div>
    <div style={{fontSize:68,fontWeight:700,color:'#b9b2ff',lineHeight:1.1}}>in a few minutes.</div>
    <div style={{fontSize:30,marginTop:36}}>25 questions · Free test · No account</div>
    <div style={{fontSize:30,marginTop:16,color:'#65d89c'}}>Full report: $1 USD, once. No subscription.</div>
  </div>,size);
}
