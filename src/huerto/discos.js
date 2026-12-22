import {jiffy} from './jiffy.js'
import {T,box,group,pine,ivory,sign,writing} from '../art.js'

// El blíster va con la repisa. Al mover el mueble se conservan tanto
// el blanco de la mira como la altura a la que se retira el disco.
export function prepararTurba(repisa){
 const caja=group(repisa.node,0,repisa.shelves[2].y,.14)
 const mano=new T.Group()
 box(caja,pine,0,.052,0,.352,.098,.229,.008)
 box(caja,ivory,0,.102,0,.331,.009,.21)
 sign(caja,0,.056,.116,.32,.061,0,writing('Turba   /   42 mm'))
 const unidades=Array.from({length:12},(_,i)=>{
  const g=group(caja,(i%4-1.5)*.079,.114,(Math.floor(i/4)-1)*.063)
  jiffy(g,.008,0,i);return g
 })
 for(let i=0;i<4;i++)jiffy(mano,.008,0,i).disco.position.y=i*.008
 mano.position.set(.143,-.098,-.396);mano.rotation.set(.31,0,-.25)
 caja.visible=false
 return {mano,
  ver(n){caja.visible=n>0;mano.children.forEach((o,i)=>o.visible=i<n);unidades.forEach((g,i)=>g.visible=i<n)},
  apunta(h){
   if(!caja.visible||h.o!==repisa||!h.hit||h.hit.distance>2.85)return false
   for(let a=h.hit.object;a;a=a.parent)if(a===caja)return true
   return false
  }}
}

// La malla conserva su diámetro al rehidratarse. La altura corresponde
// al agua realmente aportada, incluso después de guardar a mitad de riego.
export function turbaVacia(x){
 const raiz=group(x.o.node,x.x,.009,x.z)
 const {hidratar}=jiffy(raiz)
 return {raiz,pintar(t){
  hidratar((x.y-.009)*t.ml/100,Math.max((t.ml-10)/90,t.agua/80))
 }}
}
