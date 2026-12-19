import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Scene,Vector3} from 'three'
import {montaje} from '../../src/estudio/manos/acciones.js'
import {cuerpo} from '../../src/estudio/manos/escena.js'
import {clips} from '../../src/estudio/manos/motor.js'
import {perfil} from '../../src/estudio/manifiesto.js'

// Distancia firmada a la sección de revolución, sin aproximar la boca a un cilindro.
function distancia(x,y,p){
 let magnitud=Infinity,dentro=false
 for(let i=0;i<p.length;i++){
  const [a,b]=p[i],[c,d]=p[(i+1)%p.length]
  const u=c-a,v=d-b
  if((b>y)!==(d>y)&&x<a+(y-b)*u/v)dentro=!dentro
  const t=Math.min(1,Math.max(0,((x-a)*u+(y-b)*v)/(u*u+v*v)))
  magnitud=Math.min(magnitud,Math.hypot(x-a-u*t,y-b-v*t))
 }
 return dentro?-magnitud:magnitud
}
test('Malla del guante contra los perfiles de greda y plato en mm',async()=>{
 globalThis.document={createElement:()=>({getContext:()=>({fillText(){},fillRect(){}})})}
 const scene=new Scene(),actor=cuerpo(scene)
 for(const c of clips.slice(0,3)){
  const modelo=await montaje(c)
  scene.add(modelo.g)
  const {h,r,m,plato}=modelo.datos,R=r*1.16
  const {interior:i,k,pared}=perfil('greda',c.id==='borde'?1000:3000)
  const paredGreda=[[i*k+pared,0],[r*.97,h*.82],[1.055*r,h*.84],[r*1.077,h*.93],[r*1.065,h*.996],[r,h],[i,h],[i,h-.009],[i*k,pared],[i*k,0]]
  const perfilPlato=[[0,0],[R*.91,0],[R,.019],[R-.005,.02],[R*.9,.006],[0,.006]]
  for(const size of [.88,1,1.12]){
   for(const t of [c.efectos[0][0],c.ms]){
    const poses=modelo.pose(t,size)
    actor.update(poses,size,false);scene.updateMatrixWorld(true)
    for(const [j,{mesh}] of actor.limbs.entries()){
     if(!poses[j])continue
     const base=c.id==='plato'&&j===1
     const pos=mesh.geometry.getAttribute('position')
     let min=Infinity
     const inv=(base?plato:m).matrixWorld.clone().invert().multiply(mesh.matrixWorld)
     for(let n=0;n<pos.count;n++){
      const v=new Vector3().fromBufferAttribute(pos,n).applyMatrix4(inv)
      min=Math.min(min,distancia(Math.hypot(v.x,v.z),v.y,base?perfilPlato:paredGreda))
     }
     console.log(c.id,size,t,j,Number((min*1000).toFixed(2)))
     assert.ok(Math.abs(min)<.0015,c.id+' '+min)
    }
   }
  }
  modelo.destruir()
 }
 delete globalThis.document
})
