import {group,cyl,box,ring,wood,batch,iron,copper,pi} from '../art.js'

export function marco(o,b){
 const g=group(o.node),w=b.w*.4,d=b.d*.4
 const etapas=Array.from({length:7},()=>group(g))
 const [paquete,base,postes,primera,segunda,malla,tabiques]=etapas
 const tabla=wood(0xc9905b)
 box(base,0x5b4941,0,.024,0,w-.008,.042,d-.008)
 for(let i=0;i<b.d;i++)box(base,tabla,0,.045,(i+.5-b.d/2)*.4,w-.017,.01,.392)
 box(paquete,tabla,0,.023,0,w,.042,d)
 for(let i=0;i<3;i++)box(paquete,tabla,0,.094,(i-1)*.18,w-.035,.1,.164,.006)
 for(const s of [-1,1]){
  box(paquete,iron,s*w*.3,.097,0,.022,.117,.543)
  for(const t of [-1,1]){
   box(postes,tabla,s*(w/2-.039),.171,t*(d/2-.039),.065,.337,.065,.007)
   box(postes,copper,s*(w/2-.039),.337,t*(d/2-.039),.069,.026,.069,.004)
  }
  for(const [l,y]of [[primera,.105],[segunda,.247]]){
   box(l,tabla,0,y,s*(d/2-.014),w,.138,.028,.004)
   box(l,tabla,s*(w/2-.014),y,0,.028,.138,d-.056,.004)
   for(const t of [-1,1]){
    cyl(l,iron,t*(w/2-.043),y,s*(d/2),.009,.009).rotation.x=pi/2
    cyl(l,iron,s*(w/2),y,t*(d/2-.047),.009,.009).rotation.z=pi/2
   }
  }
  box(malla,iron,0,.156,s*(d/2-.031),w-.074,.201,.007)
  box(malla,iron,s*(w/2-.031),.156,0,.007,.201,d-.068)
 }
 box(malla,0x4a5144,0,.055,0,w-.05,.009,d-.05)
 for(let i=.05;i<w-.05;i+=.044)box(malla,0x86867a,i-w*.5,.061,0,.003,.003,d-.068)
 for(let i=.05;i<d-.05;i+=.044)box(malla,0x86867a,0,.061,i-d*.5,w-.068,.003,.003)
 for(let i=1;i<b.w;i++)box(tabiques,0x836348,(i-b.w*.5)*.4,.16,0,.006,.211,d-.066)
 for(let i=1;i<b.d;i++)box(tabiques,0x836348,0,.16,(i-b.d*.5)*.4,w-.066,.211,.006)
 for(let i=0;i<b.w;i++)for(let j=0;j<b.d;j++)ring(tabiques,iron,(i+.5-b.w*.5)*.4,.064,(j+.5-b.d*.5)*.4,.038,.006,12)
 etapas.forEach(batch)
 return {etapa(paso){etapas.forEach((a,i)=>a.visible=i?paso>=i:!paso)},
  salir(){g.removeFromParent();g.traverse(o=>o.geometry?.dispose());tabla.dispose()}}
}
