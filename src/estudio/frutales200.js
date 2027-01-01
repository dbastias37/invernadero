import {guiar,hasta} from '../poda/brotes.js'
// Una polilínea única para el eje visible y los puntos de inserción.
// Las coordenadas de yemas y pecíolos nunca se evalúan sobre otra curva.
import {v,y,offset,polar,curva,tinta,cos,sin,PI,tau,max,min,abs} from './malla.js'
import {pedicelo} from './pedicelo.js'
import {tira,oro} from './organos.js'
function eje(M,n,F,w,c,fin=.35,caras=6,b,id,a){
 const P=tira(n,F),tope=b?.poda?guiar(b,id,P,a,w):1
 if(tope)M.tallo(hasta(P,tope),w,c,w*(1-(1-fin)*tope),caras)
 const punto=u=>{
  const x=min(1,max(0,u))*n,i=min(n-1,Math.floor(x))
  return P[i].clone().lerp(P[i+1],x-i)
 }
 punto.tope=tope
 return punto
}
function hoja(b,p,a,L,W,h,C,orden){
 const {m,k,estres}=b
 if(L<.0001)return
 const lateral=polar(a+PI/2),d=polar(a)
 const inicioHoja=m.pos.length/3
 const perenne=k<79&&k>71,pec=k===80||k===83?.38:k===88?.059:k===72?.083:perenne?.15:.22
 const ala=k===77?.46:k===75?.29:k===74?.23:k===76?.084:0
 const curvaH=(k===82||k===87?.71:k===84||k===85?.58:perenne?.25:.39)+.2*sin(orden)+estres*.46
 const vaina=u=>offset(p,d,L*pec*u*cos(h),y,L*pec*u*sin(h))
 const o=vaina(1),nervio=tinta(C,0xe1d580,.42)
 const w=min(.00165,W*.06)
 m.peciolo([p,o],w,k===83||k===84?0x9c5a34:nervio,w*.78,5)
 if(ala)m.banda(6,3,(u,A,j)=>m.punto(offset(vaina(u),lateral,(j-1)*W*ala*sin(u*PI)**.75),C),false)
 if((k===84||k===82)&&m.lod===0)for(let z of [-1,1])m.huevo(offset(vaina(.91),lateral,z*w),w,w,w,0x88351c,5)
 let dientes=k===90?11:k===89||k===84?15:17
 let amp=k===90?.165:k===89?.11:k===84?.082:[79,80,82,83,85,86,87].includes(k)?.059:0
 let S=m.lod===2?5:m.lod?8:amp?2*dientes:11
 const f=(u,q)=>{
  const t=sin(PI*u),rot=h-curvaH*u
  let ancho=max(0,t)**(k===90?.72:k===89?.53:.66)
  if(k===89||k===83)ancho*=1.43-.97*u
  if(k===86||k===88||k===71)ancho*=.74+.49*u
  if(k===72||k===75||k===77||k===78)ancho*=1.14-.28*u
  if(k===80||k===83||k===89)ancho*=1-.55*curva(u,.75,.94)
  const borde=amp*abs(q)**4*cos(tau*u*dientes)
  const X=L*u*cos(h-.5*curvaH*u)+W*borde*t
  const Y=L*u*sin(h-.5*curvaH*u)-L*.20*estres*u*u
  const Z=W*q*ancho*(1-borde)
  return offset(o,d,X,lateral,Z,y,Y+W*t*(q*q*.18+.11*q*sin(2*orden+3*u)+.075*borde))
 }
 const A=m.lod?1:2
 m.banda(S,A*2+1,(u,_,j)=>{
  const q=j/A-1
  m.punto(f(u,q),q===0?nervio:C,.81+.17*u+.06*q)
 },false)
 const mapa=m.limbo('h'+orden+'.'+Math.round(a*1e5))
 if(!mapa&&m.lod===0){
  m.tallo(tira(7,u=>f(u,0)),w*.73,nervio,w*.06,4)
  if(orden%4===0||k===90){
   const n=k===90?9:5
   for(let j=0;j<n;j++)for(let sg of [-1,1]){
    const start=.095+j*.692/n
    const end=k===90?(j+2.5)/11:start+.15
    m.tallo(tira(2,s=>f(start+s*(end-start),s*.96*sg)),w*.32,nervio,w*.028,3)
   }
  }
 }
 m.foliar(inicioHoja,'h'+orden+'.'+Math.round(a*1e5))
}
function foliacion(b,p,a,u,h,z){
 const {k,m,r,e,t}=b
 if(u<=0)return
 const [,,,L,W,,,color]=e.perfil
 let C=tinta(color,0xa5b858,.17*r(z)+.31*(1-u))
 if(k===71||k>78)C=tinta(C,k===71||k===84?0xcc4927:0xc99931,curva(t,7.21+.43*r(z),8))
 const largo=k===72?1.36:k===88?.98:k===90?1.14:1.26
 const l=.001*L*u*largo,w=.001*W*u*largo*1.14
 if(k!==88)return hoja(b,p,a,l,w,h,C,z)
 // El nogal tiene raquis propio y siete folíolos.
 const raquis=eje(m,6,s=>offset(p,polar(a),l*2.15*s*cos(h),y,l*(1.9*s*sin(h)-.21*s*s)),w*.071,C,.24)
 for(let j=0;j<3;j++)for(let sg of [-1,1]){
  const size=.54+.14*j
  hoja(b,raquis(.24+.265*j),a+sg*(1.18-.14*j),l*size,w*size,h*.54,C,z+j)
 }
 hoja(b,raquis(1),a,l,w,h*.31,C,z)
}
function flor(b,q,a,F,V){
 if(F<.00002)return
 const {m,k}=b
 const bu=k<73,am=k===82||k===87
 const rosa=k===82?0xf47799:am||k===72||k===79||k===81||k===83?0xfad3d2:0xfff8e8
 const c=tinta(k===73?0xb7688c:rosa,rosa,V)
 if(bu){
  // Corola urceolada del arándano, campana abierta de la murta.
  m.tubo(7,m.lod?10:15,(s,t)=>{
   const r=F*(k===71?.25+.29*sin(s*PI):.24+.57*s)
   m.punto(offset(q,y,-F*(1.25*s+.094*s*s*cos(t*5)),polar(t),r),c)
  })
 }else{
  const n=5
  for(let u=0;u<n;u++){
   let d=polar(a+tau*u/n),side=polar(a+tau*u/n+PI/2),H=1.2-V*.89
   const K=m.lod?2:3
   m.petalo(m.lod?5:9,2*K+1,(s,_,j)=>{
    const z=j/K-1
    let W=F*max(0,sin(PI*s))**.62*(k<79?.265:.42)*(.63+.75*s)
    m.punto(offset(q,d,F*s*cos(H),side,W*z,y,F*s*(sin(H)+.11*s)+.13*W*abs(z)),tinta(c,0xde7694,.24*(1-s)))
   },false)
  }
 }
 if(V>.15){
  const axis=bu?v(0,-1,0):y
  m.pistilo(q,axis,(bu?1.34:.64)*F,.043*F,k>=79&&k<=81?5:1,0xd8da7f)
  const N=m.lod?5:bu?10:14
  for(let i=0;i<N;i++){
   const d=polar(a+tau*i/N),w=offset(q,d,.28*V*F,y,(bu?-1.16:.53)*F)
   m.filamento([q,w],F*.024,0xfcd675,F*.015,3)
   m.antera(w,F*.065,F*.078,F*.055,k===80?0x843c4a:0xefb537,4)
  }
 }
}
function fruto(b,M,q,a,R,mad,gen){
 const {k,t,variante:V,r}=b
 const gris=k===71?0x91ac63:0x73a03b
 let c=tinta(gris,b.color,mad)
 const citrus=k>72&&k<79,pomo=k>78&&k<82,carozo=k>=82&&k<=87
 let H=R*b.e.perfil[6]*(V?(k===78?.72:k===80?.76:k===81?.8:k===88?1.24:.97):1)
 const div=M.lod?M.lod===2?8:12:k<73?12:24,N=M.lod?8:14
 const polo=k===79?.20:k===84||k===85?.16:0
 const center=offset(q,y,-H*(1-polo))
 const contorno=(s,u)=>{
  const z=cos(PI*s),v=sin(PI*s),su=1-z*z
  let w=v,h=z
  if(k===73){h+=.174*(z-1)*.5*(1-curva(s,.06,.19)+curva(s,.81,.991));w*=1-.26*z*z}
  if(k===76)w*=1+.022*cos(10*u)
  if(k===79){w*=(1+.112*z)*(1+.029*cos(5*u));h-=polo*z**11}
  if(k===80)w*=1-.5*z+.11*cos(PI*(z+.43))
  if(k===81)w*=(1+.066*cos(5*u+z*.17))*(1-.22*z)
  if(k===82||k===83||k===86)w*=1-.11*max(0,cos(u-a))**21
  if(k===84||k===85){h-=polo*max(0,z)**9;w*=1+.14*z}
  if(k===87)w*=1-.39*abs(z)**3-.09*z
  if(k===89)w*=1+.26*z
  if(k===78&&V)h*=1-.055*(1-z)
  const surf=1+(citrus?.014:.006)*sin(23*u+z*9)*sin(32*z)*su
  return offset(center,y,H*h,polar(u),R*w*surf)
 }
 M.banda(N,div,(s,u)=>{
  const x=cos(u-a)*sin(PI*s)
  let color=c
  if(k===79&&!V)color=tinta(c,0xf9b742,mad*(.21+.19*cos(u*13))*(1-.71*x))
  if(k===82||k===83&&V||k===84&&V)color=tinta(c,V?0xffc551:0xba2133,mad*curva(x,-.39,.8))
  if(k===86)color=tinta(c,0xb8bef4,mad*.26*sin(3*s))
  if(k===87&&t>6.68&&cos(u-a)>.94)color=tinta(c,0x885935,curva(t,6.68,7.07))
  M.punto(contorno(s,u),color,.87+.13*cos(s*PI))
 },true,'fruto')
 if(k<=72||pomo){
  const p=contorno(1,0)
  for(let i=0;i<5;i++){
   let D=polar(a+tau*i/5)
   M.tallo([p,offset(p,D,.18*R),offset(p,D,.29*R,y,-.14*R)],.078*R,k===71?0x3f4267:0x795230,R*.013,4)
  }
 }else if(citrus){
  M.huevo(q,.18*R,.08*R,.18*R,0x517335,8)
  for(let i=0;i<5;i++)M.tallo([q,offset(q,polar(tau*i/5),.23*R,y,-.033*R)],.063*R,0x507533,R*.006,4)
 }else if(k===89||k===87||k===90){
  // Involucro de la avellana y erizo de la castaña.
  const hazel=k===89,chest=k===90,n=hazel?7:chest?4:2
  const cas=hazel?0x86a33b:tinta(c,0x71552a,.08)
  const apertura=k===87||chest?curva(t,6.8,7.55):.08
  const pt=(i,u,z)=>{
   let az=a+tau*(i+(z-.5)*.98)/n,b=PI*u
   let ancho=(1+.076*sin(8*az))*R
   return offset(q,polar(az),ancho*(sin(b)*1.06+(.12+apertura*.7)*u*u),y,-H*((1-cos(b))*(hazel?.83:1)+.15*u**6*cos(25*az)))
  }
  for(let i=0;i<n;i++){
   const K=M.lod?5:11
   M.banda(9,K,(u,A,j)=>M.punto(pt(i,u,j/(K-1)),cas,.81+.19*sin(j*4)),false)
   if(chest)for(let j=0;j<(M.lod?18:54);j++){
    const h=.13+.81*r(87+j),u=r(341+j),p=pt(i,h,u)
    const dir=p.clone().sub(center).normalize()
    M.tallo([p,offset(p,dir,R*(.28+.23*r(385+j)))],R*.039,0xb59749,.00001,3)
   }
  }
 }
}
function conjunto(b,p,a,z){
 const {k,m,t,e,r,variante:V}=b
 const berry=k<=72, cherry=k===84||k===85, nut=k>=88
 const n=k===71?5:k===77&&z%2===0||cherry||k===78||k===89||k===86?2:1
 if(nut){
  const f=curva(t,4.05,5.51)*(1-curva(t,5.91,6.55))
  if(f>.001){
   let C=k===90?0xe0cc8c:0xa29b3b
   let path=eje(m,12,s=>offset(p,polar(a),s*f*.035,y,(k===90?1:-1)*f*(.089*s-.025*s*s)),.0035*f,C,.51)
   for(let j=1;j<=12;j++)m.disco(path(j/12),.0048*f,.0041*f,.0049*f,C,5)
  }
 }
 const R=e.perfil[5]*.001*(V&&k!==80?.93:1)
 for(let i=0;i<n;i++){
  const phase=t-r(i+z)*.17,angle=a+(i-(n-1)*.5)*1.34
  const u=curva(phase,4.42,5.28)
  if(!u)continue
  const madura=curva(phase,6.36,6.91)
  const carga=curva(phase,6.01,6.85)
  const g=curva(phase,5.87,6.81)
  const rad=R*g*(z===0&&!i?1:.86+.17*r(75*z+i))
  const L=(cherry?.052:berry?.024:k===80?.032:k===82||k===83?.009:k===77?.045:.019)*u
  const dir=polar(angle)
  const M=(!z&&!i)?b.parte:m
  const q=offset(p,dir,L*(.55-.28*carga)+(n>1?rad*1.72:0),y,L*(.06-1.22*carga-(berry?.65:0))+(i%2?.42*rad:0))
  const stem=pedicelo(M,p,q,L*.049+.00036*u,0x728044,.22,6)
  if(M===b.parte)b.ancla=stem(.21)
  if(!nut){
   const size=berry?.007:k===81?.022:k<79?.013:.015
   const v=curva(phase,5.1,5.88)
   flor(b,q,a,size*(.25+.75*v)*u*(1-curva(phase,6.04,6.39)),v)
  }else if(phase<6.42)m.disco(q,.002*u,.004*u,.002*u,0x99412a,6)
  if(rad>.00001)fruto(b,M,q,angle,rad,madura,i)
 }
}
export function modelar(b){
 const {e,t,m,r,variante:V}=b
 const k=b.k=+e.clave.slice(1),[H,R,N,L,W,F,A,C,B]=e.perfil
 const arb=k===71||k===72||k===89,cit=k>=73&&k<=78
 const g=curva(t,.68,4.72),alto=.001*H*(.275+.725*curva(b.poda?.cortes.a?.edad??t,.68,4.72))*(V?.954:1)
 const pod=curva(t,6,6.94)
 const ancho=.001*R*(.15+.85*g)*(V?1.06:1)*(b.poda?.ancho||1)
 const gr=(arb?.010:.014)*(.43+.57*g)*(H/900)**.45
 const corteza=k===84||k===85?0x6d392b:cit?0x746241:k===71?0x983e32:0x73513e
 const graft=k>=73
 const trunk=eje(m,22,s=>v(gr*(sin(5*s)+.41*sin(14*s)+.64*curva(s,.10,.17)),alto*s*(arb?.23:.92),gr*1.32*sin(3*s)),gr,corteza,.26,11,arb?null:b,'a',.78)
 // Cuello cerrado a nivel de suelo, callo e inicio del patrón injertado.
 m.huevo(v(),gr*1.33,gr*.82,gr*1.31,corteza,12)
 if(graft)m.huevo(trunk(.14),gr*1.17,gr*2.15,gr*1.14,tinta(corteza,0xc4b790,.21),11)
 if(k===84||k===85||k===90)for(let j=0;j<21;j++){
  if(.06+.039*j>trunk.tope)continue
  const p=trunk(.06+.039*j),a=oro*j
  const w=gr*(.93-.022*j)
  m.tallo(tira(4,s=>offset(p,polar(a+.75*s),w)),gr*.048,0xd2b18b)
 }
 const brote=curva(t,1.48,3.32)
 const descanso=(k>=79&&k!==90||k===87)?curva(t,4.13,4.88)*(1-curva(t,[82,83,87].includes(k)?5.96:5.2,6.71)):0
 const hojas=(1-.975*descanso)*(1-(k>=79?.89:0)*curva(t,7.57,8))
 // El eje joven lleva hojas antes de que aparezcan las ramas de segundo orden.
 if(!arb)for(let i=0;i<7;i++){
  if(.47+i*.088>trunk.tope)continue
  const joven=1-.47*curva(t,1.8,4.31)
  foliacion(b,trunk(.47+i*.088),oro*i,.64*hojas*joven,.52,4+i)
 }
 for(let j=0;j<N;j++){
  const h=j/(N-1),a=1.35+j*oro+.19*sin(j+k*.7)
  const d=polar(a),side=polar(a+PI*.5)
  const vaso=k===82||k===83||k===87||k===81
  const origen=arb?.046+.58*h:B+(vaso?.49:cit?.79:.94)*(1-B)*h
  if(origen>trunk.tope)continue
  const p=trunk(origen)
  const g1=j<(arb?3:2)?.41+.59*g:curva(t,.87+j*.228,2.64+j*.26)
  if(g1<.0001)continue
  const tx=ancho*g1*(.87+.26*r(102+j))*(arb?1-h*.52:vaso?1-h*.34:1-h*(k===80?.76:.51))
  const ty=alto*g1*(arb?.64+.22*h+.16*r(j):(vaso?.54-.16*h:cit?.41-.19*h:.35-.18*h)*(.73+.52*r(j)))
  const curvaP=k===85?.92:k===82||k===72?.57:k===80?.041:cit?.41:.27
  const mov=curvaP+(F*.001/alto)*1.02*pod
  const path=eje(m,15,s=>offset(p,d,tx*(s+.18*sin(s*PI)),side,tx*.143*sin(5*s),y,ty*s+alto*g1*(.044*sin(PI*s)-mov*s*s*(arb?.54:.35))),gr*(arb?.6:.48)*g1,tinta(corteza,0x77963a,k<79?.32:.12),.21,7,b,arb&&!j?'a':'r'+j,a)
  if(!path.tope)continue
  const numero=k===88?3:k===72?7:k===90?6:8
  for(let j2=0;j2<numero;j2++){
   const s=.21+.78*(j2+1)/numero,o=path(s),z=17*j+j2
   if(s>path.tope)continue
   const u=hojas*g1*(.77+.40*r(z))*(1-.11*s)
   const phi=a+(j2%2?1:-1)*(1.55-.77*s)
   foliacion(b,o,phi,u,.22+.67*r(210+z),z)
   if(k===72)foliacion(b,o,phi+PI,u,.39,z+1)
   if((k===73||k===74)&&j2%3===0)m.tallo([o,offset(o,polar(phi),u*.016,y,u*.009)],.0015*u,0x65783a,.00004,5)
   if(k>=79&&t<6.4){
    const w=.0029*g1*(1-curva(t,5.35,6.4))
    m.huevo(o,w,w*1.77,w,0x994827,6)
   }
  }
  // Las ramillas nacen sobre la misma polilínea que se dibuja.
  for(let z=0;z<2;z++){
   if(.42+.30*z>path.tope)continue
   const l=brote*g1*(.75+.41*r(j+25+z))
   if(l<.0001)continue
   const o=path(.42+.30*z),phi=a+(z?-.95:1.11)
   const branch=eje(m,7,s=>offset(o,polar(phi),tx*.47*l*s,y,ty*l*((z?.86:.69)*s-.16*s*s)),gr*.20*l,0x7c6c3b,.35,5)
   const cnt=k===88?1:k===90?3:cit||k===71||k===72?6:4
   for(let n=0;n<cnt;n++){
    const p=branch((n+1)/cnt),ang=phi+(n%2?1:-1)*1.20
    foliacion(b,p,ang,.98*hojas*l,.11+.73*r(n+j*3),n+40*j)
    if(k===72)foliacion(b,p,ang+PI,.75*l,.46,n+2)
   }
   if(z===1&&k===72)conjunto(b,branch(.76),phi,j+55)
  }
  if(path.tope>=(k===81?.99:.81)&&(k!==90||j%2===0))conjunto(b,path(k===81?.99:.81),a,j)
 }
}
