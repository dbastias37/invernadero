import {pedicelo} from './pedicelo.js'
import {guiar,hasta} from '../poda/brotes.js'
import {v,y,offset,polar,curva,tinta,cos,sin,PI,tau,max,min,azar} from './malla.js'
import {eje} from './organos.js'
import {hoja} from './hojas.js'
const oro=2.39996323

function lechuga(b){
 const {m,t,r,base,palido}=b
 // El eje corto sostiene todos los niveles de la roseta.
 const tallo=curva(t,1.85,5.36)
 b.radioRoseta=.042+.12*curva(t,2.5,5.94)
 // Reservar el nudo antes de que salga cada brote, también en el cepellón.
 const paso=.00068+.00062*tallo
 const nudos=min(17,max(0,1+(t-1.85)/.27))+5*curva(t,6.4,7.04)
 const altura=max(.029*tallo,paso*nudos)
 if(t>1.85)b.talloPrincipal([base,offset(base,y,altura)],max(.00065,.005*tallo),0x9ab854,max(.00048,.0026*tallo))
 for(let i=0;i<22;i++){
  const germ=i<17?1.85+i*.27:7.04+(i-17)*.1
  let u=curva(t,germ,germ+1.26),a=i*oro+.39
  const p=offset(base,y,(i+1)*paso)
  if((t>7||b.cortes.has('h'+i))&&i<5){
   let corte=b.cortes.has('h'+i)?1:curva(t,7+i*.08,7.27+i*.08)
   if(corte>0)m.tallo([p,offset(p,polar(a),.019,y,.004)],u*.005,0xc7d676)
   u*=1-corte
  }
  const l=b.radioRoseta*(1-.4*curva(i,10,17))
  hoja(b,'h'+i,p,a,l,.37*l,.09+.9*curva(i,1,16),tinta(0x44822c,0xa9c63a,.19+.6*i/22+.15*r(i)),'lechuga',u,.15)
 }
}

function raquis(b,id,p,a,u,tipo,longitud,ang,n){
 if(u<=.0001)return
 let {m}=b,dir=polar(a),l=longitud*u
 const pos=eje(12,k=>offset(p,dir,l*k*cos(ang),y,l*(k*sin(ang)+.18*sin(k*PI))))
 const inicioHoja=m.pos.length/3
 const tag=tipo==='tagete',papa=tipo==='papa',color=tag?0x377035:papa?0x497c34:0x4a852c
 m.tallo(pos.path,l*(tag?.013:.019),0x799841,l*.005,5)
 for(let j=0;j<n;j++)for(let s of [-1,1]){
  let v=.2+j*.6/n+(s>0&&!tag?.055:0),k=tag?.53:papa?.58:.62
  let largo=l*k*(1-.31*j/n)
  hoja(b,id+'.'+j+(s>0?'d':'i'),pos(v),a+s*(1.26-.45*v),largo,largo*(tag?.14:papa?.34:.29),ang*.4-.1,color,tipo,curva(u,v*.47,.84))
 }
 hoja(b,id,pos(.89),a,l*(tag?.48:.63),l*(tag?.073:papa?.204:.181),ang-.27,color,tipo,curva(u,.29,1))
 m.foliar(inicioHoja,id)
}

