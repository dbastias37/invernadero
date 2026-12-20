// Los apuntes viajan con el personaje. Las observaciones guardan la semilla
// visual, no imágenes codificadas que llenarían el almacenamiento local.
import {porClave} from '../vivero/catalogo.js'
export function observar(e){
 const {vivero:s,campana:a}=e
 if(!a.fisica||!s)return
 const notas=e.herbario??={}
 const anotar=k=>notas[k]??={dia:a.dia,variantes:[]}
 for(const k of Object.keys(s.lotes)){
  const [clave,v]=k.split('-')
  if(!porClave.has(clave))continue
  const r=anotar(clave)
  if(!r.variantes.includes(+v))r.variantes.push(+v)
 }
 for(const p of Object.values(s.plantas)){
  const r=anotar(p.clave)
  r.siembra??=a.dia
  if(p.edad>=2)r.brote??=a.dia
  if(p.edad>=3&&!p.lugar.startsWith('celda-'))r.trasplante??=a.dia
  if(p.edad>=7)r.madura??=a.dia
  if(p.cuidados?.cicatriz)r.alta??=a.dia
  if((r.edad??-1)<p.edad){
   r.edad=p.edad;r.variante=p.variante;r.semilla=p.semillaVisual
  }
 }
 for(const p of s.historialCosecha||[])anotar(p.clave).cosecha??=a.dia
 for(const p of s.ventas){
  const r=anotar(p.clave)
  if(!r.venta)r.venta={dia:a.dia,monto:p.monto}
 }
}
