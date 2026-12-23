import {esDemo} from '../demo/edicion.js'
import ejemplo from '../campana/ejemplo.json' with {type:'json'}
import {producto,recibir,lugar,inicial} from './catalogo.js'
import {porClave} from '../vivero/catalogo.js'

export function diaDePoda(){
 const {estado:e}=structuredClone(ejemplo)
 const {campana:a,vivero:s}=e
 a.id='ensayo-aereas';a.nombre='Macetas y poda'
 a.mercado.semilla=1
 Object.assign(a.mundo.visita,{x:4.25,z:5.58,yaw:0,pitch:.045,hora:11})
 const poner=(i,x,y,z,claves,op={})=>{
  recibir(s,producto(i,{...inicial,...op}))
  const f=s.aereas.at(-1)
  f.pos={x,y,z}
  claves.forEach((clave,j)=>{
   const k=lugar(f.id,j),e=porClave.get(clave)
   const p=s.plantas[k]={id:++s.serie,lugar:k,clave,variante:0,edad:6,impulso:4.76,agua:e.humedad[1]-7,
    plaga:false,revisada:true,semillaVisual:493+j*411+i*137,manual:true}
   if(f.id===1){p.precio= Math.max(100,Math.round(e.venta*.72/100)*100);a.mercado.expuestas=[p.id]}
  })
 }
 poner(0,4.25,1.60,4.27,['O082'])
 const demo=esDemo()
 poner(21,3.22,1.45,4.25,demo?['X020','O082','X020']:['X050','O095','X052'],{c:14,b:2,a:5})
 poner(demo?0:12,5.24,1.76,4.28,['X020'],{c:31,b:5,a:7})
 poner(demo?32:35,4.18,1.46,.18,['X001'],{c:21,b:3,a:3})
 poner(42,10.32,1.38,9.42,['X002',demo?'X020':'X052','X001'])
 recibir(s,producto(demo?21:6))
 recibir(s,producto(32,{...inicial,u:1}))
 recibir(s,producto(32,{...inicial,u:2}))
 return e
}
