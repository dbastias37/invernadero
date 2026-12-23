import {group} from '../art.js'
import {recuperar,sombra} from './presupuesto.js'
import {mando,zCuerda} from './taller.js'

export function crearExpansion(ctx){
 const {galeria}=ctx.building
 const raiz=group(ctx.scene),mandos=[]
 raiz.name='Estores del invernadero'
 raiz.visible=false
 let d
 function iniciar(){
  const siguiente=recuperar(ctx.datos.expansion)
  galeria.aplicar(siguiente)
  d=ctx.datos.expansion=siguiente
  for(let i=0;i<Math.max(mandos.length,d.modulos);i++){
   const instalado=i<d.modulos&&d.sombras[i]!=null
   if(!instalado){if(mandos[i])mandos[i].g.visible=false;continue}
   const m=mandos[i]??=mando(raiz,i)
   m.g.visible=true;m.actualizar(d.sombras[i])
  }
  raiz.visible=true;raiz.updateWorldMatrix(true,true)
 }
 function salir(){
  raiz.visible=false;d=null
  galeria.aplicar()
 }
 function paso(){
  if(d&&d!==ctx.datos.expansion)iniciar()
 }
 function foco(){
  if(!d||ctx.ctrl.moving||ctx.util||ctx.enModal)return
  const {origin:o,direction:u}=ctx.ray.ray
  if(Math.abs(o.z-zCuerda)>2.2)return
  for(const [i,m] of mandos.entries()){
   if(!m?.g.visible)continue
   const x=m.g.position.x-o.x,y=1.725-o.y,z=zCuerda-o.z
   const t=u.x*x+u.y*y+u.z*z
   if(t<0||t>2.2||Math.hypot(x-u.x*t,z-u.z*t)>.128||Math.abs(y-u.y*t)>.354)continue
   const h=ctx.hit()
   if(h?.door||h?.hit?.distance<t-.06)continue
   return {id:'techo-'+i,prioridad:80,fijar:true,movimiento:'vertical',
    texto:'Tramo '+(i+1)+' · Sombra '+Math.round(d.sombras[i]*100)+' % · Tira hacia abajo para extender o sube para recoger',
    gesto:({dy})=>{
     if(!dy)return
     const valor=Math.max(0,Math.min(sombra.maxima,d.sombras[i]+dy*sombra.maxima/190))
     d.sombras[i]=valor
     galeria.modulos[i].tensar(valor);m.actualizar(valor)
    },soltar(){ctx.guardar()}}
  }
 }
 return {iniciar,recibir:paso,paso,foco,salir}
}