function tagete(b){
 const {m,t,base,r}=b
 const cuello=offset(base,y,.024*curva(t,2,3))
 const principal=eje(12,k=>offset(cuello,y,.258*curva(b.poda?.cortes.a?.edad??t,2.65,5.2)*k))
 for(let j=0;j<5;j++){
  let u=curva(t,2.65+j*.62,5.2+j*.44),a=oro*j
  const nudo=j%2?principal(.095):cuello
  const punto=j?eje(12,k=>offset(nudo,polar(a),.102*u*k**.68*(b.poda?.ancho||1),y,u*.211*k)):principal
  if(j&&u===0)continue
  if(!j&&t>2)b.talloPrincipal([base,nudo],.001+.002*curva(t,2,3),0x518138,.001+.002*curva(t,2,3))
  const tope=guiar(b,j?'r'+j:'a',punto.path,a,.003*u)
  if(!tope)continue
  if(u)m.tallo(hasta(punto.path,tope),.003*(j?u:curva(t,1.94,3.5)),0x518138,.0016*u)
  for(let i=0;i<5;i++)for(let s=0;s<2;s++){
   if(i*.17>tope)continue
   const k=i*2+s+j*10
   raquis(b,'h'+k,punto(i*.17),i*PI/2+PI*s+a+.4,curva(t,1.85+i*.45+(j?1+j*.47:0),3.1+i*.45+(j?1+j*.47:0)),'tagete',(.033+.029*curva(t,2.5,4.8))*(1-i*.082),.28,4)
  }
  const f=curva(t,5.06+j*.24,5.86+j*.24),ab=curva(t,5.8+j*.22,6.58+j*.22)
  if(tope<1||!f||b.cortes.has('capitulo'+j))continue
  const marchito=curva(t,7.04+j*.1,7.63+j*.1),p=punto(1),ini=m.pos.length/3
  m.huevo(p,.009*f,.014*f,.009*f,0x66802a,10)
  for(let k=0;k<7;k++)hoja(b,'sepalo'+j+'-'+k,p,k*tau/7,.021,.005,1.37-ab*1.9,0x708331,'bractea',f)
  const centro=offset(p,y,.012*f)
  for(let k=0;k<3;k++)for(let h=0;h<13;h++){
   let q=k*13+h,az=q*oro,ap=curva(ab,k*.14,.84+.08*k)
   const tono=tinta(b.f.cultivar===1?(k===0?0x952909:k===1?0xb84a10:0xffb824):b.f.cultivar===2?(k===0?0xffcc32:0xffe175):k===0?0xe55d12:k===1?0xff9616:0xffc132,0x884528,marchito)
   hoja(b,'cap'+j+'.'+q,offset(centro,polar(az),f*.004,y,k*.002*f),az,.025-k*.004,.008-k*.001,
    1.4-ap*(1.56-k*.28)-marchito*(.99+r(q)*.28),tono,'petalo',f*(.45+.55*ap),.18)
  }
  m.disco(offset(centro,y,.008*f),.009*f,.007*f,.009*f,tinta(0xffbc23,0x804626,marchito),11)
  m.organo('capitulo'+j,p,ini)
 }
}

export function tuberculo(m,p,r,key,brotado=false,tierra=0){
 let R=k=>azar(key,k)
 const modificar=(q,u,a)=>{q.x*=1+.071*cos(3*a)*sin(u*PI);q.y+=.08*q.x*q.x;return tinta(0xdeab6c,0x9e653c,R(a+u)*.31)}
 m.huevo(p,r*1.32,r*.83,r,0xc28b53,18,modificar)
 for(let j=0;j<11;j++){
  let a=oro*j,h=1-j/5,k=Math.sqrt(1-h*h)
  let eye=offset(p,v(cos(a)*1.32*k,h*.83,sin(a)*k),r)
  m.huevo(eye,r*.087,r*.055,r*.071,0x845330,7)
  if(brotado&&j<3)m.tallo([eye,offset(eye,y,.007),offset(eye,y,.014,polar(a),.006)],.0025,0xb88a74,.0012)
 }
 for(let j=0;j<28*tierra;j++){
  let a=j*oro,k=.12+.08*R(j)
  m.huevo(offset(p,polar(a),r*.83,y,-r*(.26+R(j)*.5)),r*k,r*k,r*k,0x654331,5)
 }
}

// Anteras conniventes en Solanum. El estilo asoma por el extremo del cono.
function cono(m,p,R,signo){
 if(R<.00001)return
 m.tubo(m.lod?3:6,m.lod?10:20,(u,a)=>{
  const r=R*(.215-.11*u+.035*sin(PI*u))*(1+.16*cos(5*a))
  m.punto(offset(p,polar(a),r,y,signo*R*.58*u),0xffba10,.87+.12*cos(5*a)+.09*u)
 })
 m.pistilo(p,v(0,signo,0),R*.63,R*.045,1,0xb4b939)
}

