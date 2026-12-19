import {Malla,v,y,offset,polar,curva,tinta,cos,sin,PI,tau,max,min,azar} from './malla.js'
import {embrion} from './organos.js'
import {perfil} from './cultivos.js'
const oro=2.39996323
export function semilla(m,e,o,abrir,r,anclaje,escala=1){
 const {i}=e,h=e.h*.0005*escala,w=e.w*.0005*escala,d=e.d*.0005*escala,c=[0xa57943,0xa85e32,0xb89457,0x84613d,0x886036,0x413129][i]
 if(abrir)embrion(m,anclaje,o,min(w,h,d)*.38*abrir)
 if(i===4){
  for(let j=0;j<16;j++){
   const a=j*oro,b=j*.52,k=j<4?.64:.38,p=offset(o,polar(a),w*.61*cos(b),y,h*.55*sin(b))
   m.huevo(p,w*k,h*k,d*k,tinta(c,0xe2bf80,r(j)*.7),11,(q,u,a)=>{q.multiplyScalar(1+.15*sin(18*a+14*u))})
  }
  for(let j=0;j<3;j++){
   let a=j*2.09,p=offset(o,polar(a),w*.78,y,.0003*escala)
   m.huevo(p,.00079*escala,.00075*escala,.00076*escala,0x513421,9)
   for(let k=0;k<12;k++)m.huevo(offset(p,polar(a+PI/2),.00069*escala*cos(k*.524),y,.00071*escala*sin(k*.524)),.00027*escala,.00034*escala,.00028*escala,0xc69d65,7)
  }
  return
 }
 const point=(u,a,side=0)=>{
  const f=max(.0001,sin(u*PI)),bend=[.19,.054,.03,.24,0,.02][i],q=i===3?min(1,u/.68):u
  let R=i===3?(u<.68?.098+.87*sin(q*PI)**.7:.098):f**(i===0?.63:.5)
  const ribs=[.11,.016,.034,.102,0,.027][i],k=1+ribs*cos(a*(i===0?9:12)+u*.76)+.013*sin(92*u)*sin(a*55)
  return offset(o,v(1,0,0),w*(R*cos(a)*k+bend*f)*(i===1?1+.058*cos(3*a+2*u):1),y,h*(2*u-1),v(0,0,1),d*R*sin(a)*k+side*abrir*w*.52*(1-u)**2)
 }
 for(let s of [-1,1]){
  m.banda(40,43,(u,_,j,k)=>{
   const a=s*PI*j/42
   const pigmento=i===2&&Math.abs(cos(a))>.76?0xe3c797:i===5?0x8f6043:0xddbf89
   const t=i===5?.08+.23*Math.abs(cos(a*31)*sin(u*PI*23)):i===2&&Math.abs(cos(a))>.76?.86:.05+.21*r('s'+j+k)+.13*cos(a*9+u*.8)
   m.punto(point(u,a,s),tinta(c,pigmento,t))
  },false)
 }
 if(abrir)m.huevo(offset(o,y,-.4*h),.42*w*abrir,.54*h*abrir,.44*d*abrir,0xf4e5b8,10)
 if(i===1||i===5){
  const p=point(.22,.95,1)
  m.huevo(p,w*.152,h*.095,d*.111,0xce9a61,10)
  m.huevo(offset(p,y,-h*.03),w*.093,h*.053,d*.12,0x684427,9)
 }
 if(i===0||i===3)for(let j=0;j<9;j++)for(let k=1;k<15;k++){
  const a=j*tau/9,u=k*(i===0?.062:.043),p=point(u,a,sin(a)>0?1:-1)
  m.tallo([p,offset(p,polar(a),w*(i===0?.19:.083),y,w*.085)],w*.037,0xc5a168,w*.01,4)
 }
 if(i===2)for(let s of [-1,1])for(let j of [-.55,0,.55]){
  const a=Math.acos(j)*s
  m.tallo(Array.from({length:23},(_,k)=>point(.025+k*.043,a,s)),.000067*escala,0xe3bc7d,.000043*escala)
 }
}
function ancho(i,u,variante){
 if(i===0)return (.95-.84*u**1.24)*(1-.4*u**9)
 if(i===2)return (1-.945*u**.84)
 if(i===3)return .84-.73*u**1.56
 if(i===1&&variante)return (.86+.14*sin(PI*u)-.92*u**4)
 return (.06+.95*max(0,sin(PI*u))**(i===4?.55:.49))
}
export function raiz(b){
 const {m,e,t,r,variante,origen:O}=b,i=e.i,{l,r:R,c}=perfil(e,variante)
 const emerge=curva(t,.15,2),largo=(.036*emerge+(l-.036)*curva(t,1.74,5.87)),engorde=curva(t,3.25,7.05)
 if(!largo)return
 const maxR=.00072*emerge+.0016*curva(t,2,4)+R*engorde*.93
 const delgado=i===0||i===2||i===3||i===1&&variante
 const curvaRaiz=u=>offset(O,y,-u*largo,v(1,0,0),largo*(.017*sin(u*5)*u+.035*u*u*(r(96)-.5)),v(0,0,1),largo*.011*sin(u*7))
 const radio=(u,a)=>maxR*ancho(i,u,variante)*(delgado?.27+.73*curva(u,0,.074):1)*(1+.016*sin(7*a+u*3)+.024*sin(u*24+i)+.006*sin(u*183))
 const P=(u,a,f=1)=>offset(curvaRaiz(u),polar(a),radio(u,a)*f)
 const color=(u,a)=>{
  let base=tinta(0xf2dbac,c,curva(t,2.98,4.66))
  if(i===1&&!variante)base=tinta(base,0xffeee0,curva(u,.79,.96))
  if(i===5&&!variante)base=tinta(base,0x90436f,(1-curva(u,.29+.024*sin(a*4),.49)) * engorde)
  return tinta(base,0x81512a,.04+.06*sin(66*u+a)+.024*cos(19*a+u))
 }
 const start=m.pos.length/3
 m.banda(m.lod?26:62,m.lod?16:38,(u,a)=>m.punto(P(u,a),color(u,a),.89+.1*sin(3*a+u)))
 for(let tip of [0,1])m.banda(2,32,(u,a)=>m.punto(P(tip,a,1-u),color(tip,a)))
 const tail=(i===1&&!variante?.081:.074)*curva(t,1,5.5)
 if(tail)m.tallo(Array.from({length:12},(_,k)=>offset(curvaRaiz(1),y,-tail*k/11,v(1,0,0),tail*.058*sin(.88*k))),radio(1,0),0xe3c698,.00016)
 for(let j=0;j<(m.lod?19:48);j++){
  const u=.09+.89*r(j+200),a=(j%2)*PI+(i===3?j*oro:.58*r(j))+.27
  const g=curva(t,1.12+u*1.75,2.83+u*1.97)
  if(!g)continue
  const q=P(u,a,.78),w=radio(u,a),ext=g*(.013+.043*r(j+36))*(i===1?.63:1)
  if(engorde&&w>.002){
   const arc=.2+.45*r('sc'+j)
   m.tallo(Array.from({length:7},(_,k)=>P(u+.002*sin(k),a+arc*(k/6-.5),1-.13*Math.abs(k-3)/3)),min(.00072,w*.045),tinta(color(u,a),0x693b21,.33),.00008,4)
  }
  if(j%3&&i!==3||u<.39&&(i===1||i===4||i===5))continue
  const path=Array.from({length:9},(_,k)=>offset(q,polar(a+.21*sin(k*1.5+j)),ext*Math.sqrt(k/8)*.52,y,-ext*k/8))
  m.tallo(path,.00048*g,0xdabc85,.00004,5)
  if(!m.lod)for(let k=2;k<8;k++)m.tallo([path[k],offset(path[k],polar(k*oro),ext*.13,y,-ext*.22)],.000106*g,0xe6d2aa,.000017,3)
 }
 m.organo('reserva',O,start,{foco:curvaRaiz(.47).toArray(),longitud:largo})
}
export function suelo(e,t,variante,key){
 const g=new Malla(),{l,r:R}=perfil(e,variante),a=max(.09,l*.56,R*2.64),h=l+.102,z=-R*1.19
 const r=k=>azar(key,k)
 // El perfil se retira por debajo de la corona. El labio superior sigue en contacto con ella.
 const borde=(u,x)=>z+(1-curva(u,0,.16))*(-z+.002)*Math.exp(-x*x*1.65)

 const col=u=>tinta(0x624435,0x95633c,1-u)
 g.banda(16,38,(u,_,j)=>{let x=j/37;g.punto(v((2*x-1)*a,-h*u,borde(u,2*x-1)-.002*r(j+u)*u),col(u),.75+.28*r('g'+j+u))},false)
 for(let s of [-1,1])g.banda(8,18,(u,_,j)=>g.punto(v(s*a,-u*h,borde(u,1)*(1-j/17)+(z-a*.65)*j/17),tinta(0x694835,0x432c23,u),.93+.08*r(j+u)),false)
 g.banda(8,18,(u,_,j)=>g.punto(v(a*(2*j/17-1),-u*h,z-a*.65),0x624634),false)
 g.banda(2,10,(u,_,j)=>g.punto(v(a*(2*j/9-1),-h,z-a*.65*u),0x654534),false)
 g.banda(6,38,(u,_,j)=>g.punto(v((2*j/37-1)*a,0,borde(0,2*j/37-1)*(1-u)+(z-a*.65)*u),0x614431,.77+.33*r(j+u)),false)
 for(let j=0;j<350;j++){
  const u=r(j*3+1),w=a*(.006+.019*r(j*3+2))
  g.huevo(v((r(j*3)*2-1)*a,-h*u,borde(u,r(j*3)*2-1)),w,w*.65,w*.55,tinta(col(u),j%7?0x51321e:0xd1a977,r(j+81)*.68),5)
 }
 for(let j=0;j<60;j++){let w=a*(.016+.029*r(j+54));g.huevo(v((r(j)*2-1)*a,0,z-r(j+87)*a*.59),w,w*.67,w,0x755334,6)}
 return g
}
