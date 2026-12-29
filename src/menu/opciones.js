import {idioma} from '../idioma/texto.js'
import {validarPantalla} from './pantalla.js'
export const enlaces={KeyW:'Avanzar',KeyS:'Retroceder',KeyA:'Izquierda',KeyD:'Derecha',KeyE:'Acción',KeyR:'Girar',KeyC:'Agacharse'}
const clave='invernadero.preferencias.v2'
const transparenciaInicial=25
const espacio={es:'Espacio',fr:'Espace',ja:'スペース'}
export const letra=k=>k==='Space'?(espacio[idioma()]||'Space'):k.replace(/^(Key|Digit)/,'')
export function opciones(){
 let prefs={musica:55,ambiente:52,efectos:60,hud:100,sensibilidad:100,calidad:100,ayudas:true,quieto:matchMedia('(prefers-reduced-motion: reduce)').matches,teclas:{},silencio:false}
 try{
  const guardado=JSON.parse(localStorage.getItem(clave))
  if(guardado&&guardado.teclas)Object.assign(prefs,guardado)
 }catch{}
 // La edición anterior guardaba Desvelo en el índice 16. Los temas
 // retirados vuelven a automático aunque su número ahora esté en uso.
 if(prefs.edicionBanda==null){
  if(prefs.banda===16)prefs.banda=10
  else if(Number.isInteger(prefs.banda)&&prefs.banda>=10)prefs.banda='auto'
  prefs.edicionBanda=2
 }
 if(!['en','zh-CN','ja','fr'].includes(prefs.idioma))prefs.idioma='es'
 validarPantalla(prefs)
 const porcentaje=prefs.transparenciaBrazos
 prefs.transparenciaBrazos=Number.isFinite(porcentaje)?Math.max(0,Math.min(100,Math.round(porcentaje))):transparenciaInicial
 return {prefs,guardar(){try{localStorage.setItem(clave,JSON.stringify(prefs))}catch{}},
  tecla:accion=>letra(prefs.teclas[accion]||accion),
  mapa:()=>Object.fromEntries([...Object.keys(enlaces).map(k=>[k,'SinAsignar']),...Object.keys(enlaces).map(k=>[prefs.teclas[k]||k,k])]),
  reasignar(accion,k){
   if(!/^(Key[A-Z]|Space|Digit[0-9])$/.test(k)||['KeyH','KeyT','KeyQ','KeyM','KeyY','KeyF','KeyB','KeyP','KeyN'].includes(k)||/^Digit[1-5]$/.test(k))return false
   const anterior=Object.keys(enlaces).find(a=>(prefs.teclas[a]||a)===k)
   if(anterior)prefs.teclas[anterior]=prefs.teclas[accion]||accion
   prefs.teclas[accion]=k
   return true
  }}
}