function papa(b){
 const {m,base,r,t,f}=b
 for(let j=0;j<3;j++){
  const u=curva(t,2+j*.7,5.82+j*.38),a=j*oro
  const P=k=>offset(base,polar(a),u*(j?.125:.019)*k,y,.321*u*k*(1-j*.085))
  if(u){
   const camino=[base,P(.28),P(.61),P(1)]
   if(!j)b.talloPrincipal(camino,.006*u,0x70903c,.002*u)
   else m.tallo(camino,.006*u,0x70903c,.002*u)
  }
  for(let i=0;i<7;i++)raquis(b,'h'+(j*7+i),P(i*.16),i*oro+a,curva(t,1.88+j*.82+i*.42,3.6+j*.82+i*.42),'papa',.045+.077*curva(t,2.76,5.34),.35-i*.045,3)
 }
 const abre=curva(t,4.7,5.5)*(1-curva(t,5.98,6.54))
 if(abre>.01){
  const inicio=offset(base,polar(0),.019*curva(t,2,5.82),y,.321*curva(t,2,5.82))
  for(let i=0;i<3;i++){
   const a=i*oro,D=polar(a),R=.016*abre
   const p=offset(inicio,D,R*1.9,y,R*(2+.57*i))
   m.tallo([inicio,offset(inicio,D,R*.86,y,R*1.76),p],.0014*abre,0x698742,.0008*abre)
   m.tubo(m.lod?4:8,m.lod?15:30,(u,z)=>{
    const l=cos(5*(z+a)),r=R*u*(.84+.16*l)
    m.punto(offset(p,polar(z),r,y,R*(.22*sin(PI*u)-.09*l*u*u)),tinta(0xb398d0,0xfffbff,u*.88),.94+.06*l)
   })
   cono(m,p,R,1)
  }
 }
 if(!b.corte&&!f.extraida)return
 const levantar=curva(t,7,7.94)
 for(let i=0;i<6;i++){
  let k=curva(t,4.18+i*.15,5.62+i*.15),a=i*oro
  if(!k)continue
  let p=b.raizEn?.(.195*k)??v(),q=offset(p,polar(a),(.066+r(i)*.061)*k,y,-k*(.05+.085*r('t'+i)))
  if(!levantar&&!b.cortes.has('papa'+i))m.tallo([p,offset(p,polar(a),.053*k,y,-.018*k),q],.002*k,0xd4bb7a,.001)
  let u=curva(t,5.55+i*.12,6.92+i*.12)
  const ini=m.pos.length/3
  if(u&&!b.cortes.has('papa'+i)){
   q.y+=levantar*.169
   tuberculo(m,q,(.018+.021*r(i+92))*u,i,false,levantar)
   m.organo('papa'+i,q,ini)
  }
 }
 if(f.aporca||t>5.3){
  let h=.044*curva(t,5.3,6.2)*(1-levantar)
  if(h>0)m.banda(9,30,(u,a)=>m.punto(offset(v(),polar(a/2+PI),u*.134,y,h*(1-u*u)),0x75513b),false)
 }
}

