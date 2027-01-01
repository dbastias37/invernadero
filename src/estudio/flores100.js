import {v,y,offset,polar,curva,tinta,cos,sin,PI,tau,max,min} from './malla.js'
import {lamina,tira,oro,embrion,eje} from './organos.js'

// La base local sigue la inclinación del pedicelo. Los pétalos se despliegan
// alrededor de esa base, sin rotar el tallo ni cambiar el punto de inserción.
function corola(m,id,p,a,inclinacion,R,c,abre,seca,ang){
 if(R<.00005)return
 const axis=offset(v(),y,cos(inclinacion),polar(a),sin(inclinacion)),x=polar(a+PI/2),z=x.clone().cross(axis)
 const radial=(w)=>offset(v(),x,cos(w),z,sin(w))
 const P=(r,h,w=0)=>offset(p,radial(w),r*R,axis,h*R)
 const eje=(h)=>P(0,h)
 const disco=(h,w,H,color,N=10)=>m.disco(eje(h),R*w,R*H,R*w,color,N,undefined,[x,axis,z])
 const oroFlor=0xffbf25
 const simple=id===15||id===19||id>=22
 const base=tinta(0x699448,0x977246,seca)
 c=tinta(c,0xcbaa87,seca*.54)
 m.huevo(p,R*.18,R*.19,R*.18,base,simple?5:8,null,[x,axis,z])
 if(abre<.97)disco(.23,.19*(1-abre),.31*(1-abre),tinta(base,c,abre))
 if(abre<.01)return
 const u=abre*(1-.23*seca)
 function petalo(w,l,b,h,angulo,color,tipo='',bicolor=0){
  const D=radial(w),S=radial(w+PI/2),k=1.44*(1-u)+angulo*u,esp=tipo==='serrado'||tipo==='fleco'
  const M=simple?4:m.lod?6:10,N=simple?4:m.lod?4:esp?12:8
  m.petalo(M,N+1,(t,_,j)=>{
   const s=j*2/N-1
   let radio=max(0,sin(t*PI))**.53,onda=.027*sin(8*t+10*s+w)
   if(tipo==='rayos'||esp)radio=(.17+1.1*t)*(1-.15*s*s)
   if(tipo==='punta')radio=radio**1.4
   if(tipo==='ancho')radio*=.54+1.15*t
   let dist=t*l*(.45+.55*u)
   if(esp)dist+=.082*(j%2)*t**4
   if(tipo==='fleco')dist+=.2*(j%2)*t**4
   if(tipo==='rayos')dist-=t**5*(.09*s*s+.032*cos(8*s))
   const ancho=b*s*radio*(.19+.81*u)
   const altura=h+sin(k)*dist+(.15*t*t+.16*s*s*radio+onda)*b-.32*seca*t*t
   const f=offset(p,D,R*dist*cos(k),S,R*ancho,axis,R*altura)
   const ojo=bicolor?curva(t,.2,.52+.063*cos(13*s)):1
   m.punto(f,tinta(tinta(bicolor||color,color,ojo),0xffedd4,.14*t+.052*cos(j*3+w)),.8+.19*t)
  },false)
 }
 if([3,4,5,16,20].includes(id)){
  const n={3:17,4:13,5:8,16:14,20:19}[id],pisos={3:2,4:4,5:1,16:1,20:4}[id]
  for(let s=0;s<pisos;s++)for(let j=0;j<n;j++){
   const w=tau*(j+.51*s)/n+ang
   petalo(w,1-s*.1,.17*(8/n)**.6*(id===5?1.87:id===3?1.48:id===20?1.38:1),s*.048,.05+.19*s+.1*sin(w*5),tinta(c,0xffdc5c,s*.08),id===16?'fleco':id===20?'punta':id===4?'ancho':'rayos')
  }
  const h=.11+.046*pisos,W=id===3?.35:.29
  disco(h,W,.144,id===16?0x4d296b:id===3?0x8d5128:0xc57923,14)
  if(!m.lod)for(let j=0;j<37;j++){
   const k=Math.sqrt(j/37),q=P(k*W,h+.148-.064*k*k,j*oro)
   m.disco(q,R*.037,R*(id===16?.17:.057),R*.037,id===16?0x745797:j%5?oroFlor:0xffdf6c,5)
  }
 }else if(id===6||id===8||id===19){
  // Tubo continuo, garganta pigmentada y limbo dividido en lóbulos.
  const boca=id===8,bocaLarga=boca?1.54:.93
  m.tubo(id===19?5:m.lod?7:12,id===19?10:m.lod?15:boca?32:45,(t,w)=>{
   const s=sin(w),ondula=cos(5*w)
   let r=.13+.057*t+u*(boca?.31*sin(PI*.81*t):.77*t**3)*(1-.075*ondula)
   let altura=bocaLarga*t+t**5*(boca?.24*s+.073*ondula:.16*ondula)
   if(boca){r+=.15*t**4;r*=1-.5*curva(t,.57,.96)*Math.abs(cos(w))}
   const garganta=tinta(boca?0xffc657:id===19?0xfff5e4:0x421036,c,curva(t,.41,.84))
   m.punto(P(r,altura,w),garganta,.89+.11*t+.065*ondula)
  })
  if(boca)for(const s of [-1,1])petalo(s*PI/2,.54,.55,1.27,s===1?.63:-.04,c,'ancho')
  if(id===19)disco(1,.31,.13,0xffefe2,5)
  if(id===6){
   m.pistilo(p,axis,.65*R,.036*R,2)
   if(!m.lod)for(let j=0;j<5;j++){
    const q=P(.117,.56+.073*cos(2*j),ang+tau*j/5)
    m.filamento([eje(.23),q],R*.012,0xffeda8)
    m.antera(q,R*.022,R*.052,R*.021,0xd7b262,6,null,[x,axis,z])
   }
  }
 }else if(id===17){
  petalo(PI/2,1.25,.89,.08,.25,c,'ancho',0xffead3)
  for(const s of [-1,1])petalo(-PI/2+s*.92,.94,.48,.17,.77,tinta(c,0x662c77,.37),'ancho')
  petalo(-PI/2,.81,.34,.21,1.15,0xffcde6)
 }else if(id===11||id===12){
  for(let s=0;s<(id===11?5:1);s++)for(let j=0;j<5;j++)
   petalo(ang+tau*j/5+.55*s,1-.056*s,.61,.051*s,.14+.255*s,tinta(c,0xffe2dc,.066*s),'serrado',id===12?0x83123f:0)
  disco(.18,.123,.1,id===11?c:0xffcea5)
 }else if(id===13||id===14){
  for(let j=0;j<4;j++)petalo(ang+j*PI/2,1.12,.83,j%2*.09,id===14?.78:.26+.1*cos(j),c,'ancho',id===13?0x251635:0xf19c06)
  disco(.24,.105,.135,id===13?0x9aaf63:oroFlor)
  if(id===13&&m.lod!==2)for(let j=0;j<8;j++){
   const w=ang+j*tau/8
   m.filamento([eje(.375),P(.057,.356,w),P(.112,.324,w)],R*.014,0xc0c686,R*.009,4)
  }
  for(let j=0;j<16;j++){
   let w=j*tau/16,q=P(.177,.299,w)
   m.filamento([eje(.06),q],R*.014,id===13?0x4e2434:oroFlor)
   m.antera(q,R*.024,R*.05,R*.025,id===13?0x251739:oroFlor,5,null,[x,axis,z])
  }
 }else{
  const n=id===10||id===15?4:5
  for(let j=0;j<n;j++){
   const w=(id===7||id===9||id>=22?-PI/2:ang)+tau*j/n
   const arriba=j===2||j===3
   let tono=id===7&&arriba?tinta(c,0x3c176e,.65):c
   let ojo=id===7&&!arriba?0x391554:id===9?0xfeca36:id>=22&&arriba?0x9c2648:0
   petalo(w,id===7&&arriba?1.13:1,id===7?.66:id===15?.39:.47,arriba?.055:.088,id===9?.29:.16,tono,'ancho',ojo)
  }
  disco(.186,.129,.088,oroFlor)
  if(id===9||id===10||id===15||id===22||id===23)m.pistilo(p,axis,.38*R,.034*R,id===9?3:1)
  if(!m.lod&&(id===9||id===10||id===22||id===23)){
   const N=id===9?8:id===10?6:7
   for(let j=0;j<N;j++){
    const h=id===10&&j%3===0?.21:.3
    const q=P(.184,h+.024*cos(j),ang+tau*j/N)
    m.filamento([p,q],.014*R,0xffeda8)
    m.antera(q,R*.026,R*.047,R*.023,oroFlor,5,null,[x,axis,z])
   }
  }
  if(id===9)m.tallo([p,P(.09,-.46,-PI/2),P(.45,-1,-PI/2)],R*.165,c,R*.012)
 }
}

