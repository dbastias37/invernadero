import {Group} from 'three'
import {huerto} from '../../src/vivero/escena.js'
import {brisaVivero} from '../../src/vivero/brisa.js'
const ctrl={player:{x:1,z:4.8,yaw:0,gait:0,phase:0},actuators:{calle:{t:1},servicio:{t:1}}}
const motor=brisaVivero(),espacios=new Map(),plantas={}
for(let i=0;i<100;i++){
 const clave=['O087','O047','O003','O076','X001'][i%5],k='maceta-'+i
 const node=new Group()
 node.position.set(.9+(i%10)*1.1,.8,((i/10)|0)*.42+(i%10<7?2.8:5.6))
 espacios.set(k,{o:{node},x:0,y:.17,z:0,r:.12})
 plantas[k]={clave,id:i+1,edad:6.85,semillaVisual:821+i,variante:0,agua:55}
}
const mundo=huerto({espacios})
mundo.sincronizar({plantas})
const vistos=[...mundo.vistos.values()]
for(const v of vistos.slice(0,5)){
 const b=v.brisas[0]
 console.log(v.g.name,b.piezas.length,b.piezas.filter(p=>p.rama).length, b.piezas.slice(0,3).map(p=>[p.clave,p.amplitud.toFixed(3),p.masa.toFixed(3)]))
}
for(const abierto of [1,0]){
 ctrl.actuators.calle.t=ctrl.actuators.servicio.t=abierto
 const ms=[]
 for(let j=0;j<1200;j++){
  const t=performance.now()
  motor.paso(1/60,ctrl)
  for(const {brisas,o} of vistos)motor.aplicar(brisas[0],o)
  if(j>=300)ms.push(performance.now()-t)
 }
 ms.sort((a,b)=>a-b)
 console.log({abierto,mediana:ms[450],p95:ms[855],piezas:vistos.reduce((sum,v)=>sum+v.brisas[0].piezas.length,0)})
}