function tomate(b){
 const {m,t,r,base}=b
 const alto=(.432+.04*r(50))*curva(t,2,6.1)*b.elongacion
 const P=eje(20,k=>offset(base,y,alto*k,v(sin(11*k),0,cos(12*k)),alto*.022*k))
 if(alto){
  b.talloPrincipal(P.path,.0054*curva(t,1.87,4.28),0x6e9039,.0016)
  if(!m.lod)for(let j=0;j<310;j++){
   let k=r('v'+j),d=polar(j*oro),p=P(k)
   m.tallo([p,offset(p,d,(.0069-.0039*k)*curva(t,1.9,3.9),y,.00135)],.000109,0xdce2a7,.000024,3)
  }
 }
 for(let i=0;i<11;i++){
  let u=curva(t,1.86+i*.336,3.26+i*.336)
  // Reservar desde el brote los huecos que ocuparán los racimos.
  // Girar las hojas después de fructificar causaría un salto en la copa.
  const azimut=({3:2.62,4:4.62,7:3.25})[i]??oro*i+.26
  raquis(b,'h'+i,P(i*.097),azimut,u,'tomate',(.034+.093*curva(t,2.43,5.4))*(1-i*.042),.22+.19*r(i),3)
 }
 if(t>=3.85&&b.f.tutor!==false){
  m.tallo([v(-.029,0,-.021),v(-.018,.534,-.016)],.0046,0xb78b53,.0046,12,'tutor')
  for(let k of [.33,.74])m.tallo(Array.from({length:17},(_,i)=>offset(P(k),polar(i*tau/16),.027,v(-.014,0,-.011),1)),.0018,0x658476,.0018,5,'amarra')
 }
 for(let i=0;i<3;i++){
  const a=.88+i*2.15+(r(340+i)-.5)*.14,dir=polar(a)
  const nodo=P(.405+.205*i),avance=curva(t,4.6+i*.43,5.59+i*.43)
  if(!avance)continue
  // El raquis se arquea gradualmente con el peso. El paso entre nudos se
  // mide sobre su arco y se conserva en la parte más inclinada.
  const carga=curva(t,5.44+i*.34,6.6+i*.34)
  const inicio=.72+.14*r(440+i),giro=1.33+.72*carga,radio=.133*avance/giro
  const transversal=polar(a+PI/2),giroLateral=(i%2?1:-1)*.0021*avance
  const Q=eje(20,k=>{
   const ang=inicio-giro*k
   return offset(nodo,dir,radio*(sin(inicio)-sin(ang)),y,radio*(cos(ang)-cos(inicio)),transversal,giroLateral*sin(1.68*PI*k))
  })
  m.tallo(Q.path,.00265*avance,0x66832d,.00119*avance,8,'pedicelo')
  for(let j=0;j<6;j++){
   const n=i*6+j,d=i*.34+j*.083,flor=curva(t,4.94+d,5.35+d),u=curva(t,5.44+d,6.25+d),rojo=curva(t,6.07+d,6.92+d)
   const id='fruto'+n
   if(!flor||b.cortes.has(id)||t>7.2+n*.064&&rojo>.85)continue
   const ini=m.pos.length/3,p=Q(.30+.14*j)
   const ancho=.0159+.001*r(200+n),caida=.0145+.002*r(520+n)+.005*u
   const sesgo=.0105+.0014*r(610+n)
   const q=offset(p,transversal,(j%2?1:-1)*ancho*flor,dir,sesgo*flor,y,-caida*flor)
   const tangente=j===5?p.clone().sub(Q.path.at(-2)):null
   const torsion=(j%2?-1:1)*(.146+.072*r(790+n))
   pedicelo(m,p,q,(j===5?.00119:.00145)*flor,0x678934,.24+.28*r(600+n),tangente?18:10,torsion,tangente)
   const rad=.0152*u*(.944+.114*r(n))
   if(u){
    const color=tinta(tinta(0x90b53b,0xf0891b,2*rojo),0xc83116,rojo*2-.89)
    // Hombros redondos y una leve depresión bajo los cinco sépalos.
    const h=rad*(.966+.042*r(710+n))
    m.banda(10,16,(w,az)=>{
     const z=cos(w*PI),l=sin(w*PI)
     const x=rad*l*(1+.035*z+.017*cos(5*az+n)*l)
     const nivel=h*(z-1+.058*(1-max(0,z)**10))
     m.punto(offset(q,y,nivel,polar(az),x),color,.88+.12*z)
    },true,'fruto')
   }
   for(let s=0;s<5;s++){
    const az=s*tau/5+.73*n
    const largo=flor*(.011+.0025*r(900+5*n+s)),anterior=m.pos.length/3
    const eje=polar(az),costado=polar(az+PI/2)
    m.banda(6,5,(k,_,j)=>{
     const l=j/2-1,h=sin(PI*k)
     const elevacion=.15*h-.32*u*k*k+.17*k**6-.045*l*l*h
     const ancho=.26*l*h**.72*(1.4-k)+.036*h*sin(az)
     m.punto(offset(q,eje,largo*k,y,largo*elevacion,costado,largo*ancho),0x50832c,.75+.22*k+.09*(1-Math.abs(l)))
    },false)
    m.organo(id+'c'+s,q,anterior)
    hoja(b,id+'p'+s,q,az+.6,.014,.004,-.46,0xffcc28,'petalo',flor*(1-curva(u,0,.42)))
   }
   cono(m,q,.014*flor*(1-curva(u,0,.42)),-1)
   m.organo(id,q,ini)
  }
 }
}

