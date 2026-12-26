import test from 'node:test'
import assert from 'node:assert/strict'
import {v,cuadriculas,limpiar,zonasPoda} from '../../src/estudio/malla.js'
import {porClave} from '../../src/vivero/catalogo.js'
import {tejido} from '../../src/vivero/tejido.js'
import {detalleCultivo} from '../../src/vivero/detalle.js'

function tomatera(semillaVisual,detalle=false,pose=7){
 const planta=tejido(porClave.get('F030'),{pose,lod:1,semillaVisual,variante:0,estres:0,recorrido:!detalle,detalle},true)
 const geo=planta.children[0].geometry,pos=geo.attributes.position
 const bandas=cuadriculas.get(geo),frutos=bandas.filter(b=>b.perfil==='fruto')
 const punto=i=>v().fromBufferAttribute(pos,i)
 const centro=({b,m},i)=>{
  const q=v()
  for(let j=0;j<m;j++)q.add(punto(b+i*m+j))
  return q.divideScalar(m)
 }
 return {planta,geo,bandas,frutos,punto,centro}
}
test('Los cherry conservan la misma silueta y la inserción de cada pedicelo en el recorrido y la lupa',()=>{
 const {planta,geo,bandas,frutos,punto,centro}=tomatera(77)
 const lupa=tomatera(77,true)
 const detalle=detalleCultivo(planta)
 assert.equal(frutos.length,18)
 detalle({position:v(0,0,4)})
 assert.ok(geo.drawRange.start>0)
 const indices=new Set(geo.index.array.subarray(geo.drawRange.start))
 for(const [i,f] of frutos.entries()){
  const {b,n,m}=f,hd=lupa.frutos[i]
  const alto=punto(b).distanceTo(punto(b+n*m))
  const diametro=punto(b+n*m/2).distanceTo(punto(b+n*m/2+m/2))
  assert.ok(alto/diametro>.90&&alto/diametro<1.05)
  for(let j=0;j<(n+1)*m;j++){
   assert.ok(indices.has(b+j))
   assert.ok(punto(b+j).equals(lupa.punto(hd.b+j)))
  }
  const rama=bandas[bandas.indexOf(f)-1]
  assert.equal(rama.perfil,'pedicelo')
  const punta=centro(rama,rama.n)
  assert.ok(punta.distanceTo(punto(b))<1e-6)
  assert.ok(punta.distanceTo(v(...planta.userData.organos['fruto'+i].nudo))<1e-6)
  let previo
  for(let j=1;j<=rama.n;j++){
   const d=centro(rama,j).sub(centro(rama,j-1)).normalize()
   if(previo)assert.ok(previo.angleTo(d)<.55)
   previo=d
   assert.ok(indices.has(rama.b+j*rama.m))
  }
  assert.ok(previo.y<-.98)
 }
 detalle({position:v(0,0,1)})
 assert.equal(geo.drawRange.start,0)
 limpiar(planta);limpiar(lupa.planta)
})

test('Los racimos se agrupan sin que se atraviesen los frutos ni los foliolos',()=>{
 for(const semilla of [1,9,19,24,48,77,91,114]){
  const {planta,frutos,punto,geo}=tomatera(semilla)
  const bolas=frutos.map(({b,n,m})=>{
   const centro=punto(b).lerp(punto(b+n*m),.5)
   let radio=0
   for(let i=0;i<(n+1)*m;i++)radio=Math.max(radio,punto(b+i).distanceTo(centro))
   return {centro,radio}
  })
  for(const [i,{centro,radio}] of bolas.entries()){
   for(let j=0;j<i;j++){
    const d=centro.distanceTo(bolas[j].centro)
    assert.ok(d>radio+bolas[j].radio)
    if(i%6&&j===i-1)assert.ok(d<.041)
   }
   for(const {ini,fin} of zonasPoda.get(geo))for(let k=ini;k<fin;k++)
    assert.ok(punto(k).distanceToSquared(centro)>radio*radio)
  }
  limpiar(planta)
 }
})
