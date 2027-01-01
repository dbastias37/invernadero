import {coloniaEnPlanta} from '../inspeccion/colonia.js'
import {hierba} from '../cuidados/hierba.js'
import {Malla,v,y,offset,polar,azar,curva,tinta,cos,sin,PI,tau,max,min} from './malla.js'
import {especies} from './especies.js'
import {hoja} from './hojas.js'
import {grano} from './semillas.js'
import {eje,embrion,tira} from './organos.js'
import {edad} from './fichas.js'

function raiz(b,p){
 const {m,t,r,e,hipoxia}=b
 const k=curva(t,0,1.6),prof=(.008+.041*curva(t,.76,3)+[.039,.095,.12,.15,.026,.116,.19][e.i]*curva(t,3,6))*k
 if(!k)return
 const color=tinta(0xecd89e,0x673927,hipoxia)
 const P=eje(22,u=>offset(p,v(sin(8*u)*prof*.066,-prof*u,sin(5*u)*prof*.033),1))
 const ini=m.pos.length/3,ancho=.00034*k+.002*curva(t,.91,3.72)
 m.tallo(P.path,ancho,color,.00007*k)
 m.huevo(p,ancho,ancho*1.12,ancho,color,9)
 if(!m.lod){
  const w=.000105*k
  m.huevo(P(1),w,1.75*w,w,color,7)
  for(let j=0;j<31;j++){
   const q=P(.755+j*.006),a=j*2.4
   m.tallo([q,offset(q,polar(a),k*(.00072+r('pelo'+j)*.00057),y,.00028*k)],.000045*k,color,.000009*k,3)
  }
 }
 for(let j=0;j<34;j++){
  let u=curva(t,.81+j*.048,1.78+j*.067),a=2.4*j+e.i*.2
  if(!u)continue
  let nodo=P(.052+j*.024),l=prof*u*(1-j*.015)*(.4+r(j)*.48)
  let puntos=Array.from({length:9},(_,s)=>offset(nodo,polar(a+.15*sin(s)),l*.58*(s/8)**.63,y,-l*s/11))
  m.tallo(puntos,ancho*.46*u,color,.000034*u,5)
  if(!m.lod)for(let h=2;h<8;h++){
   const dir=polar(a+h*2.4)
   m.tallo([puntos[h],offset(puntos[h],dir,l*.075,y,-l*.06),offset(puntos[h],dir,l*.13,y,-l*.19)],ancho*.13*u,color,.000023*u,3)
  }
 }
 b.raizEn=P
 m.organo('raiz',p,ini,{foco:P(.47).toArray()})
}

// El primer tallo de la especie continúa el hipocótilo. En la unión ambos
// comparten la sección, incluso si el eje adulto se inclina o cambia el LOD.
function talloDesdeSuelo(b,emergencia,arco,camino,radio=0,color=0x518138,punta,lados=b.e.i===6?11:7){
 const {m,t,e,base}=b
 const adulto=curva(t,2,3.4),crasa=e.i===4
 const juvenil=(.00082*emergencia+.0016*curva(t,2,4.4))*(crasa?.76:1)
 const radioNudo=max(.001*emergencia,radio)
 const colorEje=tinta(0x81a341,color,adulto)
 const cuello=tira(10,k=>v(k*base.x+.002*arco*sin(PI*k),k*base.y+.009*arco*sin(PI*k),0))
 const inicioCuello=m.pos.length
 m.tallo(cuello,max(juvenil,radio*1.06),colorEje,radioNudo,lados)
 if(!camino)return
 const inicio=m.pos.length
 m.tallo(camino,radioNudo,colorEje,punta??radio*.68,lados)
 const anillo=max(3,lados-2*m.lod)*3
 // Mantener la luz del primer tramo hasta el nudo, sin una franja clara.
 for(let i=inicioCuello+anillo;i<inicio;i+=anillo)m.col.copyWithin(i,inicioCuello,inicioCuello+anillo)
 for(const atributo of [m.pos,m.col])atributo.copyWithin(inicio-anillo,inicio,inicio+anillo)
}

