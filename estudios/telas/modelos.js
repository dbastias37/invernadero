import {Vector3} from 'three'
import {cliente} from '../../src/qx/persona.js'
import {form,ball} from '../../src/qx/forma.js'
import {perfil} from '../../src/personas/apariencia.js'
import {lectorVivero,desdeManiqui} from '../../src/personas/textil/index.js'
import {maniqui} from 'maniqui'
import {maniqui as jardinera} from 'jardinera'

export function modeloDePrueba(base,datos){
 if(base===2){
  const m=datos?.format==='invernadero.jardinera.v1'?jardinera(datos):maniqui(datos)
  return {...m,pose(modo,t){
   const {B,m:medidas,ground}=m.mover(modo,t)
   return desdeManiqui(B,medidas,ground)
  }}
 }
 const apariencia=perfil({base,variante:1,peinado:base?32:18,guantes:0,zapatos:1,piel:base?5:3})
 const modelo=cliente(base,{oficio:'operador',variante:1,apariencia})
 const {root,torso}=modelo,leer=lectorVivero(modelo)
 for(const {ankle,wrist} of modelo.sides){
  ball(ankle,0x433e36,0,.053,0,.052,.107,.052)
  ball(wrist,apariencia.guantes,0,0,-.003,.044,.047,.047)
 }
 // El vestuario original del modelo de prueba se oculta solo aquí.
 const originales=root.children.filter(o=>/^(Manga|Pantalón|Pespunte)/.test(o.name))
 for(const o of torso.children)if(o.isMesh)o.visible=false
 form(torso,apariencia.piel,[[.36,.085,.08],[.48,.073,.067],[.62,.071,.066]],26,2)
 form(torso,0xfff0d8,[[-.046,.162,.112],[0,.193,.126],[.275,.182,.125],
  [.4,.18,.113],[.447,.16,.096],[.473,.08,.075]],32,2)
 function pose(modo,t){
  const saludo=modo==='saludo'?{kind:'saludo',w:1,t:t%2.8}:null
  modelo.pose({time:t,walk:modo==='marcha'?1:0,cycle:t*.82%1,emote:saludo})
  // El animador vuelve a activar los pespuntes del uniforme en cada paso.
  for(const o of originales)o.visible=false
  const p=leer()
  if(modo==='t')for(const [i,{d,wrist}] of modelo.sides.entries()){
   const l=p.lados[i],direccion=new Vector3(d,0,0)
   l.codo.copy(l.hombro).addScaledVector(direccion,base?.269:.26)
   l.muneca.copy(l.codo).addScaledVector(direccion,base?.266:.259)
   wrist.position.copy(l.muneca)
   wrist.rotation.set(0,d*Math.PI/2,0)
  }
  return p
 }
 return {root,pose,alto:1.75*root.scale.y,retirar(){
  root.traverse(o=>{if(o.isMesh)o.geometry.dispose()})
 }}
}
