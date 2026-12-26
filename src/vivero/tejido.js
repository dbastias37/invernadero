import {contextoPoda} from '../poda/brotes.js'
import * as T from 'three'
import {planta} from '../estudio/botanica.js'
import {crearRaiz} from '../estudio/herbario.js'
import {aplicarPoda} from '../poda/follaje.js'

// Evitar el nivel más pesado en copas con muchos foliolos, también en la lupa.
export function detalleCercano(p,e){
 return p.edad>=2&&(['F007','F008','F009','F013','O001','O021','F030'].includes(e.clave)||e.familia!=null&&![8,12,16].includes(e.familia))?1:0
}

export function tejido(e,f,enMundo=false){
 const poda=contextoPoda(f.ejemplar,e,f.nudos)
 const raiz=construir(e,poda?{...f,poda}:f,enMundo)
 if(f.nudos)raiz.userData.nudos=f.nudos
 if(poda?.brotes)raiz.userData.brotesPoda=poda.brotes
 if(f.ejemplar)aplicarPoda(raiz,f.ejemplar)
 return raiz
}
function construir(e,f,enMundo){
 if(e.inicial){
  const raiz=new T.Group()
  const datos=planta(raiz,e,{...f,macetaReal:enMundo,cultivar:f.variante,contexto:'estudio',corte:!enMundo})
  if(enMundo&&e.clave==='F030')raiz.userData.organos=datos.organos
  return raiz
 }
 return crearRaiz(e,{modo:'ciclo',...f,corte:false,macetaReal:enMundo}).raiz
}