export function planta(g,e,f){
 const t=edad(f),lod=f.lod??0,m=new Malla(lod,f.detalle,f.macetaReal)
 m.epidermis(e.clave,f.semillaVisual,t)
 const r=k=>azar(f.semillaVisual,k)
 // C puede dirigir a una zona o a un nudo concreto. No generar focos por especie.
 const zonas={'hoja vieja':'h0','raíz':'raiz','envés':'h0',haz:'h0',suelo:'suelo',tallo:'tallo'}
 const joven=[11,6,4,7,18,10,8][e.i]
 const sintomas=[...(f.sintomas??[]),...(f.cicatrices??[]).map(s=>({...s,activo:false}))]
  .map(s=>{
   const nuevo=['brote','hoja nueva'].includes(s.organo)
   const zona=nuevo?(t<2.35?'cotiledon0':'h'+(t<3?0:t<4?2:joven)):zonas[s.organo]??s.organo
   return {...s,organo:zona}
  })
 const focos=sintomas.filter(s=>s.activo!==false&&s.severidad01>0&&['pulgon','acaros','oidio'].includes(s.tipo))
 if(focos.length)m.registrar=true
 const valor=tipo=>max(0,...sintomas.filter(s=>s.tipo===tipo).map(s=>s.severidad01*(s.activo===false?.48:1)))
 const elongacion=1+valor('falta_luz')*.92,hipoxia=valor('hipoxia')
 const corte=!!f.corte&&['estudio','libro'].includes(f.contexto)
 const datos=new Map((f.organos??[]).map(d=>[d.id,d])),cortes=new Set([...datos].filter(([id,o])=>o.cortado||o.cosechado).map(([id])=>id))
 const destino=tipo=>['pulgon','hierro_inaccesible'].includes(tipo)?'h'+(t<3?0:t<4?2:joven):tipo==='exceso_luz'?'h1':'h0'
 const u=curva(t,.87,2.08),arco=sin(u*PI)
 const base=v(.004*arco,.001*u+u*([.012,.026,.028,.032,.004,.017,.032][e.i]*elongacion),0)
 const b={poda:f.poda,m,e,t,r,sintomas,datos,cortes,valor,destino,corte,f,base,hipoxia,elongacion}
 const origen=v()
 if(corte||f.extraida)raiz(b,origen)
 if(t<1.87&&(corte||f.contexto==='estudio'||f.contexto==='libro'||f.suelta)){
  const esc=1-curva(t,1.52,1.87),ap=curva(t,.025,.97)
  const c=offset(base,y,e.mm[1]*.0005*esc)
  grano(m,e,c,ap,r(78)*.7,f.semillaVisual,esc)
  embrion(m,base,c,min(...e.mm)*.00024*esc*curva(t,0,.62))
 }
 if(u>0){
  for(let s=0;s<2;s++){
   const l=[.012,.018,.015,.023,.003,.008,.025][e.i],an=[.46,.28,.41,.21,.58,.54,.43][e.i]
   const a=s*PI+.21,apertura=curva(t,1.26+s*.1,2.09)*(1-curva(t,2.68,3.45))
   const origen=e.i===0?offset(base,polar(a),.00052):base
   const angulo=e.i===0?-.28+s*.08-.73*(1-apertura):.04+s*.14
   hoja(b,'cotiledon'+s,origen,a,l,l*an,angulo,0x91bb49,e.i===4?'crasa':'cotiledon',apertura)
  }
 }
 let tieneTallo=false
 b.talloPrincipal=(...args)=>{
  talloDesdeSuelo(b,u,arco,...args)
  tieneTallo=true
 }
 if(t>=1.84)especies[e.i](b)
 if(u>0&&!tieneTallo)talloDesdeSuelo(b,u,arco)
 const maleza=valor('maleza')
 if(maleza&&sintomas.some(s=>s.tipo==='maleza'&&s.activo!==false)){
  hierba(g,f,.102)
 }
 if(b.rango&&['libro','estudio'].includes(f.contexto)){
  let [ini,fin]=b.rango
  if(m.piel)m.piel.zonas=m.piel.zonas.filter(q=>q.b>=ini&&q.b<fin).map(q=>({...q,b:q.b-ini}))
  if(m.rejillas)m.rejillas=m.rejillas.filter(q=>q.b>=ini&&q.b<fin).map(q=>({...q,b:q.b-ini}))
  if(m.foliares)m.foliares=m.foliares.filter(q=>q.ini>=ini&&q.ini<fin).map(q=>({...q,ini:q.ini-ini,fin:q.fin-ini}))
  m.ind=m.ind.filter(k=>k>=ini&&k<fin).map(k=>k-ini)
  m.pos=m.pos.slice(ini*3,fin*3);m.col=m.col.slice(ini*3,fin*3)
 }
 const tejido=m.montar(g)
 if(tejido&&e.i===0)tejido.geometry.userData.lechuga=true
 const activos=tejido?focos.map(s=>coloniaEnPlanta(tejido,f,s.tipo,s.severidad01*100,s.organo)).filter(Boolean):[]
 return {organos:m.organos,activos}
}