function echeveria(b){
 const {m,t,base,f,r}=b
 const largo=.017+.053*curva(t,2.55,6.16),h=(.022+.105*(b.elongacion-1))*curva(t,1.9,5.8)
 if(h)b.talloPrincipal([base,offset(base,y,h)],.006*curva(t,2,4.3),0x8eb686)
 for(let i=0;i<33;i++){
  let l=largo*(1-.54*curva(i,12,33)),a=i*oro
  const u=curva(t,1.88+i*.133,2.89+i*.133)
  hoja(b,'h'+i,offset(base,y,i*h/32),a,l,l*.265,-.14+1.13*curva(i,0,33),tinta(0x569987,0xb2d2b7,i/36),'crasa',u,-.23)
 }
 // Racimo lateral curvado con campanas de cinco lóbulos.
 const flor=curva(t,5.1,6)*(1-curva(t,6.8,7.5))
 if(flor>.01){
  const inicio=m.pos.length/3,pie=offset(base,y,h*.64),D=polar(2.4)
  const vara=eje(10,u=>offset(pie,D,flor*(.041*u+.102*u**4),y,flor*(.23*u-.091*u**5)))
  m.tallo(vara.path,.0028*flor,0xba8470,.0013*flor)
  for(let i=0;i<5;i++){
   const q=vara(.61+.095*i),lado=polar(2.4+(i%2?1:-1)*1.24)
   const p=offset(q,lado,.018*flor,y,-.004*flor)
   m.tallo([q,offset(q,lado,.01*flor,y,.005*flor),p],.0012*flor,0xb28067,.0009*flor)
   m.tubo(m.lod?4:8,m.lod?10:20,(u,a)=>{
    const l=cos(5*a),r=flor*(.001+.0048*sin(PI*u*.74)+.002*u**6)*(1+.08*l)
    m.punto(offset(p,polar(a),r,y,-.016*flor*u*(1+.12*l*u*u)),tinta(0xe85f63,0xffdb42,curva(u,.55,1)),.92+.08*l)
   })
  }
  m.rama(inicio,'vara',pie,vara(1),.0028*flor)
 }
 let k=curva(t,6.13,7.18),sep=curva(t,7.21,8)
 if(k&&!b.cortes.has('hijuelo')){
  const q=offset(base,polar(.39),.086*k+.032*sep,y,.016*k+.023*sep)
  if(!sep)m.tallo([base,offset(base,polar(.39),k*.048,y,-.011*k),q],.003*k,0x7d9b63)
  const roots=curva(t,6.76,7.35)
  if(roots)for(let i=0;i<6;i++)m.tallo([q,offset(q,polar(i),.004*roots,y,-.009*roots),offset(q,polar(i),.009*roots,y,-(.016+r(i)*.011)*roots)],.00072*roots,0xe5cf92,.0001)
  let ini=m.pos.length/3
  for(let i=0;i<13;i++)hoja(b,'hija'+i,q,i*oro,.027,.007,-.1+i*.097,0x80b39a,'crasa',curva(k,i*.035,.85+i*.012),-.19)
  m.organo('hijuelo',q,ini)
 }
}

