import {agarre} from '../../agua/cotas-regadera.js'
import {chorro as emitir,salidas,anguloRoseta} from '../../agua/chorros.js'
import {sacoFlexible} from '../../sacos.js'
import {rodear,envolver,anillas} from '../../agarres.js'
import * as T from 'three'
import {grupo as G,caja as B,bola as S,cil as C,arco,aro,torno,soldar} from '../taller.js'
import {crearEstudio,fichas} from '../index.js'
import {perfil} from '../manifiesto.js'
import {limpiar} from '../malla.js'
import {dedos} from '../gestos.js'
import {libre20,caja20} from '../../qx/poses20.js'
import {power,under,barGrip,triggerAngle} from '../../grip.js'
import {V,Q,smooth,sello,pi} from './escena.js'
const arte=crearEstudio(),verde=0x276450,oro=0xf7ab36,marfil=0xffedc6,rojo=0xcb532f,tierra=0x613622
const pt=(o,...p)=>o.localToWorld(V(...p)),orient=(o,q=Q())=>o.getWorldQuaternion(Q()).multiply(q)
const mover=(o,v,q=Q())=>{o.position.copy(v);o.quaternion.copy(q)}
const giro=(a,b,u)=>a.clone().slerp(b,u)
const toque=(p,v,q=Q())=>({p,v,q})
const anclar=(p,o,x,y,z,q)=>toque(p,pt(o,x,y,z),orient(o,q))
const pin=(v,u=0,r=.25,q=Q(-1.04),size=1)=>toque(dedos({id:'pellizcar'},size,u,r),v,q)
function abrir(p,u){
 for(let [j,d] of p.digits.entries())for(let i=1;i<4;i++){
  d[i][0]+=u*i*(j===4?.61:.85);d[i][2]+=u*i*(j===4?.47:-.52)
 }
 return p
}
function hoja(g,x,y,z,a,c){
 const f=G(g,x,y,z);f.rotation.y=a
 S(f,c,.043,0,0,.046,.006,.021)
 arco(f,0xc9cd65,[[0,.004,0],[.028,.0065,0],[.081,.004,0]],.0009)
 return f
}
function paquete(g,mini=false){
 const p=G(g)
 B(p,marfil,0,0,0,.092,.124,.008,.002)
 B(p,verde,0,.021,.004,.091,.068,.002)
 sello(p,mini?'ECHEVERIA':'LECHUGA',0,-.03,.0045,.083,.023)
 sello(p,'Invernadero',0,.044,.0053,.075,.014,'#ffedc6','#276450')
 for(let j=-2;j<=2;j++)S(p,0xa9c947,j*.009,.008,.005,.009,.019,.002).rotation.z=-j*.35
 return p
}
function granos(g,n,c,r){
 return Array.from({length:n},(_,i)=>S(g,c,i*.001,0,0,r,r*1.38,r))
}
function chorro(ps,t,a,b,desde,hasta,duracion,radio){
 ps.forEach((p,i)=>{
  const fase=i/ps.length,d=(t-a)/duracion-fase,k=d-Math.floor(d),salida=t-duracion*k
  p.visible=salida>=a&&salida<b
  const e=desde.clone().lerp(hasta,k)
  e.y=desde.y+(hasta.y-desde.y)*k*k
  e.x+=Math.sin(i*13)*radio*k;e.z+=Math.cos(i*17)*radio*k
  p.position.copy(e)
 })
}
function saco(g,x,alto=.25,w=.135,d=.078,abono=false){
 const s=G(g,x,0,-.06)
 const mezcla=abono?{titulo:'Abono',detalle:'Crecimiento',cantidad:'1 kg',tono:'#a7492a'}:
  {titulo:'Humus',marca:'Miga de Monte',detalle:'Sustrato de cultivo',cantidad:'5 L'}
 return {s,...sacoFlexible(s,{ancho:2*w,alto,fondo:2*d,abertura:1,animado:true,...mezcla})}
}
function bandeja(g,x=0,z=-.085,w=.34,d=.26,h=.085){
 const b=G(g,x,0,z)
 B(b,verde,0,h*.42,0,w,h*.84,d,.01)
 B(b,tierra,0,h-.01,0,w-.008,.019,d-.008,.004)
 for(let a of [-1,1]){
  B(b,verde,0,h-.004,a*d*.5,w+.01,.018,.009,.004)
  B(b,verde,w*.5*a,h-.004,0,.009,.018,d,.004)
 }
 for(let i=0;i<73;i++)S(b,i%4?0x865034:0xddbb88,Math.sin(i*11.13)*(w/2-.012),h-.001,Math.cos(i*5.85)*(d/2-.012),.002+i%3*.0008)
 soldar(b);return b
}
// La mano siempre recibe un anclaje del objeto común, nunca de la cámara.
export async function montaje(clip,opciones={}){
 const g=new T.Group(),{id,ms}=clip,es=(...ids)=>ids.includes(id)
 const ficha=fichas[opciones.mini?4:0],radio=ficha.mm[0]/20
 async function modelo(sku,p=g,opts={}){
  const obj=await arte.instanciar({sku,id:sku+'-02D',semillaVisual:74129,contexto:'estudio',humedad01:.52,pose:3.85,...opts})
  p.add(obj.raiz);return obj.raiz
 }
 async function maceta(ml=1000,x=0,z=-.08,planta=true,llena=true){
  const {r,h,interior}=perfil('greda',ml),m=await modelo('macetero.greda.'+ml+'ml',g,{lleno:llena})
  m.position.set(x,0,z)
  if(planta){
   const flor=await modelo('planta.'+fichas[1].id,m,{pose:4.65})
   flor.position.y=h-.009;flor.scale.setScalar(.67)
  }
  return {m,r,h,interior}
 }
 let anim,focus=V(0,.175,-.035),datos={}
 if(es('maceta','borde','plato','aislar','entregar')){
  const borde=es('borde'),base=es('plato'),{m,r,h}=await maceta(borde?1000:3000,0,0,!borde,!borde)
  const plato=G(g),R=r*1.16
  torno(plato,0x396354,[[0,0],[R*.91,0],[R,.019],[R-.005,.02],[R*.9,.006],[0,.006]])
  datos={m,r,h,plato};focus=V(0,.205,-.036)
  anim=(t,u,size)=>{
   const a=clip.efectos[0][0],lev=u(a,base?1080:borde?720:840),sol=es('aislar')?u(1390,1730):0
   const off=1-u(0,a)+sol,move=u(650,1390),baja=es('aislar')?u(945,1390):0
   const q=Q(0,0,base?.24*(u(160,350)-u(435,670)):borde?-.082*lev:0)
   const v=V(es('aislar')?-.15+.3*move:0,.155*(lev-baja)+(base?R*Math.sin(.24)*(u(160,350)-u(435,670)):0),-.068+.114*(lev-baja)-(es('entregar')?.235*u(840,1260):0))
   mover(plato,base?v:V(es('aislar')?-.15:0,0,-.068),base?q:Q())
   mover(m,v.clone().add(V(0,es('aislar')?.006*(1-baja):.006,0).applyQuaternion(q)),q)
   if(borde)return [null,pin(pt(m,r*1.034+.108*off,h-.008+.093*off,0),off,.50,Q(-1.31),size)]
   return [-1,1].map(a=>{
    if(base&&a===1){
     const mano=under(.019/size)
     for(let i=0;i<5;i++)for(const n of mano.digits[i])n[1]+=(i===4?.06:-.06)/size
     return anclar(mano,plato,R+.13*off,.00018,0)
    }
    const {p,x}=rodear({w:2*r,bodyH:h,type:'greda'},size,true)
    return anclar(abrir(p,off),m,a*(x+.14*off),h*.52+.028*off,.147*off)
   })
  }
 }else if(es('cargar','cinta','caja','alcanzar')){
  const box=G(g,0,0,-.067),w=.184,d=.133,h=.179,carton=0xba814e
  B(box,carton,0,.004,0,w*2,.008,d*2)
  for(let a of [-1,1]){
   B(box,carton,a*w,h/2,0,.006,h,d*2)
   B(box,0xdca567,0,h/2,a*d,w*2,h,.006)
  }
  sello(box,'Para ti, de Cata',0,.109,d+.004,.19,.051)
  const papel=B(box,marfil,0,h-.042,0,.343,.009,.249,.004),pack=paquete(box)
  mover(pack,V(0,.101,0),Q(-pi/2))
  const tapas=[-1,1,-1,1].map((a,i)=>{
   const ext=i<2,f=G(box,ext?w*a:0,h-(ext?0:.009),ext?0:d*a)
   B(f,ext?0xe4b67b:0xc9935c,ext?-a*w*.5:0,0,ext?0:-a*d*.5,ext?w-.002:2*w-.008,.006,ext?d*2:d-.002,.002)
   // Las mitades de la cinta siguen adheridas al abrir las solapas.
   if(ext)B(f,oro,-a*(w-.010),.0035,0,.016,.001,d*2)
   return f
  })
  const cinta=B(box,oro,0,h+.0035,0,.0041,.001,d*2)
  const ranura=B(box,0x492c22,0,h+.0031,0,.004,.0007,d*2)
  ranura.visible=false
  const cutter=G(g)
  B(cutter,0xf5f0d9,0,0,0,.031,.033,.158,.008)
  B(cutter,0x247d85,0,-.013,.009,.029,.012,.132,.005)
  B(cutter,0x306267,0,.016,.004,.009,.004,.105,.001)
  B(cutter,0x359fa7,0,.018,.021,.014,.005,.025,.002)
  const filo=B(cutter,0xa1b4b4,0,-.003,-.066,.019,.003,.038)
  datos={cutter,filo,cinta,ranura,tapas}
  cutter.visible=es('cinta')
  anim=(t,u,size)=>{
   const up=es('cargar')?u(420,1100):0,off=1-u(0,420)
   box.position.y=up*.147;box.position.z=-.067+up*.089
   const side=(a,k)=>{
    const mano=caja20()
    mano.digits[4]=[[-1.84,-1.22,9.42],[-4.94,-.19,9.04],[-7.12,1.18,8.28],[-9.12,2.25,8.04]]
    return anclar(abrir(mano,k),box,a*(w+(.04*size)+.115*k),.119,d-.065*size+.063*k)
   }
   cinta.visible=es('cargar')||es('cinta')&&t<1320
   if(es('cargar'))return [side(-1,off),side(1,off)]
   if(es('cinta')){
    const lift=u(320,570)-u(1490,1675),slide=u(505,855)-u(1410,1630)
    const k=1-u(0,320)+u(1675,1740),corte=u(935,1320)
    const baja=u(830,935)-u(1320,1430)
    const inclina=u(375,780)-u(1430,1660)
    const q=Q(-.68*inclina,.10+.44*slide,-.13*inclina)
    filo.position.z=-.054-.038*inclina
    // En primera persona el fondo (-Z) corresponde a la parte alta de la pantalla.
    // El corte y el contacto usan la misma distancia recorrida desde ese borde.
    const z=-d+2*d*corte
    const punta=V(0,filo.position.y,filo.position.z-.019).applyQuaternion(q)
    const punto=pt(box,0,h+.004,z).sub(punta)
    const v=V(.305,.019+.29*lift,.081).lerp(punto,slide)
    v.y+=(1-baja)*slide*.049
    mover(cutter,v,q)
    cinta.scale.z=1-corte;cinta.position.z=d*corte
    ranura.visible=corte>0;ranura.scale.z=corte;ranura.position.z=-d*(1-corte)
    return [side(-1,0),anclar(abrir(envolver(size),k),cutter,.079*k,.124*k,.047*k)]
   }
   const reposo=j=>V((j*2-1)*.264,.29,.107)
   const hands=[0,1].map(j=>pin(reposo(j),1)),open=es('alcanzar')
   tapas.forEach((f,i)=>{
    const a=i%2?1:-1,end=clip.efectos[i]?.[0],s=open?1:u(i?clip.efectos[i-1][0]+42:140,end)
    f.rotation[i<2?'z':'x']=(i<2?-a:a)*s*2.38
    if(!open){
     const reach=(1-u(end-426,end-351))+u(end,end+(i===2?145:181))
     const dest=pt(f,i<2?-a*w*.8:0,.009,i<2?.04:-a*d*.8)
     const j=i<2?i:i-2
     if(reach<1)hands[j]=pin(dest.lerp(reposo(j),reach),reach,.33,Q(-1.05),size)
    }
   })
   let k=open?1:u(1800,2160);papel.position.set(-.294*k,h-.042+.184*Math.sin(k*pi)+.059*k,0);papel.rotation.z=k*1.21
   if(open)return [side(-1,0),pin(pt(pack,.035,.042,.009).add(V(.112,.22,.093).multiplyScalar(1-u(0,480))),1-u(250,480))]
   if(t>=1720){
    const off=1-u(1720,1820)+u(2160,2390)
    hands[0]=pin(pt(papel,-.098,.006,0).lerp(reposo(0),off),off)
   }
   return hands
  }
 }else if(es('abrir','cerrar','pc1','pc2')){
  const base=G(g,0,0,-.06),lid=G(base,0,.015,-.111)
  B(base,0x586d68,0,.006,0,.33,.012,.225,.006)
  B(lid,0x355751,0,.005,.111,.33,.01,.223,.005)
  B(lid,0xc1dfa4,0,-.001,.111,.31,.002,.193)
  sello(lid,'Invernadero',0,-.0022,.112,.21,.055).rotation.x=pi/2
  for(let j=0;j<5;j++)for(let i=0;i<13;i++)B(base,marfil,(i-6)*.022,.014,j*.022-.087,.019,.004,.017,.001)
  B(base,0xabb5a1,0,.013,.067,.11,.003,.06,.002)
  anim=(t,u,size)=>{
   if(es('pc1','pc2')){
    const uno=es('pc1'),a=uno?205:190,b=uno?1450:1070,off=1-u(0,a)+u(b,ms)
    const lev=u(a,uno?790:615)-u(uno?970:700,b),rot=uno?u(a,790)-u(970,1450):0
    mover(base,V(-.104+.21*u(a,b),.194*lev,-.046+.144*lev),Q(0,0,rot*1.52))
    return [-1,1].map(a=>a<0&&uno?null:anclar(under(.025/size),base,a*(.164+.12*off),0,.03+.078*off))
   }
   const op=es('abrir'),s=op?u(300,760):1-u(345,930)
   lid.rotation.x=-1.94*s
   const k=op?1-u(0,300)+u(760,1050):1-u(0,345)
   return [toque(libre20(.04),V(-.102,.043,.155-.049*(op?u(760,1050):1)),Q(-pi/2)),
    pin(pt(lid,.083,.006,.221).lerp(V(.099,.048,.013),k),k,.51,Q(-.8,1.45),size)]
  }
 }else if(es('bolsas','hilo','saco')){
  const env=es('bolsas'),{s,boca,borde}=saco(g,env?-.144:0,.244,.125)
  if(env){
   const p=saco(g,.134,.218,.091,.054,true)
   p.boca(0);boca(0)
   anim=t=>{s.rotation.y=.68*Math.sin(2*pi*t/ms);p.s.rotation.y=-s.rotation.y;return []}
  }else{
   const tirar=es('hilo')
   const hilo=tirar?Array.from({length:20},()=>C(s,marfil,0,0,0,.0016,1,.0016,6)):null
   const eje=V(0,1,0)
   anim=(t,u,size)=>{
    const k=tirar?u(295,890):u(160,870),off=1-u(0,175)+u(tirar?890:870,ms)
    boca(tirar?0:k)
    const extremo=borde(.96,1).add(V(.088*k,.122*k,.017*k))
    if(hilo){
     // El extremo libre se levanta y el nudo recorre el borde hasta soltarlo.
     const nudo=.96-1.92*k
     let prev=borde(-.96,1)
     for(const [j,p] of hilo.entries()){
      const x=-.96+1.92*(j+1)/hilo.length
      const v=x<=nudo?borde(x,1):borde(nudo,1).lerp(extremo,(x-nudo)/(.96-nudo))
      if(x<=nudo)v.y+=.001
      p.position.lerpVectors(prev,v,.5)
      p.scale.y=prev.distanceTo(v)+.0006
      p.quaternion.setFromUnitVectors(eje,v.clone().sub(prev).normalize())
      p.visible=t<890;prev=v
     }
    }
    return [-1,1].map(a=>{
     const ancla=tirar&&a>0?extremo:borde(a*(.65-.15*k),a)
     const v=s.localToWorld(ancla).add(V(a*.079,.069,.075).multiplyScalar(off))
     // Al separar los labios, ambas muñecas giran en espejo hacia el saco.
     const q=tirar?Q(-.93):Q(-1.17+.17*off,a*(.93-.62*off),-a*.27)
     return pin(v,off,.22,q,size)
    })
   }
  }
 }
 else if(es('sacar','vaciar','recoger','distribuir','caida','palanca')){
  const sacoAlto=es('sacar','vaciar'),recoge=es('sacar','recoger','palanca'),parcial=es('caida')
  if(sacoAlto)saco(g,-.157,.19,.121,.116)
  else bandeja(g,-.149,-.08,.272)
  if(!recoge)bandeja(g,.147,-.08,.253)
  const pala=await modelo('herramienta.pala'),carga=S(pala,tierra,.137,.045,0,.06,.021,.039)
  const gr=granos(g,30,tierra,.005),monte=S(g,tierra,.136,.084,-.073,.076,.025,.06)
  const raiz=es('palanca')?await modelo('planta.'+fichas[0].id,g,{cepellon:true,pose:3.37}):null
  datos={pala,carga,monte,raiz}
  anim=(t,u,size)=>{
   // El nuevo origen es la postura que antes se veía en 0,766 s.
   // Al inicio el metal y el cepellón quedan enterrados en la bandeja.
   if(raiz){
    const giro=u(0,292),salida=u(146,ms)
    const pivote=V(-.145-.036*salida,.048+.147*salida,-.058+.04*salida)
    const q=Q(0,2.11+.17*salida,-.245+.405*giro-.118*salida).multiply(Q(-.14*giro))
    mover(pala,pivote.clone().sub(V(.137,.022,0).applyQuaternion(q)),q)
    raiz.position.copy(pivote).add(V(-.018,.034+.018*salida,0))
    carga.visible=monte.visible=false;gr.forEach(p=>p.visible=false)
    return [pin(pt(raiz,-.025,.012-.024*salida,.009),.27*(1-giro),.54,Q(-.81),size),
      anclar(envolver(size,true),pala,-.072,.032,0,Q(0,-pi/2))]
   }
   const entrada=es('sacar')?u(215,650):es('recoger')?u(270,550):0
   const origen=sacoAlto?.144:.084
   let x=-.138,y=origen+.153-.165*entrada,z=-.055,tilt=0,roll=0,off=0,fraccion=0
   if(recoge){
    let lift=u(es('sacar')?830:710,ms)
    x+=.096*lift;y+=.168*lift;z+=.05*lift
    tilt=-.72*(u(0,265)-u(es('sacar')?650:550,es('sacar')?830:710))
    if(es('recoger')){off=1-u(0,135);x+=.132*off;y-=.199*(1-u(135,270));z+=.182*off}
    
   }else if(es('distribuir')){
    x+=.277*u(316,674);y=.081+.122*u(180,423);roll=1.78*(u(650,960)-u(960,1140))
   }else if(parcial){
    x=.078+.075*u(330,710);y=.182+.047*u(710,860)
    roll=.82*u(165,330)-.47*u(330,500)+1.24*u(500,710)-.92*u(710,860)
   }else{
    x=.146-.27*u(714,930);y=.229-.043*u(0,225)+.098*u(580,900)
    roll=1.88*(u(180,580)-u(580,776))
   }
   const evento=clip.efectos.at(-1)[0],primer=parcial?330:evento
   if(!recoge)fraccion=parcial?.5*(u(330,441)+u(710,820)):u(evento,evento+135)
   carga.visible=!raiz&&(recoge?t>=evento:!es('distribuir')||t>=180)&&fraccion<1
   carga.scale.y=.021*(1-fraccion);monte.visible=fraccion>0;monte.scale.y=.028*fraccion
   const dentro=recoge?u(es('sacar')?180:265,es('sacar')?630:582):0
   const plano=recoge?u(es('sacar')?676:600,ms):0
   // La normal del cuenco gira hacia la izquierda del jugador. La mano
   // comparte la rotación de la pala y la carga se nivela al retirarla.
   const q=Q(0,2.04+.23*dentro-.15*plano,tilt).multiply(Q(-roll-.62*dentro+.48*plano)),v=V(x,y,z)
   mover(pala,v.clone().sub(V(.137,.022,0).applyQuaternion(q)),q)
   const ini=parcial&&t<700?primer:evento
   chorro(gr,t,ini,recoge?ini:ini+68,pt(pala,.134,.047,.012),V(x,.09,z),111,.035)
   return [null,anclar(abrir(envolver(size,true),off),pala,-.072,.032+.074*off,0,Q(0,-pi/2))]
  }
 }else if(es('alisar','arco')){
  bandeja(g,0,-.037,.41,.29)
  const montes=[-1,0,1].map(i=>S(g,tierra,i*.109,.083,-.051,.079,.021,.067))
  anim=(t,u,size)=>{
   const arc=es('arco'),k=arc?u(145,774):u(270,455)-u(455,870)
   const x=arc?-.113+.224*k:.109*k-.094*u(550,870)
   const off=1-u(0,arc?145:270)+u(ms-163,ms)
   montes.forEach((p,i)=>p.scale.y=.021-.019*u(165+i*180,365+i*180))
   return [pin(V(-.205,.093+.064*off,.047),off,.47),toque(libre20(0,0,.01),V(x,.085+.046*size+.087*off,.08-(arc?.071*Math.sin(k*pi):.032)),Q(-1.46,.15*k))]
  }
 }else if(es('sobre','verter','pellizcar')){
  const pack=paquete(g,opciones.mini),tira=B(g,oro,0,0,0,.092,.013,.007,.001)
  const pinza=es('pellizcar'),romper=es('sobre')
  pack.visible=!pinza;tira.visible=romper
  if(pinza)bandeja(g,.056,-.137,.208,.145,.067)
  const seeds=granos(g,9,0x552912,radio/100)
  for(const s of seeds)s.scale.set(...ficha.mm.map(x=>x*.0005))
  datos={semilla:seeds[0]}
  focus=V(0,.164,-.024)
  anim=(t,u,size)=>{
   if(romper){
    seeds.forEach(p=>p.visible=false)
    mover(pack,V(-.036,.168,.012),Q(-.45,-.08,.084))
    const off=1-u(0,460),cut=u(629,925),ret=u(925,1140)
    mover(tira,pt(pack,.031*cut+.073*ret,.068+.036*cut+.024*ret,0),orient(pack,Q(0,0,.51*cut)))
    return [pin(pt(pack,-.035,.046,.003),0,.42,Q(-.74,-1.54),size),pin(pt(tira,.038,0,0).add(V(.118,.064,.087).multiplyScalar(off)),off,.34,Q(-.71,1.41),size)]
   }
   const leave=pinza?u(265,680):0
   const palma=V(-.063-.129*leave,.159-.05*leave,.063+.087*leave)
   const izquierda=toque(libre20(.22),palma.clone().add(V(-.047,-.021,.058).multiplyScalar(size)),Q(pi/2,-.68,pi))
   const up=u(155,352)-u(515,815),trav=u(300,742),dest=V(-.063+.121*trav,.159+.075*up-.052*trav,.063-.195*trav)
   if(!pinza){
    const acercar=u(0,490)-u(800,1160)
    const q=Q(-.4,0,.38+1.64*(u(345,690)-u(790,1150)))
    mover(pack,palma.clone().add(V(.145-.144*acercar,.163-.043*acercar,-.012)).sub(V(0,.062,0).applyQuaternion(q)),q)
   }
   seeds.forEach((p,i)=>{
    let d=palma.clone().add(V(Math.sin(i*4.58)*.012,0,Math.sin(i*8.53)*.012))
    if(pinza&&!i)d=dest.clone().lerp(V(.058,.068,-.132),u(815,930))
    if(!pinza){let k=u(620+i*14,790+i*14);p.visible=k>0;d=pt(pack,0,.062,0).lerp(d,k*k)}
    p.position.copy(d);p.rotation.z=pi*.5*(pinza&&!i?0:1)
   })
   const off=1-u(0,155)+u(815,950)
   return [izquierda,pinza?pin(dest.add(V(.06,.072,.043).multiplyScalar(off)),off,radio,Q(-.46,.53,.18),size):pin(pt(pack,.038,-.033,0),0,.42,Q(-.71,.37,.47),size)]
  }
 }else if(es('tomarAgua','regar','botella','pulverizar','dejar','tratar')){
  const lata=es('tomarAgua','regar'),lev=es('tomarAgua','botella'),dejar=es('dejar')
  const jarra=await modelo(lata?'regadera.4000ml':'aspersor.agua.1000ml',g,{llenado01:.63})
  const gatillo=jarra.getObjectByName('Gatillo'),{h}=await maceta(1000,-.148,-.096,!lata)
  const agua=emitir(g),gotas=agua.piezas
  const nivel=jarra.getObjectByName('Líquido · '+(lata?'regadera':'spray'))
  let anterior=0
  if(es('tratar'))sello(jarra,'CUIDADO',0,.077,-.061,.085,.025,'#ffedc6','#cb532f').rotation.y=pi
  datos={jarra,gatillo,gotas}
  focus=V(.02,lata?.277:.191,-.042)
  anim=(t,u,size)=>{
   const dt=t>anterior?(t-anterior)/1000:0
   anterior=t
   const alto=lev?u(lata?410:320,ms):dejar?1-u(0,380):1
   const off=lev?1-u(0,lata?410:320):dejar?u(380,740):0
   if(lata){
    const k=lev?0:u(0,525)-u(806,1210)
    const q=giro(Q(0,pi),Q(0,pi,-1.13),k)
    const asa=V(.253-.084*alto-.073*k,agarre[1]+.099*alto+.035*k,-.078+.018*alto)
    mover(jarra,asa.clone().sub(V(...agarre).applyQuaternion(q)),q)
    nivel.actualizar(.63-(lev?0:.044*u(410,970)),dt)
    if(!lev)agua.mostrar('regadera',pt(jarra,...salidas.regadera),V(-.145,h-.006,-.096),(t-410)/1000,{
     emision:.56,presion:.82,ancho:.053,
     lado:V(Math.cos(anguloRoseta),Math.sin(anguloRoseta),0).applyQuaternion(q),
     fondo:V(0,0,1).applyQuaternion(q)})
    return [null,anclar(abrir(barGrip(),off),jarra,agarre[0]-.087*off,agarre[1]+.061*off,agarre[2]-.108*off,Q(0,pi))]
   }
   const apretar=lev||dejar?0:u(49,240)-u(240,430)
   if(datos.gatillo)datos.gatillo.rotation.z=triggerAngle(apretar)
   mover(jarra,V(.225-.085*alto,.095*alto,.008-.036*alto),Q(0,pi-.19,-.092*alto-.037*apretar))
   nivel.actualizar(.63-(lev||dejar?0:.013*u(240,354)),dt)
   if(!lev&&!dejar)agua.mostrar('spray',pt(jarra,...salidas.spray),V(-.133,.178,-.089),(t-240)/1000,
    {emision:.114,ancho:.067,color:es('tratar')?0xffed9a:undefined})
   return [null,anclar(abrir(power(1.8/size,apretar),off),jarra,-.118*off,.1575+.035*off,-.068*off,Q(0,-pi/2))]
  }
 }else if(es('abrazar','enmacetar','ajuste')){
  const solo=es('abrazar'),estrecha=es('ajuste'),ml=estrecha?350:1000
  const {h,interior,pared}=perfil('greda',ml)
  if(!solo){
   const {m}=await maceta(ml,0,-.099,false,false)
   const alto=h-.049-pared
   C(m,tierra,0,pared+alto*.5,0,interior*.793,alto,interior*.676)
  }
  const raiz=await modelo('planta.'+(opciones.especie??fichas[0].id),g,{cepellon:true,pose:3.15,
   semillaVisual:opciones.semillaVisual??74129,sintomas:opciones.sintomas??[]})
  datos={raiz,holgura:interior-.0235,cepellonMl:50}
  anim=(t,u,size)=>{
   const a=estrecha?160:180,b=estrecha?910:890,lev=u(a,solo?730:355),cen=solo?0:u(319,542)
   const bajar=solo?0:u(540,b),ret=solo?0:u(b,ms),inicio=1-u(0,a)
   raiz.position.set(-.056*(1-cen),.047+.179*lev-(.226-h+.004)*bajar,.134-.233*cen)
   // El cepellón mide apenas 47 mm. Las yemas opuestas toman sus costados,
   // conservando toda la anchura de la palma y la separación de los nudillos.
   const soltar=solo?0:u(710,b)
   // Radio al punto de apoyo más el grosor de la yema a la escala elegida.
   const contacto=.0213+.012*size
   const libre=inicio+ret
   return [-1,1].map(lado=>{
    const p=libre20(.29-.084*soltar+.114*ret,0,.047+.063*libre)
    const q=giro(Q(-1.86,.95*lado,.14*lado),Q(-1.36,.18*lado,.02*lado),libre)
    const indice=V(...p.digits[0][3]);indice.x*=lado
    const apoyo=pt(raiz,lado*(contacto+.025*soltar),-.017+.054*soltar,.008)
    const v=apoyo.sub(indice.applyQuaternion(q).multiplyScalar(.01*size))
    // Tras descargar, las muñecas salvan el labio y retornan a una postura de reposo.
    v.lerp(V(.237*lado,.122,.21),libre)
    v.y+=.048*Math.sin(ret*pi)
    return toque(p,v,q)
   })
  }
 }else{
  const {h,m}=await maceta(1000,-.054,-.077,false)
  arco(m,verde,[[0,h-.015,0],[0,h+.043,.01],[.023,h+.113,0],[0,h+.167,-.012]],.004)
  for(let i=0;i<6;i++)hoja(m,.011,h+.051+i*.021,-.007,2.29*i+1.37,i%2?0x6b982d:0x82b54b).rotation.z=.25
  const limbo=hoja(m,.014,h+.084,.012,0,es('hoja')?0xbb7632:0x8cc448)
  const tij=G(g),aros=[-1,1].map(a=>{
   const eje=G(tij,0,0,.0024*a),alto=a>0
   const color=0x329882
   B(eje,0xc5dbd7,-.033,0,0,.108,.012,.004,.0018)
   arco(eje,color,[[.009,0,0],[.028,.013*a,0],[alto?.069:.04,.024*a,0]],.006)
   const ojo=aro(eje,color,alto?.094:.09,alto?.024:-.024,0,.021,.0046)
   ojo.rotation.x=0;ojo.scale.x=alto?1.16:2.62
   return eje
  })
  C(tij,oro,0,0,0,.007,.015).rotation.x=pi/2
  tij.visible=es('tijera');datos={tij,aros}
  const papa=S(g,0xad662c,.086,.035,.003,.042,.035,.057)
  papa.visible=es('cosechar')
  anim=(t,u,size)=>{
   const left=pin(pt(m,.002,h+.061,.005),1-u(0,305),.45,Q(-.78),size)
   if(es('cosechar')){
    const lift=u(420,1160),off=1-u(0,420)
    papa.position.set(.086+.027*lift,.035+.172*lift,.003+.126*lift)
    return [null,pin(papa.position.clone().add(V(.066,.104,.106).multiplyScalar(off)),off,4.17,Q(-1.14),size)]
   }
   const tijera=es('tijera'),lateral=es('lateral'),ver=es('girar'),a=lateral?600:tijera?160:550
   const ret=u(a,ms),off=1-u(0,a-78)+u(ms-110,ms)
   limbo.position.set(.014+(ver?0:.191*ret),h+.084-(ver?0:(h+.077)*ret)+.061*Math.sin(ret*pi),.012+(ver?0:.104*ret))
   limbo.rotation.x=ver?1.87*(u(435,910)-u(1050,1450)):0
   if(tijera){
    const k=u(0,160)-u(160,420),theta=.209*(1-k)
    mover(tij,pt(m,.077+.057*ret,h+.085+.035*ret,.031+.039*ret),Q(-.39,-.51,-.052))
    aros[0].rotation.z=-theta;aros[1].rotation.z=theta
    return [left,anclar(anillas(theta,size),tij,0,0,0)]
   }
   return [left,pin(pt(limbo,.046,0,0).add(V(.115,lateral?.011:.088,.081).multiplyScalar(off)),off,.42,Q(-.91,lateral?1.09:.04),size)]
  }
 }
 return {g,datos,focus,pose(t,size=1,permitir=true){
  const hands=anim(t,(a,b)=>smooth(t,a,b),size)
  if(!permitir)datos.gotas?.forEach(p=>p.visible=false)
  return hands
 },destruir(){g.removeFromParent();limpiar(g)}}
}
