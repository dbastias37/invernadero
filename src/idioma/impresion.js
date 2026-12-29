import {alCambiar,traducir} from './texto.js'

// Un cambio de idioma sólo invalida los lienzos que dibujaron letras. No se
// vuelve a generar la escena, la madera, los modelos ni los mapas de normales.
let conTexto=false
export function rotular(s){
 conTexto=true
 return traducir(s)
}
const impresiones=new Set()
alCambiar(()=>{
 for(const ref of impresiones){
  const mapa=ref.deref()
  if(mapa)mapa[repintar]()
  else impresiones.delete(ref)
 }
})
const repintar=Symbol('repintar')
export function imprimir(mapa,pintar){
 const previo=conTexto
 conTexto=false
 try{
  pintar()
  if(conTexto)alReimprimir(mapa,pintar)
 }finally{conTexto=previo}
}
export function alReimprimir(mapa,pintar){
 const ref=new WeakRef(mapa)
 impresiones.add(ref)
 mapa[repintar]=()=>{pintar();mapa.needsUpdate=true}
 mapa.addEventListener('dispose',()=>impresiones.delete(ref))
}
