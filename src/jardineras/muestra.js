import {modelo} from './modelos.js'
import {anclaje,sitio} from './trama.js'
import {enredadera} from './follaje.js'
import {crearLecho} from './lecho.js'
import {volumenJardin} from './sustrato.js'
import {cil,grupo} from '../estudio/taller.js'
import {tejido} from '../vivero/tejido.js'
import {porClave} from '../vivero/catalogo.js'
import {limitesVisibles,v} from '../estudio/malla.js'

// Segunda vista del artículo, con las mismas plantas y anclajes de la partida.
export function muestra(q,uso=false,edad=6.8){
 const f={...q,vasos:uso&&q.maceta==null?[0,1]:[null,null]}
 const {g,slots}=modelo(f)
 if(!uso)return g
 if(f.maceta!=null)crearLecho(g,f).pintar(volumenJardin,1,1,[42,42,42])
 slots.forEach((slot,j)=>{
  const {h,r}=sitio(f,j)
  if(j>=3)cil(slot,0x594131,0,h-.004,0,r,.008)
  const raiz=grupo(slot,0,h,0)
  const clave=['O001','O101','O001','O082','O060'][j]
  const p={clave,semillaVisual:71+j,edad,agua:63,variante:j===2?1:0}
  if(q.panel!=null&&j!==0&&j!==2){
   const guia=enredadera(p,anclaje(f,j))
   guia.pintar();raiz.add(guia.g)
  }else{
   const planta=tejido(porClave.get(j===1?'O021':clave),{pose:edad,semillaVisual:p.semillaVisual,variante:p.variante,lod:1,estres:0,recorrido:true},true)
   const size=limitesVisibles(planta).getSize(v())
   planta.scale.setScalar(Math.min(1,.31/Math.max(.01,size.x,size.z)))
   raiz.add(planta)
  }
 })
 return g
}
