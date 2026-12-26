import {azar} from '../estudio/malla.js'
import {unidad} from './catalogo.js'
import {anclaje,recorrido} from './trama.js'

// Largo del limbo en metros, color adulto, pétalos de cada variedad y fruto.
export const perfiles={
 O101:['lobulo',.108,0x397348,0x8674dd,0xfff9de,'granadilla'],
 O027:['ovalo',.081,0x52843a,0xe23181,0xfffae5],
 O033:['lanza',.068,0x417933,0xfffef0,0xffcdd9],
 O034:['lanza',.076,0x2d633e,0xfffef6,0xffedba],
 O035:['ovalo',.071,0x5e8738,0xb090e2,0xfffcf3],
 O036:['ovalo',.068,0x608c4e,0xffbc44,0xe67085],
 O060:['lanza',.102,0x295e3e,0xd52237,0xfff7e6],
 O017:['ovalo',.062,0x59913b,0xec8bad,0x9932be],
 O009:['redonda',.094,0x61964a,0xff8123,0xe34420],
 O082:['corazon',.106,0x579736],
 O083:['corazon',.108,0x35773c],
 X053:['ovalo',.073,0x396f49,0xee9fab,0xffdbcf],
 F042:['lobulo',.124,0x548439,0xffdc3e,0xffe477,'pepino'],
 F049:['corazon',.084,0x578139,0xfffde9,0xc390d8,'vaina'],
 F050:['ovalo',.064,0x528649,0xfffce6,0xf6ecc7,'vaina'],
 F095:['lobulo',.115,0x597e34,0xe1eb96,0xe5efaa,'uva'],
 F100:['redonda',.108,0x477c38,0xfffae9,0xfffae9,'kiwi']
}
export const trepa=clave=>Object.hasOwn(perfiles,clave)
// Una planta ya desarrollada necesita tiempo para explorar una celosía
// nueva. Al desmontar y volver a montar la misma se conserva la guía.
export function guiar(p,f){
 if(!p||!trepa(p.clave)||f?.panel==null||p.panelGuiado===f.soporte)return
 if(p.edad>2&&!p.recortesGuia)p.formacionGuia=2
 p.panelGuiado=f.soporte
}
export function reloj(p){
 const guia=Math.min(p.formacionGuia??Infinity,Math.max(p.edad,p.vigorGuia||0,p.cortes?7:0))
 return {edad:Math.min(p.edad,guia),guia}
}
export function avanzarGuia(s,p,paso,duracion){
 if(!trepa(p.clave)||p.muerta||p.cuarentena||!p.lugar.startsWith('jardin-'))return
 if(unidad(s,p.lugar)?.panel==null)return
 if(p.formacionGuia!=null){
  p.formacionGuia+=paso/duracion
  if(p.formacionGuia>=7)delete p.formacionGuia
 }
 if(!p.recortesGuia)return
 const tope=Math.max(7,...Object.values(p.recortesGuia).map(q=>q.t+4.7))
 p.vigorGuia=Math.min(tope,reloj(p).guia+paso/duracion)
}
export function visible(rama,p,relojActual){
 const inicio=1.05+rama.nacimiento/rama.total*4.25
 const madurez=5.3+rama.id*.31
 const corte=p.recortesGuia?.[rama.id]
 const largo=rama.largo*Math.max(0,Math.min(1,(relojActual.guia-inicio)/(madurez-inicio)))
 const limite=corte?corte.d+Math.max(0,relojActual.guia-corte.t-.12)*rama.largo*.22:Infinity
 return Math.min(largo,limite)
}
export function rutas(p,a){
 const ramas=recorrido(a,p.semillaVisual)
 for(const rama of ramas)rama.total=ramas[0].largo
 return ramas
}
// La cosecha y el modelo 3D leen los mismos nudos fértiles. Si la poda
// eliminó el último fruto, no queda nada que girar hasta el rebrote.
export function nudos(p,a,r){
 const [,,,flor,,tipo]=perfiles[p.clave],salida=[]
 let anterior=-1,hojas=0
 for(let i=1;i<r.puntos.length;i++){
  const z=r.puntos[i].z+a.origen.z,d=r.dist[i]
  if(Math.abs(z)<.042||d-anterior<.053||!r.id&&d<.039)continue
  anterior=d
  const k=r.id*300+i,rand=azar(p.semillaVisual,k)
  const abre=!!flor&&++hojas%3===1&&d>.22
  const fecundada=!!(abre&&tipo&&(rand>.49||!r.id&&hojas===7))
  salida[i]={signo:Math.sign(z),k,rand,abre,fecundada}
 }
 return salida
}
export function esperaFruto(s,p){
 if(!perfiles[p.clave]?.[5]||(!p.recortesGuia&&p.formacionGuia==null))return false
 const f=unidad(s,p.lugar)
 if(f?.panel==null)return false
 const a=anclaje(f,+p.lugar.at(-1)),ramas=rutas(p,a),t=reloj(p)
 if(t.edad<6)return true
 const principal=visible(ramas[0],p,t)
 return !ramas.some(r=>{
  if(r.nacimiento>principal)return false
  const l=visible(r,p,t)
  return nudos(p,a,r).some((q,i)=>q.fecundada&&r.dist[i]+.05<=l&&t.edad>=6.23+q.rand*.52)
 })
}
export function podar(s,f,p,orden){
 if(!p||p.id!==orden.id||p.edad<2||p.recogida||p.muerta||p.cuarentena||p.reserva||f.panel==null||!trepa(p.clave))return
 const ramas=rutas(p,anclaje(f,+p.lugar.at(-1))),r=ramas[orden.rama],t=reloj(p)
 if(!r||!Number.isInteger(orden.rama)||!Number.isInteger(orden.nudo))return
 const d=r.dist[orden.nudo]
 if(!(d>.025&&d<visible(r,p,t)-.002)||r.id&&visible(ramas[0],p,t)<r.nacimiento)return
 ;(p.recortesGuia??={})[r.id]={d,t:t.guia}
 // Las laterales situadas sobre el corte vuelven a nacer al alcanzarlas
 // la guía principal. No pueden recuperar de golpe su copa anterior.
 if(!r.id)for(const q of ramas)if(q.nacimiento>d){
  p.recortesGuia[q.id]={d:0,t:t.guia+.12+(q.nacimiento-d)/(.22*r.largo)}
 }
 p.vigorGuia=t.guia
 s.restosOrganicos=(s.restosOrganicos||0)+1
 return 'Guía cortada · El brote volverá a crecer con luz y riego.'
}