// Un solo tubo hasta la punta. Redondear el cambio de dirección dentro
// del último entrenudo sin desplazar las hojas ni los pisos de flores.
function varaLavanda(m,path,q,k,u){
 const punta=path.at(-1),anterior=path.at(-2)
 const largo=anterior.distanceTo(punta),alto=.098*u
 const tramo=min(.016*u,largo*.88)
 const entrada=punta.clone().lerp(anterior,tramo/largo)
 const salida=punta.clone().lerp(q,tramo/alto)
 const puntos=path.slice(6,-1),n=puntos.length
 const verde=0x7f9c69,oliva=0x879267
 const secciones=puntos.map((_,i)=>({
  radio:(.0023-.001*i/n)*k,color:verde,luz:.74+.24*i/n
 }))
 const pasos=m.lod===2?4:8
 const r0=(.0013+.001*tramo/(largo*n))*k
 const r1=(.00118-.0004*tramo/alto)*u
 for(let i=0;i<=pasos;i++){
  const t=i/pasos,w=curva(t)
  puntos.push(entrada.clone().lerp(punta,t).lerp(punta.clone().lerp(salida,t),t))
  secciones.push({radio:r0+(r1-r0)*w,color:tinta(verde,oliva,w),luz:.955-.175*w})
 }
 puntos.push(q)
 secciones.push({radio:.00078*u,color:oliva,luz:.98})
 m.tallo(puntos,.0023*k,verde,.00078*u,7,undefined,secciones)
 // Sólo la parte superior pertenece a la espiga cosechable.
 return m.pos.length/3-(pasos/2+2)*max(3,7-2*m.lod)
}

function lavanda(b){
 const {m,t,r,base}=b
 for(let j=0;j<11;j++){
  const a=oro*j,dir=polar(a),k=curva(t,2.16+j*.29,4.73+j*.215)
  let h=(.188+r(j)*.108)*(j?k:curva(b.poda?.cortes.a?.edad??t,2.16,4.73))*b.elongacion
  const p=eje(15,u=>offset(base,dir,k*(j?(.062+r(j)*.081)*(b.poda?.ancho||1):.013)*u**.69,y,h*u))
  const tope=guiar(b,j?'r'+j:'a',p.path,a,.003*k)
  if(!tope)continue
  const u=curva(t,5.13+j*.097,6.32+j*.097)
  const florece=tope>=1&&u&&!b.cortes.has('espiga'+j)
  if(k){
   const madera=tinta(0x66855f,0x865b3f,curva(t,3,6))
   if(!j)b.talloPrincipal(p.path.slice(0,7),.004*k,madera,.0023*k)
   else m.tallo(p.path.slice(0,7),.004*k,madera,.0023*k)
   if(!florece)m.tallo(hasta(p.path.slice(6),(tope-.4)/.6),.0023*k,0x7f9c69,.0013*k)
  }
  for(let i=0;i<7;i++)for(let s=0;s<2;s++){
   if(.09+i*.119>tope)continue
   let u=curva(t,1.9+j*.31+i*.202,3.21+j*.31+i*.202)
   hoja(b,'h'+(14*j+i*2+s),p(.09+i*.119),a+i*PI/2+s*PI,.037+.022*r(i+j),.0042,.55+.17*r(j),0x6a9477,'lavanda',u,-.12)
  }
  if(!florece)continue
  const punta=p(1),q=offset(punta,y,u*.098)
  const ini=varaLavanda(m,p.path,q,k,u)
  for(let i=0;i<7;i++)for(let s=0;s<4;s++){
   if(t>7.13+j*.074)continue
   let d=polar(s*PI*.5+i*.9),z=curva(t,5.56+j*.113+i*.046,6.27+j*.113+i*.046)
   let origen=offset(q,y,-i*.009*u,d,.003*u)
   m.huevo(origen,.0036*u,.006*u,.0036*u,0x624885,7)
   if(z){
    const color=tinta(b.f.cultivar===1?0xf6f1e2:b.f.cultivar===2?0xe198b2:tinta(0x8255b1,0xbfa1e8,r(i*j+s)),0x96836b,.63*curva(t,6.68+j*.069,7.13+j*.074))
    const lado=v(-d.z,0,d.x)
    // Labio superior bífido y labio inferior trilobulado.
    m.tubo(m.lod?3:5,m.lod?8:12,(t,a)=>{
     const k=cos(a),r=z*(.0012+.0023*t**3)
     const lobulo=k>0?-cos(4*a):-cos(6*a)
     const l=z*t*(.007+.001*t**3*lobulo)
     m.punto(offset(origen,d,l,y,l*.54+r*k,lado,r*sin(a)),color,.78+.23*t+.08*k)
    })
   }
  }
  m.organo('espiga'+j,punta,ini)
 }
}
import {girasol} from './girasol.js'
export const especies=[lechuga,tagete,papa,tomate,echeveria,lavanda,girasol]
