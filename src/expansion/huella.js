import {walls,rect,touches,overlap,footprint} from '../physics.js'

// Huellas de los equipos que ya se recibieron. El lector de distribución y
// los controles de marcha comparten la misma lista de límites físicos.
export function anclar(ctx,g,x,z,w,d){
 const b=rect(x,z,w,d)
 b.anclaje=[x,z]
 let activo=false
 function mostrar(visible){
  g.visible=!!visible
  if(!visible){
   const indice=walls.indexOf(b)
   if(indice>=0)walls.splice(indice,1)
   activo=false
   return
  }
  if(!activo){
   const otros=[...(ctx.objects?.values()||[])].filter(o=>o.node.visible&&!o.parent&&o.kind==='large').map(footprint)
   const candidatas=[[x,z]]
   for(const r of [.45,.9,1.35,1.8,2.25,2.7,3.15,3.6,4.05,4.5,5.4,6.3,7.2,8.1]){
    for(const dx of [0,-r,r])for(const dz of [0,-r,r]){
     if(!dx&&!dz||x+dx-w/2<8.6||x+dx+w/2>20.2||z+dz-d/2<.15||z+dz+d/2>8)continue
     candidatas.push([x+dx,z+dz])
    }
   }
   // Una partida anterior puede tener un mesón donde se recibiría la máquina.
   const sitio=candidatas.find(([a,c])=>![...walls,...otros].some(o=>overlap(rect(a,c,w,d),o,.06)))
   const [a,c]=sitio||[x,z]
   Object.assign(b,rect(a,c,w,d));g.rotation.y=0
   g.position.set(a,0,c)
   g.updateWorldMatrix(true,true)
   activo=true
  }
  // Si la entrega coincide con el jugador se deja salir a la cápsula.
  if(!walls.includes(b)&&(!ctx.ctrl.player||!touches(b,ctx.ctrl.player.x,ctx.ctrl.player.z)))walls.push(b)
 }
 mostrar.huella=b
 return mostrar
}
