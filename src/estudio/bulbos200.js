import {v,y,offset as add,polar,curva as s,tinta as mix,cos,sin,PI,tau,max,min} from './malla.js'
import {oro,tira,sobreEje} from './organos.js'
const X=v(1,0,0),Z=v(0,0,1)
function eje(M,fn,n,w,c,w2){
 const p=tira(n,fn)
 M.tallo(p,w,c,w2)
 return u=>{let t=min(n,max(0,n*u)),i=min(n-1,Math.floor(t));return p[i].clone().lerp(p[i+1],t-i)}
}
// La vara se puede cortar, pero la sección de corte pertenece al mismo tallo.
// Ambas mallas copian el mismo anillo, también su orientación y su color.
function vara(m,parte,forma,corte,radio){
 const tramos=14
 const inferior=tira(tramos,u=>forma(corte*u))
 const superior=tira(tramos,u=>forma(corte+(1-corte)*u))
 const puntos=inferior.concat(superior.slice(1))
 const anillos=puntos.map((centro,i)=>{
  const u=i<=tramos?corte*i/tramos:corte+(1-corte)*(i-tramos)/tramos
  const tangente=puntos[min(i+1,puntos.length-1)].clone().sub(puntos[max(i-1,0)]).normalize()
  const x=tangente.clone().cross(Z).normalize(),z=x.clone().cross(tangente)
  return {centro,x,z,r:radio*(1-.38*u),color:mix(0x639445,0x74964d,u),luz:.74+.24*u}
 })
 for(const [malla,inicio] of [[m,0],[parte,tramos]]){
  malla.banda(tramos,max(3,7-2*malla.lod),(_,a,j,i)=>{
   const {centro,x,z,r,color,luz}=anillos[inicio+i]
   malla.punto(add(centro,x,r*cos(a),z,r*sin(a)),color,luz+.04*cos(a))
  })
 }
 return [u=>sobreEje(inferior,u),u=>sobreEje(superior,u)]
}
function reserva(b,k){
 const {e,m,t,r}=b,[l,w,h]=e.mm.map(q=>q*.001),o=v()
 if(k>=60)return o
 let col= k===46?0x9c6d77:k===47?0xd9c697:k===50?0x9b6942:0xad7a47
 const bulb=e.inicio==='Bulbo',corm=e.inicio==='Cormo'
 const q=1-.18*s(t,1,4)+.26*s(t,6,8)
 if(bulb||corm){
  const L=l*q,R=w*q*.5
  // En un recipiente la vara nace al ras del sustrato. El bulbo suelto
  // conserva su placa basal en el origen para el estudio y la extracción.
  if(m.plantada)o.y=-L*.91
  function B(u,a){
   const radius=R*sin(PI*u)**(corm?.53:.47)*(corm?1:1.37-.82*u)*(1+.033*cos(a*8+u*3))
   return add(o,polar(a),radius,y,L*u)
  }
  m.banda(26,36,(u,a)=>m.punto(B(u,a),mix(col,0xdabc88,.28+.15*cos(a*8+3*u)),.81+.19*u))
  const n=k===47?16:corm?25:8
  for(let j=0;j<n;j++){
   const a=j*oro
   if(k===47){
    m.banda(12,7,(u,_,i)=>{
     let z=(i-3)/3,p=B(.08+.79*u,a+.41*z*sin(PI*u)**.69)
     m.punto(add(p,polar(a),.003*sin(u*PI)),0xe9daa9,.84+.16*sin(u*PI))
    },false)
   }else{
    const P=u=>B(.03+.95*u,a+u*(corm?.89:.19))
    m.tallo(tira(18,P),w*.008,j%3?0xcb9c68:0x875739,w*.003,4)
   }
  }
  m.huevo(add(o,y,.002*q),R*.43,.0026*q,R*.43,0xc5a270,14)
  m.huevo(add(o,y,L*.95),w*.09,L*.13,w*.08,0xc1b663,13)
  return add(o,y,L*.91)
 }
 const C=v(0,h*.32,0)
 if(e.inicio==='Rizoma'){
  m.banda(33,20,(u,a)=>{
   let R=sin(PI*u)**.39*(.96-.14*cos(u*8*PI))
   m.punto(add(C,X,l*(u-.53),Z,w*.5*R*sin(a),y,h*.48*R*cos(a)),mix(0x9c643d,0xdab774,.47-.19*cos(u*8*PI)))
  })
  for(let j of [-1,1])m.huevo(add(C,X,l*.28*j,y,h*.36),w*.14,h*.28,w*.12,0xb8b555,10)
 }else m.huevo(C,w*.31,h*.39,w*.29,0xa67a44,18)
 if([53,54,55,58].includes(k))for(let j=0;j<7;j++){
  let a=j*oro,dir=polar(a),N=polar(a+PI/2)
  let P=u=>add(o,dir,w*(.095+.41*u),y,-l*(.63+.47*r(j))*u)
  m.banda(14,12,(u,A)=>{
   let R=w*(k===53?.128:.072)*(.2+.8*sin(PI*u)**.72)*(1-u**8)
   m.punto(add(P(u),dir,R*sin(A),N,R*cos(A)),j%2?0xbd8956:0xb88b61)
  })
 }
 let top=add(C,y,h*.32)
 m.huevo(top,w*.145,h*.26,w*.141,k===55?0xaf4241:0x90a74a,14)
 return top
}
// Los nudos se interpolan sobre la misma línea poligonal usada para la malla del eje.
function hoja(b,k,p,a,L,W,E,B,C,clave=a){
 if(L<.00002)return
 const {m,estres,t}=b,dir=polar(a),side=polar(a+PI/2)
 const n=(k>=61?[12,9,5]:[26,15,8])[m.lod],K=(k>=61?[3,2,1]:[5,3,2])[m.lod],ancha=k>=53&&k!==54&&k!==58&&k!==59
 const inicioHoja=m.pos.length/3
 const u0=k===57?.49:k===53||k===55?.16:k>=60?.105:k===56?.09:0
 const sec=k<51||k===59?s(t,7.13,8):0
 E-=estres*.31+sec*.34
 B-=.22*estres+.51*sec
 let c=mix(C,0xc9954b,sec*.77)
 function P(u,z){
  let h=E+B*u
  let x=Math.abs(B)<.0001?u*cos(E):(sin(h)-sin(E))/B
  let Y=Math.abs(B)<.0001?u*sin(E):(cos(E)-cos(h))/B
  let w=sin(PI*u)**(ancha?.72:k===44?.76:.35)
  if(k===53)w*=1.19-.56*u+.085*cos(20*PI*u)
  if(k===55)w*=.87+.17*cos(6*PI*u)
  if(k===52||k===48)w*=1.29-.82*u
  if(k===61)w*=1-.31*s(u,.84,.97)
  let A=k===58?PI*s(u,.04,.36):k===56?(1-s(t,2.5,5.2))*3.14*z:.095*sin(5*u)
  let dx=W*w*(z*cos(A)-.14*z*z*sin(A)),dy=W*w*(z*sin(A)+.19*z*z+.038*z*z*sin(11*u+z))
  return add(p,dir,L*x-sin(h)*dy,y,L*Y+cos(h)*dy,side,dx)
 }
 const vein=mix(c,0xe5ebb1,k===50?.87:.43)
 const Q=(u,z)=>P(u0+u*(1-u0),z)
 const G=min(.0034,W*.062)
 if(u0)m.tallo(tira(10,k=>P(k*u0,0)),G*1.27,c,G,6)
 m.banda(n,K*2+1,(u,_,j)=>{
  let z=j/K-1
  const col=k===62?mix(c,0xb7d5be,z<0?.23:.08):c
  m.punto(Q(u,z),j===K?vein:mix(col,0xc6dd74,.076+.11*u),.82+.13*u+.057*cos(z*11))
 },false)
 const mapa=m.limbo(clave)
 if(!mapa)m.tallo(tira(n,u=>Q(u,0)),G,vein,G*.065,5)
 if(!mapa&&!m.lod){
  if(k===60||!ancha){
   for(let j of [-1,1])m.tallo(tira(n,u=>Q(u,j*.6)),G*.26,vein,G*.08,3)
  }else{
   let z=k>=61?3:k===56||k===57?15:6
   for(let i=1;i<=z;i++)for(let j of [-1,1])m.tallo(tira(5,f=>Q(i/(z+1)+.82*f/(z+1),f*.94*j)),G*.32,vein,G*.028,3)
  }
 }
 m.foliar(inicioHoja,clave)
}
function flor(b,k,m,o,A,H,L,t){
 if(L<.00001)return
 const {color,variante:V}=b
 const d=polar(A),X=polar(A+PI/2),N=add(v(),d,cos(H),y,sin(H)),Y=add(v(),d,-sin(H),y,cos(H))
 const capa=k===53||k===55,fruta=k>=61?s(t,6.49,7.4):0
 const open=s(t,4.55,5.96),dry=s(t,6.91,7.93)
 const C=mix(color,0x9d5c2f,dry*.59)
 const escala=L*(.44+.56*open)*(1-.44*dry)*(1-.96*fruta)
 const n=capa?k===53?45:20:k===61?4:k===62?10:k===56?5:k===63?4:6
 const cup=k===44||k===50,pipe=k===59||k===60||k===63
 const a0=pipe?.79:cup?.91:k===45?.12:k===61||k===62?.02:k===52?.12:capa?.31:.51
 const rad=k===63?.082:pipe?.39:cup?.58:k===55?.96:k===53?.89:k===61||k===62?1:.7
 if(fruta>.01)m.huevo(o,L*.32*fruta,L*.38*fruta,L*.32*fruta,k===61?0x51284b:k===62?0x312048:0x897148,10)
 for(let j=0;j<n;j++){
  const a=j*(capa?oro:tau/n)+.19
  let R=add(v(),X,cos(a),Y,sin(a)),T=add(v(),Y,cos(a),X,-sin(a))
  const fail=k===52&&j%2
  const W=k===63?.084:k===61?.56:k===62?.18:k===53?.144:k===55?.49:k===56?.239:cup?.48:.365
  const co=fail?mix(C,0x352060,.15):mix(C,0xfff1bf,.065*(j%3))
  function P(u,z){
   let len=escala*(capa?1-.68*j/n:k===56?1-.11*j:1)
   let dx=u*(1-open)+open*(a0*u+(1-a0)*.26*sin(PI*u))
   let dy=(1-open)*.182*sin(PI*u)+open*rad*(pipe?u**.47*(.56+.34*u):cup?sin(2.34*u):u**1.35)
   if(k===52){dy=open*(fail?.82:.47)*(fail?u:sin(PI*u));dx=fail?u-open*1.55*u*u:u}
   if(k===54||k===47)dx-=.24*open*u**4
   if(k===63)dy=sin(u*PI)*.11+open*.31*u**5
   if(k===55)dx+=j/n*.61*u
   let w=W*(.51+.69*u)*sin(PI*u)**(pipe?.37:.57)*(.42+.58*open)
   dx+=.16*w*z*z
   return add(o,N,dx*len,R,dy*len,T,z*w*len,y,-len*.27*dry*u*u)
  }
  const detail=k>=61||n>=20||k===46||k===51||k===63
  const rows=m.lod?6:detail?8:14,K=m.lod?1:detail?2:4
  m.petalo(rows,2*K+1,(u,_,i)=>{
   const z=i/K-1
   let col=mix(co,k===58?0xffdf50:0xffdb72,.52*(1-s(u,.22,.65)))
   if(k===58&&j%2===1&&i%2===0&&u>.29&&u<.79&&sin(34*u+z)>-.42)col=0x843548
   m.punto(P(u,z),col,.85+.13*u+.052*z*z)
  },false)
  if(fail&&!m.lod)for(let i=0;i<16;i++){
   let q=P(.22+i*.026,sin(16*i)*.12)
   m.tallo([q,add(q,N,escala*.069)],.018*escala,0xffc232,.008*escala,4)
  }
 }
 if(k===45)m.tubo(13,28,(u,a)=>{
  let w=escala*(.16+.17*u+.044*sin(9*a)*u**4)*open
  m.punto(add(o,N,escala*(.11+.85*u+.041*cos(9*a)*u**4),X,w*sin(a),Y,w*cos(a)),mix(0xffbb21,0xef8415,u))
 })
 // Iridáceas con tres estambres. El centro de la dalia es un capítulo.
 const iris=k===48||k===49||k===50||k===52
 const fil=k===53?0:k===56||k===63?1:iris?3:k===61?16:k===62?10:k===55?16:6
 if(k!==53&&k!==55&&k!==63&&k!==56){
  const altura=k===45?.75:k===47||k===54?.95:k===61?.53:.64
  m.pistilo(o,N,escala*altura,.036*escala*open,k<=59?3:1,0xd0b563)
 }
 for(let j=0;j<fil;j++){
  const a=tau*j/fil+.23,d=add(v(),X,sin(a),Y,cos(a)),g=k===61?.87:k===63?.037:k===55?.26:.19
  const tip=add(o,N,escala*(k===63?1.31:k===61?.73+.26*cos(j):k===47||k===54?.86:.57),d,g*escala*open)
  m.filamento([o,tip],escala*.016,k===63?C:0xffefb7,.011*escala,4)
  m.antera(tip,escala*.034,escala*(k===47?.097:.048),escala*.03,k===47?0x9f5820:0xfac63b,6,null,[X,N,Y])
 }
 if(capa)m.disco(o,escala*.19,escala*.17,escala*.19,0xd49715,12)
}
function paraiso(b,M,p,A,g){
 const R=polar(A),T=polar(A+PI/2)
 M.banda(16,14,(u,a)=>{
  const w=g*.026*sin(PI*u)**.72
  M.punto(add(p,R,g*(.194*u-.037),y,.064*g*u+w*sin(a),T,w*.52*cos(a)),mix(0x426643,0xaa4636,.82*s(sin(a),.24,.94)))
 })
 for(let j=0;j<5;j++){
  const h=j<3?.62+.42*j:.36+.13*(j-3)
  const L=g*(j<3?.15:.112)
  M.petalo(13,7,(u,_,i)=>{
   let l=(i/3-1)*L*sin(u*PI)**.6*(j===2?.116:.071)
   M.punto(add(p,R,u*L*cos(h),y,.012*g+L*(u*sin(h)+.08*sin(u*PI)),T,l+g*.006*sin(PI*u)*j),j<3?b.color:0x4936bb)
  },false)
 }
}
function bosque(b,k){
 const {m,parte,e,t,r,variante:V}=b,[h,K,L,W,N,R,C]=e.perfil
 const g=s(t,.75,5.7),H=e.mm[0]*.001+(h*.001-e.mm[0]*.001)*g
 const madera=k===61?V?0x905034:0xa76139:0x725338
 if(k===60){
  const Q=eje(m,u=>{let a=12*H*u,x=H*u
   return v(.047*(cos(a)-1)+.13*x,x,.05*sin(a))},60,.0021+.002*g,0x677334,.0016)
  for(let j=0;j<K;j++){
   let f=s(t,-1.55+.448*j,.24+.448*j)
   if(!f)continue
   let p=Q(.12+.83*j/K),a=j*oro
   hoja(b,k,p,a,.001*L*f,.001*W*f,.24,-.63,C)
   if(j<6||j>=6+N||t<=4.49)continue
   const M=j===6?parte:m
   let u=s(t,4.49,5.5),P=eje(M,z=>add(p,polar(a),.058*u*z,y,.017*u*sin(z*PI)-.021*u*z),7,.0018*u,0x65905d,.0016*u)
   if(j===6)b.ancla=P(.16)
   flor(b,k,M,P(1),a,-1.46,.001*R*u,t-.04*j)
  }
  return
 }
 const P=eje(m,u=>v(.02*sin(7*u)*g,H*u,.013*g*sin(u*11)),24,.004+.014*g,madera,.002)
 const n=k===61?8:k===62?8:10
 for(let i=0;i<n;i++){
  const s0=i===0?1:s(t,.23+i*.223,1.79+i*.206)
  if(!s0)continue
  const a=(i-1)*oro+.46,d=polar(a),p=P(i===0?.77:.18+.63*i/n)
  const l=s0*(i===0?.036+.123*g:H*(.21+.27*r(i))*(1-i/(n*2)))
  const Q=eje(m,u=>add(p,d,l*u,y,l*(.35*u+.61*u*u)),9,.0039*s0,madera,.0012*s0)
  for(let j=0;j<K;j++){
   const h=.17+.79*j/K,w=s0*(.83+.21*r(i*31+j))*s(t,i===0?-1:.04*i+.12*j,i===0?0:1+.14*i+.16*j)
   for(let z=0;z<(k===61?2:1);z++)hoja(b,k,Q(h),a+(k===61?j*PI*.5+PI*z:j*oro),.001*L*w*(k===61?1.38:k===63?1.14:1),.001*W*w*(k===61?1.25:k===63?1.2:1),.51,-.65,mix(C,0xa5c158,.16*r(i*23+j)),'h'+i+'.'+j+'.'+z)
  }
  if(i%(k===63?2:3)||t<4.48)continue
  let g2=s(t,4.48+.02*i,5.53+.02*i)
  if(!g2)continue
  const M=i===0?parte:m,z=Q(.95)
  let q=eje(M,u=>add(z,d,u*g2*.027,y,u*g2*.035),4,.0015*g2,0x76804e,.001*g2)
  if(i===0)b.ancla=q(.18)
  for(let j=0;j<N;j++){
   const A=j*oro+a,pt=q(.39+.61*(j+1)/N),end=add(pt,polar(A),.021*g2,y,.018*g2)
   M.tallo([pt,end],.0009*g2,0x779558)
   flor(b,k,M,end,A,k===63?.31:1.11,R*.001*g2*(k===63?1.24:1),t-.028*j)
  }
 }
}
export function modelar(b){
 const {e,m,t,r,parte,variante:V,estres}=b,k=Number(e.clave.slice(1))
 if(k>=60){bosque(b,k);return}
 const p=reserva(b,k),[h,K,L,W,N,R,C]=e.perfil
 const g=s(t,[44,47,53,55,56,58].includes(k)?1.08:2.48,5.29)
 const basal=![44,47,53,55,56,58].includes(k)
 const H=.001*h*g*(1-.074*V),w=g*min(.007,max(.00142,h*.0000066))
 const rod=k===46?2*w:w,cut=basal?.35:[53,55].includes(k)?.71:.64
 const shape=u=>add(p,y,H*(u-.087*estres*u*u),X,H*(.05*u*u+.01*sin(PI*u)),Z,H*.03*sin(u*PI))
 let Q=()=>p,T=()=>p
 const inicioVara=m.pos.length/3,inicioCorte=parte.pos.length/3
 if(g>0){
  const [inferior,superior]=vara(m,parte,shape,cut,rod)
  Q=inferior;T=superior
  parte.brote('vara',p,inicioCorte)
  b.ancla=T(.07)
 }
 m.brote('vara',p,inicioVara)
 for(let j=0;j<K;j++){
  let l=s(t,.76+(basal?0:.33)+j*2.13/K,2.79+j*2.12/K)*(.71+.33*r(j+27))*(1-.09*V)
  if(l===0)continue
  const color=mix(C,0xb2cc5d,.14*r(j+69))
  const ancho=[48,49,52,57].includes(k),a=ancho?.31+PI*j+.034*sin(j):j*oro+.34
  if(basal){
   let angle=k===57?.93+.55*(j/K):k===50?.97+j*.047:k===52||k===48?1.12+.43*j/K:1.22+.29*j/K
   let bend=k===57?-.29:k===54||k===51?-2.52+1.66*j/K:ancho?-.53+.48*j/K:-1.12+.92*j/K
   hoja(b,k,p,a,L*.001*l*(k===57?2.26:1),W*.001*l,angle,bend,color)
  }else if(k===53||k===55){
   const A=k===53?.5+(j%2)*PI+Math.floor(j/2)*PI*.5:a
   const q=Q(.12+.8*Math.floor(j/(k===53?2:1))/(K/(k===53?2:1))),d=polar(A),len=.001*l*L
   const desde=m.pos.length/3
   const F=eje(m,u=>add(q,d,len*.68*u,y,len*.21*u),6,len*.015,0x69934b,len*.008)
   for(let i=-1;i<=1;i++)hoja(b,k,F(i?.49:1),A+i*1.16,len*(i?.61:.79),W*l*.001,.42,-.68,color,`p${j}.${i}`)
   m.foliar(desde,'p'+j)
  }else{
   const q=Q(.044+.94*j/K),E=k===44?.94:k===56?.84:.61
   hoja(b,k,q,a,L*.001*l,W*.001*l,E,k===44?-.76:k===56?-1.43:-.93,color)
  }
 }
 // Antes de que exista la vara cortable las yemas pertenecen a la reserva.
 // Conservar el nudo permite también interpolar un día entero en la vitrina.
 const floral=g?parte:m
 const u=s(t,4.4,5.5),end=T(1)
 if(k===57){
  const inicio=floral.pos.length/3
  if(u)paraiso(b,floral,end,.17,u)
  floral.brote('espata',end,inicio)
  return
 }
 let arc=()=>end
 if(k===49){
  const inicio=floral.pos.length/3
  if(u)arc=eje(floral,j=>add(end,X,-.132*j*u,y,.049*u*j),13,.0027*u,0x69884a,.0013*u)
  floral.brote('eje-floral',end,inicio)
 }
 for(let j=0;j<N;j++){
  let a=j*oro+.56,angle=1.46,start=end,ray=0,lift=0
  let A=t-.46*j/N,d=s(A,4.4,5.44)
  const ratio=j/max(1,N-1)
  if(k===45){angle=.12;ray=.032;lift=.009}
  if(k===46){start=T(.33+.67*ratio);angle=.22+.49*ratio;ray=.014;lift=.004}
  if(k===47){start=T(.46+.54*ratio);angle=.53;ray=.079;lift=.053}
  if(k===48){start=T(.18+.82*ratio);angle=.58+.31*ratio;a=1.41+(j%2?-.81:.78);ray=.019;lift=.008}
  if(k===49){start=arc(ratio);angle=1.12;a=PI+.34*sin(j);lift=.015}
  if(k===51){angle=Math.asin(-.31+1.28*ratio);ray=.106*cos(angle);lift=.106*sin(angle)}
  if(k===52){start=T(.61+.39*ratio);angle=1.47;ray=.051;lift=.036}
  if(k===53||k===55){start=T(.27+.73*ratio);angle=1.09;ray=j===N-1?0:.162;lift=j===N-1?.019:.077}
  if(k===54||k===58||k===59){angle=.57+.57*ratio;ray=(k===54?.117:.071)*cos(angle);lift=.076*sin(angle)}
  if(k===56){start=T(.55+.45*ratio);angle=.84;ray=.042;lift=.012}
  const inicio=floral.pos.length/3
  if(d){
   const pos=add(start,polar(a),ray*d,y,lift*d)
   if(ray||lift)floral.tallo([start,pos],min(.004,R*.000052)*d,0x719148)
   flor(b,k,floral,pos,a,angle,.001*R*d,A)
  }
  floral.brote(j,start,inicio)
 }
}
