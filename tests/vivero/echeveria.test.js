import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group,Vector3} from 'three'
import {porClave} from '../../src/vivero/catalogo.js'
import {tejido} from '../../src/vivero/tejido.js'
import {ramasBrisa,zonasPoda} from '../../src/estudio/malla.js'
import {brisaVivero,prepararBrisa} from '../../src/vivero/brisa.js'

function ejemplar(clave='X001',edad=7,lod=1){
 const p={id:5,lugar:'sector-4',clave,edad,agua:54,semillaVisual:9025,variante:0}
 const g=tejido(porClave.get(clave),{ejemplar:p,pose:edad,semillaVisual:p.semillaVisual,
  variante:p.variante,lod,recorrido:!!lod,detalle:!lod},true)
 g.position.set(9,.4,8.6)
 return g
}
function brisa(clave,edad){
 return prepararBrisa(ejemplar(clave,edad),9025,clave!=='O021')
}

test('Jardín de Cata, día 4 · viento y contacto con lavanda solo mueven la vara de la echeveria',()=>{
 const b=brisa('X001'),vecina=brisa('O021'),motor=brisaVivero(),cam=new Group()
 const ctrl={player:{x:9,z:8.6,yaw:0,gait:0},actuators:{calle:{t:1},servicio:{t:1}}}
 cam.position.copy(b.raiz.position).z+=.4
 vecina.raiz.position.x+=.045
 assert.equal(b.piel.hojas.length,46)
 assert.deepEqual(b.piezas.map(p=>p.clave),['rama/vara'])
 for(let i=0;i<120;i++){
  motor.paso(1/60,ctrl)
  motor.aplicar(b,{node:b.raiz})
  if(i>=60)motor.aplicar(vecina,{node:vecina.raiz})
  motor.resolver(cam)
  assert.equal(b.forma.x,0)
  assert.ok(b.piel.roces.every(x=>x===0))
 }
 assert.ok(b.piel.hojas.every(h=>h.flex===0))
 assert.ok(vecina.piel.hojas.some(h=>h.flex>0))
 assert.ok(b.giros.some(x=>x!==0))
 motor.paso(1/60,ctrl,true)
 motor.aplicar(b,{node:b.raiz})
 assert.ok(b.giros.every(x=>x===0))
})

test('Echeverias · la brisa solo articula el intervalo de la vara con sus flores',()=>{
 for(const clave of ['X001','X002','X003','X004','X005']){
  const joven=brisa(clave,4),adulta=brisa(clave,7)
  assert.ok(joven.soloVara&&adulta.soloVara,clave)
  assert.equal(joven.piezas.length,0,clave)
  assert.equal(adulta.piezas.length,1,clave)
  let moviles=0
  adulta.raiz.traverse(({geometry:g})=>{
   if(!g?.attributes.flexibilidad)return
   const vara=ramasBrisa.get(g)?.find(r=>r.id==='vara')
   const datos=g.attributes.flexibilidad.array
   for(let i=0;i<datos.length;i+=3){
    const movil=vara&&i>=3*vara.ini&&i<3*vara.fin
    assert.equal(datos[i],0)
    assert.equal(datos[i+1],movil?1:0)
    if(movil)moviles++
   }
  })
  assert.ok(moviles>0,clave)
 }
})

test('Echeveria elegans · iluminación continua en los polos de cada hoja con la lupa',()=>{
 const g=ejemplar('X001',7,0),a=new Vector3(),v=new Vector3()
 let hojas=0
 g.traverse(({geometry:geo})=>{
  for(const {carnosa,b,n,m} of geo?.userData.laminas||[]){
   if(!carnosa)continue
   hojas++
   for(const inicio of [b,b+n*m]){
    a.fromBufferAttribute(geo.attributes.normal,inicio)
    assert.ok(Math.abs(a.length()-1)<1e-5)
    for(let j=1;j<m;j++)assert.ok(a.equals(v.fromBufferAttribute(geo.attributes.normal,inicio+j)))
   }
  }
 })
 assert.equal(hojas,46)
})

test('La vista lejana conserva las normales de las hojas simplificadas',()=>{
 const g=ejemplar('X001',7,2),v=new Vector3()
 let hojas=0
 g.traverse(({geometry:geo})=>{
  for(const {ini,fin,tipo} of zonasPoda.get(geo)||[]){
   if(tipo!=='Hoja')continue
   hojas++
   assert.equal(fin-ini,6)
   for(let k=ini;k<fin;k++){
    v.fromBufferAttribute(geo.attributes.normal,k)
    assert.ok(Math.abs(v.length()-1)<1e-5)
   }
  }
 })
 assert.equal(hojas,33)
})
