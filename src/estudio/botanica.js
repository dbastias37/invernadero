import {Malla,v,y,offset,polar,azar,curva,tinta,cos,sin,PI,tau,max,min} from './malla.js'
import {especies} from './especies.js'
import {hoja} from './hojas.js'
import {grano} from './semillas.js'
import {edad} from './fichas.js'

function raiz(b,p){
 const {m,t,r,e,hipoxia}=b
 const k=curva(t,0,1.6),prof=(.008+.041*curva(t,.76,3)+[.039,.095,.12,.15,.026,.116][e.i]*curva(t,3,6))*k
 if(!k)return
 const color=tinta(0xecd89e,0x673927,hipoxia)
 const P=u=>v(sin(8*u)*prof*.066,-prof*u,sin(5*u)*prof*.033)
 const ini=m.pos.length/3,ancho=.00034*k+.002*curva(t,.91,3.72)
 m.tallo(Array.from({length:18},(_,i)=>P(i/17)),ancho,color,.00007*k)
 for(let j=0;j<34;j++){
  let u=curva(t,.81+j*.048,1.78+j*.067),a=2.4*j+e.i*.2
  if(!u)continue
  let nodo=P(.052+j*.024),l=prof*u*(1-j*.015)*(.4+r(j)*.48)
  let puntos=Array.from({length:9},(_,s)=>offset(nodo,polar(a+.15*sin(s)),l*.58*(s/8)**.63,y,-l*s/11))
  m.tallo(puntos,ancho*.46,color,.000034,5)
  if(!m.lod)for(let h=2;h<8;h++){
   const dir=polar(a+h*2.4)
   m.tallo([puntos[h],offset(puntos[h],dir,l*.075,y,-l*.06),offset(puntos[h],dir,l*.13,y,-l*.19)],ancho*.13,color,.000023,3)
  }
 }
 m.organo('raiz',p,ini,{foco:P(.47).toArray()})
}

export function planta(g,e,f){
 const t=edad(f),lod=f.lod??0,m=new Malla(lod),insectos=new Malla(lod)
 const r=k=>azar(f.semillaVisual,k)
 // C puede dirigir a una zona o a un nudo concreto. No generar focos por especie.
 const zonas={'hoja vieja':'h0','raíz':'raiz','envés':'h0',haz:'h0',suelo:'suelo',tallo:'tallo'}
 const joven=[11,6,4,7,18,10][e.i]
 const sintomas=[...(f.sintomas??[]),...(f.cicatrices??[]).map(s=>({...s,activo:false}))]
  .map(s=>{
   const nuevo=['brote','hoja nueva'].includes(s.organo)
   const zona=nuevo?(t<2.35?'cotiledon0':'h'+(t<3?0:t<4?2:joven)):zonas[s.organo]??s.organo
   return {...s,organo:zona}
  })
 const valor=tipo=>max(0,...sintomas.filter(s=>s.tipo===tipo).map(s=>s.severidad01*(s.activo===false?.48:1)))
 const elongacion=1+valor('falta_luz')*.92,hipoxia=valor('hipoxia')
 const corte=!!f.corte&&['estudio','libro'].includes(f.contexto)
 const datos=new Map((f.organos??[]).map(d=>[d.id,d])),cortes=new Set([...datos].filter(([id,o])=>o.cortado||o.cosechado).map(([id])=>id))
 const destino=tipo=>['pulgon','hierro_inaccesible'].includes(tipo)?'h'+(t<3?0:t<4?2:joven):tipo==='exceso_luz'?'h1':'h0'
 const u=curva(t,.87,2.08),arco=sin(u*PI)
 const base=v(.004*arco,.001*u+u*([.012,.026,.028,.032,.004,.017][e.i]*elongacion),0)
 const b={m,insectos,e,t,r,sintomas,datos,cortes,valor,destino,corte,f,base,hipoxia,elongacion}
 const origen=v()
 if(corte||f.extraida)raiz(b,origen)
 if(t<1.87&&(corte||f.contexto==='estudio'||f.contexto==='libro'||f.suelta)){
  let c=offset(t>1?base:origen,y,e.mm[1]*.00046)
  c.x+=.006*curva(t,1.47,1.87);c.y*=1-curva(t,1.49,1.87)
  grano(m,e,c,curva(t,.18,.97),r(78)*.7,f.semillaVisual)
 }
 if(u>0){
  const h=base.y
  m.tallo([origen,v(.001*u,h*.63,0),v(.003*arco,h+.009*arco,0),base],(.00082*u+.0016*curva(t,2,4.4))*(e.i===4?.76:1),0x81a341,.001*u)
  for(let s=0;s<2;s++){
   const l=[.012,.018,.015,.023,.003,.008][e.i],an=[.46,.28,.41,.21,.58,.54][e.i]
   hoja(b,'cotiledon'+s,base,s*PI+.21,l,l*an,.04+s*.14,0x91bb49,e.i===4?'crasa':'cotiledon',curva(t,1.26+s*.1,2.09)*(1-curva(t,3.21,4.35)))
  }
 }
 if(t>=1.84)especies[e.i](b)
 const maleza=valor('maleza')
 if(maleza&&sintomas.some(s=>s.tipo==='maleza'&&s.activo!==false)){
  const p=v(.062,0,.042)
  if(corte)m.tallo([p,offset(p,y,-.038)],.002,0xc5a16d,.0003)
  for(let j=0;j<11;j++)hoja(b,'maleza'+j,p,j*2.4,.14,.006,.52+j*.078,0xaeb139,'pasto',maleza)
 }
 if(b.rango&&['libro','estudio'].includes(f.contexto)){
  let [ini,fin]=b.rango
  m.ind=m.ind.filter(k=>k>=ini&&k<fin).map(k=>k-ini)
  m.pos=m.pos.slice(ini*3,fin*3);m.col=m.col.slice(ini*3,fin*3)
 }
 m.montar(g)
 const activos=insectos.montar(g,'Organismos')
 return {organos:m.organos,activos}
}
