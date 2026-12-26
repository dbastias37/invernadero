import {lugar,raizComun,unidad} from './catalogo.js'

// Un volumen por jardinera. Las fichas de cada raíz solo permiten que
// riego, abonos y cepellones sigan teniendo un destino independiente.
export const porRaiz=3000
export const volumenJardin=3*porRaiz
export const segundosVertido=2.45
export const raices=k=>[0,1,2].map(j=>k.slice(0,-1)+j)
export function contenido(s,f){
 let ml=0,llano=true
 for(let j=0;j<3;j++){
  const k=lugar(f,j),t=s.medio?.suelos[k]
  if(s.plantas[k])ml+=porRaiz
  else{ml+=t?.ml||0;if(!t?.llano)llano=false}
 }
 return {ml,llano,origen:f.origenTierra??1}
}
function repartir(s,f,ml,llano){
 for(let j=0;j<3;j++){
  const k=lugar(f,j)
  if(s.plantas[k])continue
  // Distribuir también el resto entero para no perder ml a bajo caudal.
  const parte=Math.floor((ml+2-j)/3)
  const t=s.medio.suelos[k]??={ml:0,agua:0}
  t.agua=parte?(t.agua||0)*Math.min(1,t.ml/parte):0
  t.ml=parte
  t.llano=llano
 }
}
export function incorporar(s,f,k,ml){
 const {ml:antes,origen}=contenido(s,f)
 f.origenTierra=(antes*origen+ml*Number(k.at(-1)))/(antes+ml)
 repartir(s,f,antes+ml,false)
}
export function nivelar(s,k){
 const f=unidad(s,k)
 if(!f||contenido(s,f).ml!==volumenJardin)return false
 repartir(s,f,volumenJardin,true)
 return true
}
// En partidas anteriores se podía sembrar con un solo tercio listo.
// Completar esas jardineras una vez, sin gastar inventario ni mover plantas.
export function adaptarJardineras(s,crearMedio){
 for(const f of s.jardineras||[]){
  if(f.maceta==null||f.origenTierra!=null)continue
  const {ml}=contenido(s,f)
  if(!ml)continue
  s.medio??=crearMedio()
  let completa=false,lista=false,peso=0
  for(let j=0;j<3;j++){
   const k=lugar(f,j),t=s.medio.suelos[k],p=s.plantas[k]
   if(p||t?.ml>=porRaiz)completa=true
   if(p||t?.llano)lista=true
   peso+=j*(p?porRaiz:t?.ml||0)
  }
  f.origenTierra=peso/ml
  repartir(s,f,completa?volumenJardin:ml,lista)
 }
}
export function tierraRestante(k,agua,ml){
 return raizComun(k)?{ml:porRaiz,agua,llano:true}:{ml,agua,llano:false}
}
