import {cultivos} from '../../src/estudio/cultivos.js'
import {crearRaiz} from '../../src/estudio/herbario.js'
import {writeFileSync,mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
const out='tests/estudio/cierre/'
mkdirSync(out,{recursive:true})
const informes=[],resumen={nudos:0,desvioMax:0,ciclos:0,productos:0,gestos:0,estres:0}
assert.equal(cultivos.length,296)
const lote=cultivos.slice(226)
assert.equal(new Set(lote.map(e=>e.latin)).size,70)
function ensayo(e,op){
 const m=crearRaiz(e,{corte:false,...op})
 const o=m.medir()
 for(const [q,a,b] of (m.raiz.userData.organos?.uniones??[])){const delta=b.clone().sub(a),dist=q.distanceTo(a.clone().addScaledVector(delta,Math.max(0,Math.min(1,q.clone().sub(a).dot(delta)/(delta.lengthSq()||1)))));assert.ok(dist<1e-9);resumen.nudos++;resumen.desvioMax=Math.max(resumen.desvioMax,dist)}
 if(!o.triangulos||!o.medidas.every(Number.isFinite))throw Error(JSON.stringify([e.clave,op,o]))
 for(const x of m.raiz.children)if(x.geometry)for(let a of ['color','position'])if(x.geometry.attributes[a]&&!x.geometry.attributes[a].array.every(Number.isFinite))throw Error(e.clave+' '+a)
 if(op.modo==='extraccion'){
  for(let p of [7,7.32,7.62,8]){m.avanzar(p);assert.ok(m.medir().centro.every(Number.isFinite))}
 }
 m.destruir()
 return o
}
for(const e of lote){
 const ficha={i:e.i,clave:e.clave,nombre:e.nombre,inicio:e.inicio,medidas:[]}
 if(e.muestra)for(const variante of [0,1])ensayo(e,{modo:"muestra",pose:7,variante,lod:0})
 for(let variante of [0,1]){
  for(let lod of [0,1,2]){
   for(let pose of [0,.5,1,1.5,2,3,4,5,6,7,7.73,8]){
    const o=ensayo(e,{modo:'semillero',pose,variante,lod})
    resumen.ciclos++
    if(pose===7)ficha.medidas.push({variante,lod,...o})
   }
  }
  ensayo(e,{modo:'producto',pose:7,variante,lod:0});resumen.productos++
  ensayo(e,{modo:'extraccion',pose:7,variante,lod:1});resumen.gestos++
  ensayo(e,{modo:'ciclo',pose:6.3,variante,lod:1,estres:.84,corte:true});resumen.estres++
 }
 informes.push(ficha)
 console.log(e.clave,resumen.ciclos)
}
writeFileSync(out+'geometria.json',JSON.stringify({resumen,informes},null,1))
console.log(resumen)
