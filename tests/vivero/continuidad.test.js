import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,Vector3} from 'three'
import {huerto} from '../../src/vivero/escena.js'
import {zonasPoda,Malla,v,limpiar} from '../../src/estudio/malla.js'
import {transicion} from '../../src/vivero/transicion.js'

function cultivo(clave,edad,sintomaLuz=0,altura=1.25){
 const lugar='maceta',p={id:1,lugar,clave,edad,sintomaLuz,variante:0,semillaVisual:74260,agua:58}
 const o={node:new Group(),level:0,parent:{shelves:[{clear:altura}]}}
 const mundo=huerto({espacios:new Map([[lugar,{o,y:.12,r:.08,x:0,z:0}]])})
 function actualizar(edad){
  p.edad=edad
  mundo.sincronizar({plantas:{[lugar]:p}})
  return mundo.vistos.get(lugar).ejemplares.get(p.id)
 }
 return {mundo,p,actualizar,raiz:actualizar(edad)}
}

function hojasVisibles(raiz){
 const m=raiz.getObjectByName('Tejido'),hojas=new Map(),v=new Vector3()
 for(const {id,ini,fin} of zonasPoda.get(m.geometry)){
  const puntos=[]
  for(let i=ini;i<fin;i++)puntos.push(m.getVertexPosition(i,v).multiply(raiz.scale).clone())
  hojas.set(id,puntos)
 }
 return hojas
}

test('Las hojas formadas continúan desde el último fotograma al brotar otra rama, también con poca luz',()=>{
 for(const [clave,edad] of [['O001',5.04],['F030',3.52],['O002',4.52]]){
  const {mundo,actualizar,raiz}=cultivo(clave,edad,-.8)
  assert.ok(raiz.scale.y>raiz.scale.x)
  let anterior=raiz
  for(let i=1;i<=3;i++){
   const antes=hojasVisibles(anterior)
   const nueva=actualizar(edad+i*.04)
   let comprobadas=0
   for(const [id,puntos] of hojasVisibles(nueva)){
    const origen=antes.get(id)
    if(origen?.length!==puntos.length)continue
    for(let j=0;j<puntos.length;j++)assert.ok(puntos[j].distanceTo(origen[j])<1e-6,clave+' · '+id)
    comprobadas++
   }
   assert.ok(comprobadas>=1,clave+' · '+comprobadas)
   // Llega otra revisión antes de alcanzar la forma objetivo.
   mundo.paso(.32)
   anterior=nueva
  }
  mundo.sincronizar({plantas:{}})
 }
})

test('El tomate en una repisa baja conserva su escala al aparecer el tutor',()=>{
 const {mundo,raiz,actualizar}=cultivo('F030',3.82,0,.39)
 const escala=raiz.scale.y
 assert.ok(escala<1)
 const conTutor=actualizar(3.88)
 assert.ok(Math.abs(conTutor.scale.y-escala)<1e-6)
 mundo.sincronizar({plantas:{}})
})

test('Un cultivo lento sigue avanzando entre revisiones y la planta madura conserva su última malla',()=>{
 const {mundo,actualizar,raiz}=cultivo('O001',4)
 mundo.paso(8)
 const siguiente=actualizar(4.012)
 assert.notEqual(siguiente,raiz)
 const m=siguiente.getObjectByName('Tejido')
 mundo.paso(4)
 assert.equal(m.morphTargetInfluences[0],.5)
 const madura=actualizar(7)
 for(let i=0;i<3;i++){mundo.paso(10);assert.equal(actualizar(7),madura)}
 mundo.sincronizar({plantas:{}})
})

test('La cubierta de la semilla termina de cerrarse desde su posición visible aunque avance otra etapa',()=>{
 function modelo(altura,conCubierta){
  const raiz=new Group(),m=new Malla(1)
  if(conCubierta){m.huevo(v(0,altura,0),.01,.015,.01,0x926033);m.montar(raiz,'Cubierta')}
  return raiz
 }
 const a=modelo(.01,true),b=modelo(.04,true),c=modelo(0,false),d=modelo(0,false)
 transicion(a,b,1)(.3)
 const previo=b.children[0].getVertexPosition(0,new Vector3())
 const plegar=transicion(b,c,2),cubierta=c.children[0]
 assert.ok(cubierta.getVertexPosition(0,new Vector3()).distanceTo(previo)<1e-7)
 plegar(.8)
 const antes=cubierta.getVertexPosition(3,new Vector3()),seguir=transicion(c,d,.5)
 assert.equal(cubierta.parent,d)
 assert.deepEqual(cubierta.getVertexPosition(3,new Vector3()),antes)
 assert.equal(seguir(.5),false)
 assert.equal(seguir(.71),true)
 assert.equal(d.children.length,0)
 for(const g of [a,b,c,d])limpiar(g)
})
