// Dos cultivos de hoja de las mismas especies que betarraga y nabo.
// Comparten la cubierta reproductiva. Cambian la reserva y la roseta.
import {v,y,offset,polar,curva,tinta,cos,sin,PI,tau,max} from './malla.js'
import {semilla} from './subterraneo.js'
import {eje,oro,tira,flor,lamina} from './organos.js'
export function modelar(b){
 const {e,m,parte,r,t,color,variante:V,estres}=b,ac=e.clave==='F101'
 const alza=curva(t,.8,2.05),base=v(.003*sin(PI*alza),alza*.017,0)
 if(t<2.05){
  const ex=1-curva(t,1.42,2.05),[h,w,d]=e.mm
  semilla(m,{h,w,d,i:ac?4:5},offset(base,y,h*.0005*ex),curva(t,.12,1.06),r,base,ex)
 }
 if(!alza)return
 m.tallo([v(),base],.00089*alza+.0057*curva(t,2,5.7),0x9eb96b,.001*alza+.004*curva(t,2,6))
 for(let a of [0,PI]){let u=curva(t,1.22,2.04)*(1-curva(t,3.13,4.21));lamina(b,m,base,a,.018*u,(ac?.003:.008)*u,.28,.11,0x83af43,'cot')}
 const N=ac?14:22
 for(let i=0;i<N;i++){
  const k=i/N,esc=curva(t,1.83+4.43*k,3.09+4.45*k)
  if(!esc)continue
  const activo=i===3,src=activo?parte:m
  const a=oro*i+.37,D=polar(a),S=polar(a+PI/2),inclin=.56+.93*k+(r(i)-.5)*.27-.43*estres
  const longitud=(ac?.29:.215)*esc*(.83+.33*r(i+37))*(.83+.24*sin(PI*k))
  const cuello=ac?.33:.28,vena=ac?color:V?0xc57b8f:0xe0ecaa
  const pigmento=ac?tinta(0x1d5337,0x729639,.21+.62*k):tinta(color,0x699f44,V?.15*k:.22*k)
  const arco=eje(m.lod?14:32,u=>offset(base,D,longitud*(u*cos(inclin)+.18*u*u),y,longitud*(u*sin(inclin)-u**3*(.26+.27*estres)),S,longitud*.026*sin(PI*u)))
  const inicioHoja=src.pos.length/3
  let radio=longitud*(ac?.021:.008)
  src.tallo(arco.path,radio,vena,radio*.057,8,'raquis')
  if(activo)b.ancla=arco(.19)
  const Nl=[52,35,23][m.lod],K=[7,5,3][m.lod]
  function punto(u,q){
   const ancho=longitud*(ac?.231:.19)*max(0,sin(PI*u))**.61
   const lobulo=ac?1+.035*sin(37*u+q):.67+.32*cos(42*u+q*.54)+.082*sin(84*u+q)
   const alto=ancho*(q*q*(.16+.086*cos(29*u+q))+(ac?.081:.028)*sin(36*u)*sin(11*q))
   return offset(arco(cuello+u*(1-cuello)),S,ancho*lobulo*q,y,alto)
  }
  src.banda(Nl,2*K+1,(u,_,j)=>{const q=j/K-1;src.punto(punto(u,q),tinta(pigmento,vena,.045+.16*(1-Math.abs(q))),.88+.09*sin(29*u+j))},false)
  if(!src.limbo('h'+i,'plana',esc)&&m.lod<2)for(let j=0;j<6;j++)for(let s of [-1,1]){
   const n=.042+j*.142
   src.tallo(tira(7,q=>punto(n+.102*q,q*.87*s)),radio*.142,tinta(pigmento,vena,.7),.000034*esc,4)
  }
  src.foliar(inicioHoja,'h'+i)
 }
 const espiga=curva(t,7.03,8)
 if(espiga){
  const vara=eje(14,u=>offset(base,y,.52*u*espiga,polar(1),.043*u*u*espiga))
  m.tallo(vara.path,.0042*espiga,0x739037,.0012*espiga)
  for(let j=0;j<12;j++){
   const o=vara(.36+.052*j),fin=offset(o,polar(j*oro),.087*espiga,y,.073*espiga)
   m.tallo([o,fin],.0015*espiga,0x78953b,.00058*espiga)
   if(ac)for(let k=0;k<7;k++)m.huevo(o.clone().lerp(fin,.45+k*.09),.002*espiga,.003*espiga,.002*espiga,0xb8bb59)
   else flor(b,fin,j,.008*espiga,0xffdf38,4)
  }
 }
}
