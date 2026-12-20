// La copa recibe radiación de su ubicación. El render no interviene en estos cálculos.
import {DIA,hora,iluminar,corte,luz,niveles} from '../cultivo/luz.js'
import {especies,limitar,banda} from '../cultivo/especies.js'
import {porClave,comercial} from '../vivero/catalogo.js'
import {solar} from '../time.js'

export const tarifa=220
export const horas=l=>(l.fin-l.inicio+24)%24||24
export const encendida=(l,h)=>niveles[l.nivel]>0&&(h-l.inicio+24)%24<horas(l)*(l.equipo==='panel'?1:niveles[l.nivel])
export const consumo=l=>({panel:.06,regleta:.072,hps:.4})[l.equipo]*niveles[l.nivel]*horas(l)
export const clp=l=>Math.round(consumo(l)*tarifa)
export function objetivo(p){
 const f=porClave.get(p?.clave),ficha=especies[f?.id]
 if(!f)return [12,20]
 if(ficha)return ficha.luz
 const sol=comercial(f)?.luz
 return sol==='sombra'||sol==='indirecta'?[7,15]:sol==='suave'?[11,19]:f.frutal?[18,27]:[14,24]
}
function posicion(k,p,mundo){
 const pos=mundo?.fotones?.mapa?.[k]||p.pos||{}
 return {x:pos.x??(k.startsWith('sector-')?11.8:9.3),y:pos.y??.77,z:pos.z??5.9,
  techo:pos.techo??1}
}
export function puntos(s,mundo){
 return Object.entries(s.plantas).map(([k,p])=>{
  const {x,y,z,techo}=posicion(k,p,mundo)
  const alta=['F030','O002','O021'].includes(p.clave)
  const altura=.015+Math.min(1,p.edad/6)*(alta?.49:.197)
  const r=.018+Math.min(1,p.edad/6)*.128
  return {x,y:y+altura,z,r,k,techo}
 })
}
// Los HPS comparten un solo balasto, potencia y reloj. El flujo se reparte
// entre sus salidas. Las medias parejas dejan una mitad ociosa.
export function circuitos(fotones){
 const luces={},salidas=[]
 for(const [id,l] of Object.entries(fotones?.lamparas||{})){
  const altura=l.altura??.9
  const foco={...l,captacion:limitar(.64*(.9/altura)**1.1,.24,.92)}
  if(l.equipo!=='hps'){luces[id]=foco;continue}
  salidas.push(foco)
 }
 if(salidas.length){
  const celdas=[],pesos=[]
  for(const l of salidas){
   celdas.push(...l.celdas)
   pesos.push(...l.celdas.map(()=>l.captacion*.92))
   if(l.celdas.length%2){celdas.push('_');pesos.push(0)}
  }
  luces.hps={...salidas[0],celdas,pesos,captacion:1}
 }
 return luces
}
function sombras(pt,todas){
 return todas.filter(q=>q.k!==pt.k&&q.y>pt.y+.01&&Math.abs(q.x-pt.x)<1.9&&Math.abs(q.z-pt.z)<1)
}
const franjas=Array.from({length:48},(_,i)=>{
 const h=(i+.5)*.5
 if(h<6||h>=21)return null
 const [x,y,z]=solar(h)
 return {x,y,z,exterior:25.5e6*Math.PI/108000*Math.sin(Math.PI*(h-6)/15)}
})
const offset=[[0,0],[1,0],[-1,0],[0,1],[0,-1]]
// Cinco muestras sobre cada copa. El rayo termina en el primer paño de
// vidrio, incluso cuando el receptor está en un módulo distinto.
export function solEn(pt,expansion,h,vecinas=[]){
 const luz=franjas[Math.floor((24+h)%24*2)]
 if(!luz)return 0
 const {x:u,y:v,z:w,exterior}=luz
 if(pt.x<8.4)return exterior*.55*(pt.techo??1)*(pt.x<2?.89:.55)
 const modulos=expansion?.modulos||5
 let suma=0
 for(const [a,b] of offset){
  const x=pt.x+a*pt.r*.82,z=pt.z+b*pt.r*.82
  const borde=u<0?(8.4-x)/u:(8.4+modulos*2.4-x)/Math.max(.00001,u)
  const distancia=Math.max(0,Math.min(borde,-z/w,(3+.375*z-pt.y)/(v-.375*w),
   v+.375*w>0?(6.6-.375*z-pt.y)/(v+.375*w):Infinity))
  const corteX=x+u*distancia-8.4,corteZ=z+w*distancia
  const i=Math.floor(limitar(corteX/2.4,0,modulos-1)),vidrio=expansion?.vidrios?.[i]??.62
  const estor=limitar(expansion?.sombras?.[i]??0)
  const union=Math.min(Math.abs(corteX-Math.round(corteX/2.4)*2.4),Math.abs(corteZ-4.8))
  let libre=union<.045&&distancia<borde-.01?.65:1
  for(const q of vecinas){
   const t=(q.y-pt.y)/v
   if(t<distancia&&Math.hypot(x+u*t-q.x,z+w*t-q.z)<q.r)libre*=.37
  }
  suma+=libre*vidrio*(1-estor)
 }
 return Math.round(exterior*suma/offset.length*(pt.techo??1))
}
function objetivoEtapa(p){
 const [a,b]=objetivo(p)
 return p?.edad<3?[a*.6,b+2]:[a,b]
}
function evolucion(p,dt){
 const [b,c]=objetivoEtapa(p)
 const pico=p.edad<3?510:750,noche=p.edad<3?5:6
 const factor=Math.min(banda(p.dli,[0,b,c,c+14]),limitar(p.oscuridadH/noche),limitar(2-p.ppfd/pico))
 // La planta responde a una exposición persistente. Una medición puntual
 // alta no deja quemaduras. La corrección de las condiciones es reversible.
 const riesgo=limitar(Math.max((p.dli-c)/6,(p.ppfd-pico)/175))
 const falta=limitar((b-p.dli)/(.45*b))
 const sintoma=p.sintomaLuz||0, destino=p.edad<1?0:riesgo||-falta
 p.sintomaLuz=sintoma+limitar(destino-sintoma,-dt/180,dt/180)
 p.factorLuz=p.edad<1?1:factor
 p.avisoLuz=p.edad<1?'':p.ppfd>pico?'Pico de luz · Eleva la lámpara o da sombra':
  p.oscuridadH<noche-.01?'Falta oscuridad · Acorta el horario':
  p.dli<b?'Falta luz · Abre la sombra o prueba un panel':
  p.dli>c?'Exceso de luz · Baja la potencia o da sombra':''
}
// Avanzar exactamente hasta el próximo medio horario solar o conmutación.
function tramos(t,seg,luces,fn){
 let resto=seg
 while(resto>1e-7){
  const dt=Math.min(resto,60-((t%60+60)%60),corte(t,luces))
  const h=hora(t+dt/2)
  fn(h,dt,iluminar(luces,h,dt))
  resto-=dt;t+=dt
 }
}
export function prevision(pt,p,mundo,todas,h,factor=1){
 const otras=sombras(pt,todas),luces=circuitos(mundo?.fotones)
 let natural=0,extra=0,pico=0,oscuridad=0
 tramos(0,DIA,luces,(momento,dt,{porCelda})=>{
  const solar=solEn(pt,mundo?.expansion,momento,otras),luz=porCelda[pt.k]||0
  natural+=solar*dt*30/1e6;extra+=luz*dt*30/1e6
  pico=Math.max(pico,solar+luz)
  if(!luz&&!solar)oscuridad+=dt/120
 })
 const ppfd=factor*solEn(pt,mundo?.expansion,h,otras)+(iluminar(luces,h,0).porCelda[pt.k]||0)
 const [b,c]=objetivoEtapa(p)
 const total=natural+extra
 const accion=oscuridad<(p?.edad<3?5:6)?'Acorta el horario':pico>(p?.edad<3?510:750)?(extra?'Eleva la lámpara':'Da sombra'):
  total<b?'Aumenta la luz':total>c?'Baja la luz':p?.edad<3?'Suave para el brote':'Dosis adecuada'
 return {ppfd,natural,extra,total,pico,oscuridad,b,c,accion}
}
export function avanzarLuz(s,mundo,seg,horaInicio,factor=1){
 if(!mundo||!Number.isFinite(seg)||seg<=0)return 0
 const luces=circuitos(mundo.fotones),t=Number.isFinite(horaInicio)?((horaInicio+16)%24)*120:(s.segundos||0)
 const sitios=puntos(s,mundo)
 for(const q of sitios){
  q.vecinas=sombras(q,sitios)
  const p=s.plantas[q.k]
  if(!p.histLuz?.length){
   p.histLuz=[];p.dli=p.oscuridadH=0
   tramos(t,DIA,{},(h,dt)=>{
    const ppfd=solEn(q,mundo.expansion,h,q.vecinas)
    p.histLuz.push({ppfd,seg:dt})
    p.dli+=ppfd*dt*30/1e6
    if(!ppfd)p.oscuridadH+=dt/120
   })
  }
 }
 const medidor=s.energia??={kWh:0,costoCLP:0}
 const antes=Math.round(medidor.costoCLP)
 tramos(t,seg,luces,(h,dt,{porCelda,kWh})=>{
  medidor.kWh+=kWh
  for(const q of sitios){
   const p=s.plantas[q.k]
   const solar=factor*solEn(q,mundo.expansion,h,q.vecinas),apoyo=porCelda[q.k]||0
   luz(p,{sol:0},0,dt,solar+apoyo)
   p.calor=Math.min(4.5,apoyo*(luces.hps?.celdas.includes(q.k)?.012:.002))
   evolucion(p,dt)
  }
 })
 medidor.costoCLP=medidor.kWh*tarifa
 return Math.round(medidor.costoCLP)-antes
}
