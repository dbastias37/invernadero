import {diaDePoda} from '../aereas/practica.js'
import ejemplo from '../campana/ejemplo.json' with {type:'json'}
import {crearCampana} from '../campana/index.js'
import {entregarFeria} from './motor.js'
import {iniciarVida,pesoUnitario} from './producto.js'

// Un ensayo tiene su propia caja, escena y reloj. No hay escritura ni
// restauración de la campaña real cuando se entra o sale del tutorial.
export function diaDeFeria(){
 const {estado:e}=structuredClone(ejemplo)
 const {campana:a,vivero:v}=e
 a.id='ensayo-feria';a.nombre='Segunda Hoja'
 Object.assign(a.mundo.visita,{x:-2.03,z:3.58,yaw:-.144,pitch:-.184,hora:10.6})
 Object.assign(a.mundo.compras,{compostera:1,balanza:1,lavable:1})
 v.preparacion={lavable:true,balanza:true}
 for(const k of ['feria.inclinado','feria.baldes','cosechera.bosque','cosechera.carbon','cosechera.coral'])entregarFeria(e,k)
 const f=v.feria
 Object.assign(f.puestos.inclinado,{x:-2.83,z:1.07,a:0,paso:4})
 Object.assign(f.puestos.baldes,{x:-1.36,z:1.08,a:0,paso:4})
 const grupo=(clave,tipo,n,g=pesoUnitario(clave))=>Array.from({length:n},(_,i)=>iniciarVida(
  {id:'practica-'+clave+'-'+i,gramos:g+(i*7)%13},{clave,tipo,id:'lote-'+clave,origen:500+i}))
 for(let i=0;i<2;i++)Object.assign(f.bandejas[i],{puesto:'inclinado',nivel:i,dentro:false,
  unidades:i?grupo('F079','frutos',12):grupo('F030','tomate',12)})
 f.puestos.baldes.cubos=[grupo('F001','hojas',10),grupo('F073','frutos',11),grupo('F075','frutos',12),grupo('F061','frutos',12)]
 f.puestos.baldes.cubos[0][2].vida=.12
 f.bandejas[2].dentro=false
 a.mercado.semilla=8089
 return e
}
export function sesiones(){
 const real=crearCampana(),oyentes=new Set()
 let actual=real
 const emitir=e=>{for(const fn of oyentes)fn(e)}
 real.suscribir(emitir)
 return {
  accion:(...a)=>actual.accion(...a),leer:()=>actual.leer(),destino:(...a)=>actual.destino(...a),
  get persistente(){return actual.persistente},get ensayo(){return actual!==real},
  suscribir(fn){oyentes.add(fn);return ()=>oyentes.delete(fn)},
  practicar(tipo){
   let dato=JSON.stringify(tipo==='aereas'?diaDePoda():diaDeFeria())
   const j=crearCampana({almacen:{getItem:()=>dato,setItem:(_,v)=>{dato=v}}})
   const r=j.accion('abrir')
   if(!r.ok)throw Error(r.mensaje)
   actual=j;j.suscribir(emitir)
   return j.leer()
  },
  volver(){actual=real;return real.leer()}
 }
}