// Medidas de un ejemplar de jardín en flor. Altura, alcance lateral, radio
// de corola, cantidad de tallos, pares/nudos, largo y semiancho de hoja en mm.
const porte={
 3:[325,117,36,6,7,93,19,0x598134],4:[437,152,44,5,6,89,23,0x49772a],5:[670,203,49,6,6,122,1.9,0x42652a],
 6:[199,146,37,8,7,52,15,0x5d8c37],7:[137,95,33,6,6,47,16,0x458034],8:[482,104,21,4,9,76,9,0x427635],
 9:[201,169,32,7,6,99,42,0x47853b],10:[353,98,18,4,9,97,15,0x759370],11:[401,123,36,5,7,119,5,0x588073],
 12:[225,89,25,7,6,65,5,0x588646],13:[455,135,48,5,5,114,25,0x597a3c],14:[302,112,38,7,6,90,3.4,0x628b75],
 15:[97,98,6,13,7,41,6,0x64824d],16:[479,149,23,6,7,79,7,0x59826f],17:[548,118,29,3,9,111,22,0x518137],
 18:[306,105,46,4,8,108,19,0x62812f],19:[412,148,6,5,4,161,28,0x528044],20:[433,142,32,6,7,95,14,0x5c7952],
 22:[287,142,21,4,6,79,41,0x508134],23:[148,241,23,5,6,77,39,0x3a7839]
}
function semilla(b,id){
 const {m,t,e}=b
 if(t>=2.8)return
 const [l,w,d]=e.mm.map(x=>x*.0005*(1-.99*curva(t,1.72,2.8)))
 const piel=[0,0,0,0xad885a,0x987459,0x533824,0x674425,0xb88e4e,0x4e352e,0xab8151,0x934423,0x2a2221,0x342528,0x454556,0x51402c,0xc08b4a,0xa78667,0x44392c,0x19152a,0xbca279,0x957349][id]
 const abre=curva(t,.12,.88)
 if(abre)embrion(m,v(),v(id===3?l*.32:0,l,0),Math.min(.0004,d*.49)*abre)
 const K=m.lod?12:36
 for(let s of [-1,1])m.banda(m.lod?13:42,K,(u,_,j)=>{
  const a=s*PI*j/(K-1),f=max(0,sin(u*PI)),radio=f**(id===3||id===5?.36:id===4?.68:.5)
  const R=radio*(1+(id===9?.126:id===3?.155:.047)*sin(a*(id===9?9:6)+u*4)+.034*sin(67*u)*cos(25*a))
  const giro=id===3?1.3*(2*u-1):0
  const px=id===3?l*(cos(giro)-.68)+w*R*cos(a)*cos(giro):w*R*cos(a)*(id===4?.6+.78*u:1)+(id===13?.32*f*w:0)
  const py=id===3?l*(1+sin(giro))+w*R*cos(a)*sin(giro):l*(2*u)
  m.punto(v(px,py,d*R*sin(a)+s*d*.55*abre*(1-u)**2),tinta(piel,0xfce5b2,.085*(1+cos(15*a+u*9))+.034*sin(u*96)*cos(a*42)),.82+.18*u)
 },false)
 if(id===5||id===16||id===20)for(let j=0;j<11;j++)m.tallo([v(0,1.89*l,0),offset(v(0,2.18*l,0),polar(j*oro),w*.74)],w*.066,0xcaad71,w*.021,4)
}
// Limbo peltado de la capuchina y hojas lobuladas con pigmentación zonal.
function escudo(m,id,p,a,L,W,c,stress){
 const q=offset(p,polar(a),L*.69,y,L*(.78-.44*stress)),P=(t,w)=>{
  let z=id===9?1+.025*cos(w*9):id===22?.95+.077*cos(w*7)+.035*cos(w*28):.82+.176*cos(w*5)
  return offset(q,polar(a+w),W*t*z,y,W*(.17*t*sin(4*w)-t*t*(.24+stress*.55)-.15*t*cos(w)))
 }
 m.peciolo([p,offset(p,y,L*.58,polar(a),L*.23),q],L*.022,0x7da24c,L*.014,5)
 m.banda(m.lod?6:12,m.lod?20:48,(t,w)=>{
  let banda=id===22?.65*Math.exp(-(((t-.69+.045*cos(w*7))/.083)**2)):0
  m.punto(P(t,w),tinta(c,0x611f20,banda),.8+.18*t)
 })
 m.limbo(a,'radial')
 if(!m.lod)for(let i=0;i<9;i++)m.tallo(tira(5,t=>P(t*.94,i*tau/9)),W*.019,id===9?0xc9d78c:0x8aa456,W*.002,4)
}
function hoja(b,id,p,a,L,W,c){
 const m=b.m
 if(id===9||id>=22)return escudo(m,id,p,a,L,W,c,b.estres)
 if(id===5||id===14||id===17){
  const Q=eje(6,t=>offset(p,polar(a),L*t,y,L*(.18*sin(t*PI)+(.31-b.estres*.57)*t)))
  m.tallo(Q.path,L*.011,c,L*.006,5)
  if(id===17){
   for(let s of [-1,1])lamina(b,m,Q(.34),a+s*.79,L*.51,W,.36,-.39,c,'petalo')
   const z=Q(1)
   m.tallo(tira(24,t=>offset(z,polar(a),L*t*.35,y,L*.058*sin(12*t),polar(a+PI/2),L*.057*(1-cos(12*t)))),L*.006,c,L*.002,4)
  }else for(let j=1;j<5;j++)for(let s of [-1,1]){
   let u=j*.176,dir=polar(a+s*.86),z=Q(u),r=offset(z,dir,L*(.43-.25*u),y,L*.13)
   m.tallo([z,r],W*.54,c,W*.23,4)
   m.limbo(a+'.'+j+'.'+s,'tubo')
   if(m.lod===0)for(let k of [-1,1]){
    let v=z.clone().lerp(r,.43)
    m.tallo([v,offset(v,polar(a+s*.86+k*.66),L*.17,y,.06*L)],W*.36,c,W*.16,4)
   }
  }
  return
 }
 let tipo=id===13||id===19?'rucula':id===7?'basil':id===11||id===12?'cinta':id===3?'cilantro':'petalo'
 lamina(b,m,p,a,L,W,(id===11||id===12?.86:.55)+.12*sin(a),-.88,c,tipo)
}
function grupo(b,m,id,p,a,R,t){
 const q=curva(t,4.13,5.37),abre=curva(t,4.96,5.94),seca=curva(t,7.03,8)
 if(!q)return
 const c=b.color
 if(id===18){
  // El eje aplanado de la forma cristata se amplía hacia una cresta sinuosa.
  const A=polar(a+1.28),B=polar(a-.29)
  m.banda(18,m.lod?42:96,(s,w)=>{
   const x=cos(w),h=R*q
   const r=offset(p,y,h*s*(1.54+.14*sin(w*13)+.18*sin(x*4)+.12*sin(w*8)),A,h*x*(.1+1.26*s),B,h*(.33*sin(w)+.31*sin(15*x)*s+.19*sin(w*17)*s*s))
   m.punto(r,tinta(tinta(0x779545,c,curva(s,0,.35)),0xffd494,.17*s),.83+.14*cos(w*19))
  })
  m.floral(2)
  return
 }
 if(id===8||id===10||id===17){
  const n=id===17?3:id===10?12:14,H=R*q*(id===17?2.74:id===8?8.6:7)
  m.tallo([p,offset(p,y,H)],R*q*.115,0x61873e,.0004)
  for(let j=0;j<n;j++){
   let w=a+oro*j,h=j/n,src=offset(p,y,H*h),end=offset(src,y,R*q*.5,polar(w),R*q*(id===17?1.65:.68))
   m.tallo([src,end],R*q*.072,0x699243,.00052)
   corola(m,id,end,w,1.21-h*.42,R*q*(1-.34*h),c,curva(t,4.78+h,5.54+h),seca,w)
  }
 }else if(id===19||id===15||id>=22){
  const ramas=id===19?3:1,n=id===15?12:id===19?6:id===22?10:6
  for(let i=0;i<ramas;i++){
   const w=a+i*oro,centro=id===19?offset(p,polar(w),R*q*9,y,R*q*(10+3*cos(w))):p
   if(id===19)m.tallo([p,centro],.0013*q,0x759455,.00072)
   for(let j=0;j<n;j++){
    const ang=w+j*oro,k=Math.sqrt((j+.12)/n),L=R*q*(id===15?3.01:id===19?3.8:2.91)
    const end=offset(centro,polar(ang),L*k,y,L*(1.49-.59*k*k))
    m.tallo([centro,end],R*q*.082,0x82a25b,R*q*.043,4)
    corola(m,id,end,ang,k*1.02,R*q,c,curva(t,5.44-k*.54,6.19-k*.54),seca,ang)
   }
  }
 }else{
  const inc=id===7?1.22:id===9?.98:id===13?.35+1.93*(1-abre):.25+.22*sin(a+1)
  corola(m,id,p,a,inc,R*q,c,abre,seca,a*.38)
 }
}

