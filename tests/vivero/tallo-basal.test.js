import test from 'node:test'
import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {curva,limpiar} from '../../src/estudio/malla.js'
import {porClave} from '../../src/vivero/catalogo.js'
import {tejido} from '../../src/vivero/tejido.js'

function anillo(atributo,inicio,lados){
 return Array.from({length:lados},(_,i)=>new Vector3().fromBufferAttribute(atributo,inicio+i))
}
function centro(anillo){
 return anillo.reduce((p,q)=>p.add(q),new Vector3()).divideScalar(anillo.length)
}

test('El tallo del girasol y del tomate conserva su sección desde el suelo hasta la copa',()=>{
 for(const [clave,ladosBase,radioAdulto] of [['O002',11,.009],['F030',7,.0054]]){
  for(const [pose,lod,variante,enMundo] of [[3.5,0,0,true],[6.5,1,1,true],[7.5,2,2,false]]){
   const ejemplo=tejido(porClave.get(clave),{pose,lod,variante:clave==='O002'?variante:0,semillaVisual:243},enMundo)
   const geo=ejemplo.getObjectByName('Tejido').geometry
   const {position,color}=geo.attributes,lados=ladosBase-2*lod
   const bandas=geo.userData.bandas
   // Localizar el tramo por sus extremos en el espacio, también en la planta extraída.
   let union
   for(let i=0;i<bandas.length;i+=2){
    const [inicio,n]=bandas.slice(i,i+2)
    if(n%lados||n<2*lados)continue
    const pie=centro(anillo(position,inicio,lados)),fin=inicio+n-lados
    const cuello=centro(anillo(position,fin,lados))
    if(Math.hypot(pie.x,pie.z)<1e-6&&pie.y<=.0001&&Math.abs(cuello.y-.033)<1e-6){
     union=fin
     break
    }
   }
   assert.notEqual(union,undefined,clave+' sin hipocótilo')
   const borde=anillo(position,union,lados),p=centro(borde)
   const tramoSuperior=bandas.find((inicio,i)=>i%2===0&&borde.every((q,j)=>
    q.distanceTo(new Vector3().fromBufferAttribute(position,inicio+j))<1e-7))
   assert.notEqual(tramoSuperior,undefined,clave+' con un salto de radio al nacer el tallo')
   assert.deepEqual(anillo(color,union,lados),anillo(color,tramoSuperior,lados))
   if(pose>=6)assert.ok(Math.abs(p.distanceTo(borde[0])-radioAdulto)<1e-6)
   limpiar(ejemplo)
  }
 }
})

test('La plántula de girasol conserva el arco fino antes del tallo adulto',()=>{
 const pose=1.4,u=curva(pose,.87,2.08),lados=9
 const ejemplo=tejido(porClave.get('O002'),{pose,lod:1,variante:1,semillaVisual:243},true)
 const geo=ejemplo.getObjectByName('Tejido').geometry
 const posicion=geo.attributes.position,bandas=geo.userData.bandas
 const extremo=new Vector3(.004*Math.sin(u*Math.PI),.033*u,0)
 let encontrado=false
 for(let i=0;i<bandas.length;i+=2){
  const [inicio,n]=bandas.slice(i,i+2)
  if(n!==12*lados)continue
  const borde=anillo(posicion,inicio+n-lados,lados)
  if(centro(borde).distanceTo(extremo)<1e-7){
   assert.ok(Math.abs(borde[0].distanceTo(extremo)-.001*u)<1e-7)
   encontrado=true
  }
 }
 assert.ok(encontrado)
 limpiar(ejemplo)
})
