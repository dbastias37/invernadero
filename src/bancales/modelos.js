import {T,v,group,cyl,box,ring,wood,batch,pine,ivory,iron,green,copper,sign,writing,pi} from '../art.js'

export function huincha(){
 const g=new T.Group()
 box(g,iron,.176,-.135,-.419,.126,.108,.08,.024)
 box(g,0xffbe45,.176,-.135,-.416,.129,.098,.087,.021)
 cyl(g,green,.176,-.131,-.371,.039,.009,.039,32).rotation.x=pi*.5
 sign(g,.176,-.131,-.365,.061,.028,0,writing('5 m'))
 box(g,ivory,.052,-.16,-.413,.145,.004,.03)
 for(let i=0;i<13;i++)box(g,iron,i*.009,-.157,-.406,.001,.001,i%5?.006:.014)
 box(g,iron,-.022,-.17,-.414,.004,.025,.034)
 box(g,iron,.171,-.081,-.411,.046,.014,.041,.006)
 return batch(g)
}
export function taller(scene){
 const g=group(scene,19.25,0,.42)
 const nogal=wood(0x99643f)
 for(const x of [-.734,.734])for(const z of [-.23,.23]){
  box(g,pine,x,.433,z,.077,.821,.082,.009)
  box(g,copper,x,.116,z,.085,.082,.091,.012)
 }
 box(g,nogal,0,.775,0,1.59,.079,.605,.009)
 for(const x of [-.745,-.367])box(g,pine,x,1.008,-.133,.036,.47,.05)
 box(g,nogal,-.557,1.196,-.123,.465,.036,.23)
 const h=huincha()
 h.scale.setScalar(1.39);h.position.set(-.798,1.279,.492);g.add(h)
 box(g,green,0,.704,.286,1.48,.116,.034,.009)
 sign(g,0,.705,.305,1.32,.088,0,writing('HUINCHA     /     MESA  DE  MACETAS'))
 for(let j=0;j<6;j++)box(g,nogal,0,.222+j*.022,-.03,1.38,.02,.405)
 for(const x of [.14,.36,.58]){
  cyl(g,0xcae0bb,x,.85,0,.091,.073,.088,30)
  cyl(g,0x704836,x,.884,0,.087,.015,.066,30)
  for(let j=0;j<4;j++)box(g,pine,x-.03+.019*j,.962,.01,.012,.164,.017,.002).rotation.z=(j-2)*.21
 }
 g.visible=false
 return {g,leer(ctx){
  const q=ctx.ray.ray.intersectPlane(new T.Plane(v(0,0,1),-.432),v())
  if(!q||ctx.ray.ray.direction.z>=0||Math.abs(q.x-18.69)>.265||q.y<.94||q.y>1.59)return
  if(q.distanceTo(ctx.ray.ray.origin)<2.6)return {tipo:'huincha'}
 }}
}
export function guia(scene){
 const g=group(scene),m=new T.MeshBasicMaterial({color:0x68dda6,transparent:true,opacity:.6,depthWrite:false})
 const lineas=[],esquinas=[]
 for(let i=0;i<18;i++)lineas.push(box(g,m,0,0,0,1,1,1))
 for(let i=0;i<4;i++)esquinas.push(cyl(g,m,0,0,0,.023,.217))
 const base=box(g,m,0,.011,0,1,.005,1)
 g.visible=false
 return {g,mostrar({x,z,w,d},valido){
  g.visible=true;g.position.set(x,0,z)
  m.color.set(valido?0x84db9a:0xff6750)
  base.scale.set(.4*w,1,.4*d)
  lineas.forEach((l,i)=>{
   const horizontal=i<9,j=i%9,n=horizontal?d:w,borde=j===0||j===n
   l.visible=j<=n
   const u=(j-.5*n)*.4
   l.position.set(horizontal?0:u,borde?.076:.02,horizontal?u:0)
   l.scale.set(horizontal?.4*w:.017,borde?.145:.008,horizontal?.017:.4*d)
  })
  esquinas.forEach((a,i)=>a.position.set(i%2?.2*w:-.2*w,.111,i<2?-.2*d:.2*d))
 }}
}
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