export function modelar(b){
 const {e,t,m,parte,r,variante}=b,id=+e.clave.slice(1)
 const [H,A,R,N,K,L,W,C]=porte[id],corte=id>=22
 const avance=curva(t,.75,2.02)
 const B=corte?e.mm[0]*.001:.021*avance,base=v(0,B,0)
 if(!corte)semilla(b,id)
 if(!B)return
 const vivo=curva(t,1.43,4.69),g=corte?.0035:.00065*avance+.0018*vivo
 m.tallo([v(),base],g,0x7d984c,g*.92,7)
 if(corte){
  for(let k of [0,1])escudo(m,id,v(0,B*(.6+k*.4),0),1+k*PI,.045,.027,C,b.estres)
 }else if(id!==17&&id!==9){
  let u=curva(t,1.2,2.12)*(1-curva(t,2.71,3.61))
  for(let w of [.33,.33+PI])lamina(b,m,base,w,u*.022,u*(id===5?.002:.007),.19,.13,0x82af50,'cot')
 }
 if(t<=1.73)return
 for(let i=0;i<N;i++){
  let a=i*oro+1.19+r(i+48)*.29
  const primero=i===0,lado=primero?.22:.75+r(i)*.28
  const inicio=1.75+(i? .57+i*.077:0),u=curva(t,inicio,4.97+i*.055)
  if(!u)continue
  const alto=(.001*H-B)*u*(primero?1:.61+.36*r(i+21))*(variante?.93:1),ancho=A*lado*u*.001
  const curvaT=k=>offset(base,polar(a),ancho*(k+.072*sin(k*PI)),y,alto*k+ancho*(id===23?.34*sin(k*PI)-.83*k*k:.054*sin(PI*k))-b.estres*alto*k*k*.22)
  const z=id===15?.95:id===19?.12:id===7||id===13||id===14?.31:id===22||id===23?.44:id===5?.61:.77
  const radio=g*(primero?1:.68)*Math.sqrt(u)
  const gr=id===18?0x9e5d2e:0x679244
  const iniRama=m.pos.length/3,iniApice=parte.pos.length/3
  m.tallo(tira(9,k=>curvaT(k*z)),radio,gr,radio*.65,7)
  const f=primero?parte:m
  f.tallo(tira(8,k=>curvaT(z+(1-z)*k)),radio*.65,gr,radio*.43,6)
  if(primero)b.ancla=curvaT(z+.04)
  if(id===19)for(let s of [0,1])f.tallo(tira(6,k=>offset(curvaT(z+(1-z)*k),polar(a+s*PI),.002*u*sin(PI*k))),.00122*u,0x73954b,.0005,4)
  for(let j=0;j<K;j++){
   let h=(j+.64)/K,k=h*z,p=curvaT(k)
   const tam=curva(t,inicio+h*1.73,inicio+h*1.68+1.31)*(1-.48*h)*(.85+.27*r(50+i*K+j))
   if(!tam)continue
   const op=[4,5,8,11,12].includes(id)
   if(id===11||id===12)m.huevo(p,radio*1.28,radio*1.37,radio*1.28,C,7)
   for(let s=0;s<(op?2:1);s++){
    const w=a+j*(op?PI/2:oro)+s*PI
    const inicioHoja=m.pos.length/3
    hoja({...b,esHoja:true},id,p,w,L*.001*tam,W*.001*tam,tinta(C,0xb4cb6d,.13*r(i+j*8)))
    m.foliar(inicioHoja,'h'+i+'.'+j+'.'+s)
   }
  }
  grupo(b,f,id,curvaT(1),a,R*.001*(primero?1:.79+.2*r(i+71))*(variante?1.06:1),t-i*(.57/N))
  const peso=R*.001*curva(t,4.13,5.9)
  m.rama(iniRama,i,base,curvaT(1),radio,peso)
  if(primero)parte.rama(iniApice,i,base,curvaT(1),radio,peso)
 }
}
