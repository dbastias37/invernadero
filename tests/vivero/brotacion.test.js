import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {cultivos} from '../../src/estudio/cultivos.js'
import {crearRaiz} from '../../src/estudio/herbario.js'
import {brotes,limpiar} from '../../src/estudio/malla.js'
import {transicion} from '../../src/vivero/transicion.js'

function modelo(clave,pose,escala){
 const e=cultivos.find(f=>f.clave===clave)
 const {raiz}=crearRaiz(e,{pose,lod:1,macetaReal:true,corte:false,variante:0,semillaVisual:71})
 raiz.scale.setScalar(escala)
 let malla
 raiz.traverse(m=>{if(brotes.has(m.geometry))malla=m})
 return {raiz,malla,flores:brotes.get(malla.geometry)}
}

test('El botón, los pétalos y la vara nacen del mismo nudo en la maceta',()=>{
 for(const [clave,edad] of [['O044',4.4],['O046',4.4],['O049',4.4],['F017',7],['F018',7]]){
  const a=modelo(clave,edad,.8),b=modelo(clave,edad+.04,.75)
  const paso=transicion(a.raiz,b.raiz,1),visible=new Vector3(),fin=new Vector3()
  const nuevas=b.flores.filter(f=>f.id!=='vara'&&f.fin>f.inicio)
  assert.ok(nuevas.length,clave)
  for(const t of [0,.25,.5,1]){
   for(const flor of nuevas){
    const yema=a.flores.find(f=>f.id===flor.id)
    assert.equal(yema.inicio,yema.fin,clave)
    for(let i=flor.inicio;i<flor.fin;i++){
     fin.fromBufferAttribute(b.malla.geometry.attributes.position,i).multiplyScalar(.75)
     const esperado=yema.nudo.clone().multiplyScalar(.8).lerp(fin,t)
     b.malla.getVertexPosition(i,visible).multiplyScalar(.75)
     assert.ok(visible.distanceTo(esperado)<1e-6,clave)
    }
   }
   if(t<1)paso(t===.5?.5:.25)
  }
  limpiar(a.raiz);limpiar(b.raiz)
 }
})

test('Una transición interrumpida conserva el punto visible de cada flor de cebolla',()=>{
 const a=modelo('F017',7,.9),b=modelo('F017',7.04,.85),c=modelo('F017',7.08,.8)
 transicion(a.raiz,b.raiz,1)(.36)
 transicion(b.raiz,c.raiz,1)
 const umbela=b.flores[0],siguiente=c.flores[0],p=new Vector3(),q=new Vector3()
 assert.equal(umbela.fin-umbela.inicio,siguiente.fin-siguiente.inicio)
 for(let i=0;i<umbela.fin-umbela.inicio;i++){
  b.malla.getVertexPosition(umbela.inicio+i,p).multiplyScalar(.85)
  c.malla.getVertexPosition(siguiente.inicio+i,q).multiplyScalar(.8)
  assert.ok(p.distanceTo(q)<1e-6)
 }
 for(const m of [a,b,c])limpiar(m.raiz)
})

test('Los dos tramos de la vara conservan el anillo común al emerger del bulbo',()=>{
 const e=cultivos.find(f=>f.clave==='O044')
 const generar=pose=>crearRaiz(e,{pose,lod:1,macetaReal:true,corte:false,variante:0,semillaVisual:7}).raiz
 const a=generar(1),b=generar(1.24)
 const madre=b.getObjectByName(e.nombre),vara=b.getObjectByName(e.producto)
 const limite=brotes.get(madre.geometry).find(f=>f.id==='vara').fin
 const ancho=5,p=new Vector3(),q=new Vector3()
 const paso=transicion(a,b,1)
 for(let t=0;t<=4;t++){
  for(let i=0;i<ancho;i++){
   madre.getVertexPosition(limite-ancho+i,p);vara.getVertexPosition(i,q)
   assert.ok(p.distanceTo(q)<1e-7)
  }
  paso(.25)
 }
 limpiar(a);limpiar(b)
})
