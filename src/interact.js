import {T,v,group,color,pi} from './art.js'
import {walls,dt,rect,local,overlap,footprint,touches,walk,leafRect,validGround,connected,fits,makePlayer} from './physics.js'
import {mano20} from './qx/manos.js'
import {caja20,juguete20} from './qx/poses20.js'

function handsLayer(){
 const scene=new T.Scene(),eye=new T.PerspectiveCamera(64,1,.012,8),grip=group(scene),spin=group(grip)
 const hands=[true,false].map(mirror=>{let h=mano20({mirror,detalle:1});grip.add(h.root);return h})
 const key=new T.DirectionalLight(0xffebce,2);key.position.set(-2,4,3)
 scene.add(key,new T.HemisphereLight(0xfffcf6,0xd4ae86,1.78))
 let last=null
 function update(o,aspect,inspect,rx,ry,dist,bob){
  if(last!==o){
   for(let [i,h] of hands.entries()){
    let sign=i?1:-1
    const single=['martillo','pala','regadera','aspersor','balde'].includes(o.type)
    h.root.visible=!single||i===1
    if(single){
     h.update(juguete20(1,{},false,{radius:1.38,depth:1.38}))
     const pos={regadera:[-.036,.329,0],balde:[0,.424,0],aspersor:[0,.178,0],pala:[-.106,.032,0],martillo:[-.106,.032,0]}
     h.root.position.set(...pos[o.type]);h.root.position.y-=o.h/2
    }else{
     h.update(caja20())
     let z=o.pot?Math.min(.07,o.d*.275):o.d*.5
     let x=o.pot?o.w*.404:o.w*.5
     h.root.position.set(sign*(x+.04),o.kind==='large'?-.035:Math.max(.04,o.h*.4)-o.h*.5,z-.065)
     if(o.kind==='large')h.root.position.set(.218*sign,-.044,0)
    }
   }
   last=o
  }
  for(let h of hands)h.root.visible=!inspect&&(h===hands[1]||!['martillo','pala','regadera','aspersor','balde'].includes(o.type))
  const radius=Math.max(o.d,o.w,o.h)
  const reach=o.kind==='large'?.59:(inspect?Math.max(.24,radius*1.19):.425+radius*.47)+dist
  grip.position.set(0,(inspect?-.025:-.172)+bob,-reach)
  spin.rotation.set(inspect?rx:.0,inspect?ry:0,0,'YXZ')
  eye.aspect=aspect;eye.updateProjectionMatrix()
 }
 return {scene,eye,grip,spin,update}
}
export function controls(canvas,scene,camera,building,objects,clock){
 const player=makePlayer(),heldKeys=new Set(),arms=handsLayer(),ray=new T.Raycaster(),center=new T.Vector2()
 const {leaves,g}=building,actuators={}
 for(let l of leaves){actuators[l.door]={t:0,target:0};l.rect=leafRect(l,0);l.pivot.userData.door=l.door}
 const all=[...objects.values()]
 for(let o of all)o.node.userData.part=o.id
 const kids=o=>all.filter(p=>p.parent===o)
 const size=o=>Math.max(o.h,...kids(o).map(p=>p.node.position.y+size(p)))
 const root=o=>o?.parent?root(o.parent):o
 const blocks=except=>all.filter(o=>!o.parent&&o!==except).map(footprint)
 const arch=[g,...leaves.map(l=>l.pivot)]
 let moving=null,inspect=false,rx=0,ry=0,dist=0,rotation=0,pressed=null,hot=null,approved=null
 let drag=false,locked=false,travel=null
 const hint=new T.Box3Helper(new T.Box3(),0xffd599);scene.add(hint);hint.visible=false
 hint.material.transparent=true;hint.material.opacity=.48
 const preview=new T.Mesh(new T.BoxGeometry(1,1,1),new T.MeshBasicMaterial({color:0xd3e9b0,transparent:true,opacity:.29,depthWrite:false}))
 scene.add(preview);preview.visible=false
 const footprintEdge=new T.LineSegments(new T.EdgesGeometry(preview.geometry),new T.LineBasicMaterial({color:0xe6f5cc}))
 preview.add(footprintEdge)
 function look(){
  camera.position.set(player.x+Math.cos(player.yaw)*player.side,1.62+player.bob,player.z-Math.sin(player.yaw)*player.side)
  camera.rotation.set(player.pitch,player.yaw,0,'YXZ');camera.updateMatrixWorld()
  ray.setFromCamera(center,camera);ray.far=3.48
 }
 function pick(){
  let pool=[...arch,...all.filter(o=>!o.parent&&o!==moving?.o).map(o=>o.node)]
  const hit=ray.intersectObjects(pool,true)[0]
  // Una tolerancia de 9 mm evita perder la mirada en la junta entre batientes.
  for(let l of leaves){
   if(actuators[l.door].t!==0||Math.abs(ray.ray.direction.x)<1e-6)continue
   const t=(l.x-camera.position.x)/ray.ray.direction.x
   if(t<0||t>Math.min(ray.far,hit?.distance??Infinity))continue
   const p=ray.ray.at(t,v())
   if(p.y>=0&&p.y<2.4&&Math.abs(p.z-l.z-l.w*l.s/2)<l.w/2+.009)return {door:l.door}
  }
  if(!hit)return {}
  for(let n=hit.object;n;n=n.parent){
   if(n.userData.door)return {door:n.userData.door,hit}
   if(n.userData.part)return {o:objects.get(n.userData.part),hit}
  }
  return {hit}
 }
 function focused(){
  const h=pick()
  if(h.door)return h
  let best=1.1,found=null
  // Ponderación angular de Q-Express, con segunda prueba de visibilidad hasta el centro.
  if(!h.o||h.o.kind==='large')for(const o of all){
   if(o.kind==='large'||o===moving?.o)continue
   const p=o.node.localToWorld(v(0,o.h*.5,0)),a=p.clone().sub(camera.position),d=a.length(),proj=a.dot(ray.ray.direction)
   if(d>2.7||proj<.45*d)continue
   const off=Math.sqrt(Math.max(0,d*d-proj*proj)),tol=Math.min(o.w,o.d)*.5+.044*d,score=off/tol+d*.052
   if(off>tol||score>=best)continue
   const check=new T.Raycaster(camera.position,a.normalize(),0,d)
   const first=check.intersectObjects([...arch,...all.filter(t=>!t.parent).map(t=>t.node)],true)[0]
   let n=first?.object
   while(n&&!n.userData.part)n=n.parent
   if(!first||n?.userData.part===o.id){best=score;found=o}
  }
  return found?{o:found}:h
 }
 function clear(){
  moving=null;approved=null;preview.visible=false;inspect=false;pressed=null;travel=null;hint.visible=false
 }
 function cancel(){
  if(moving){
   const {o,parent,level,position,angle}=moving
   ;(parent?.node||scene).add(o.node);o.parent=parent;o.level=level
   o.node.position.copy(position);o.node.rotation.set(0,angle,0);o.shade.visible=true
   o.node.updateWorldMatrix(true,true)
   if(!parent&&(touches(footprint(o),player.x,player.z)||!connected(blocks(),player)))Object.assign(player,moving.from)
  }
  clear()
 }
 function begin(o){
  if(!o||o.fixed||moving)return
  moving={o,parent:o.parent,position:o.node.position.clone(),angle:o.node.rotation.y,level:o.level,from:{x:player.x,z:player.z}}
  dist=rx=ry=0;rotation=o.node.rotation.y
  if(o.kind==='large'){
   const a=footprint(o),f=ray.ray.direction.clone();f.y=0;f.normalize()
   travel={reach:Math.hypot(a.x-player.x,a.z-player.z),bias:Math.atan2(a.z-player.z,a.x-player.x)-Math.atan2(f.z,f.x)}
  }else{
   arms.spin.add(o.node);o.parent=null;o.node.position.set(0,-o.h*.5,0);o.node.rotation.set(0,0,0);o.shade.visible=false
  }
 }
 function commit(){
  if(!moving||inspect)return
  const o=moving.o
  if(travel){
   if(!connected(blocks(),player)){cancel();return}
  }else{
   const a=destination(o)
   if(!a)return
   if(!a.parent&&!connected([...blocks(o),rect(a.point.x,a.point.z,o.w,o.d,a.angle)],player))return
   ;(a.parent?.node||scene).add(o.node);o.parent=a.parent;o.level=a.level
   o.node.position.copy(a.point);o.node.rotation.set(0,a.angle,0);o.shade.visible=true
  }
  o.node.updateWorldMatrix(true,true);clear()
 }
 function destination(o){
  const h=pick()
  if(h.door||!h.hit)return null
  let parent=h.o
  if(!parent){
   if(h.hit.point.y>.035)return null
   let b=rect(h.hit.point.x,h.hit.point.z,o.w,o.d,rotation)
   if(!validGround(b,blocks(o),player))return null
   return {point:v(b.x,0,b.z),angle:rotation,level:0,parent:null}
  }
  if(!parent.shelves.length)return null
  let q=parent.node.worldToLocal(h.hit.point.clone())
  const level=parent.shelves.reduce((j,s,i)=>Math.abs(s.y-q.y)<Math.abs(parent.shelves[j].y-q.y)?i:j,0)
  const base=parent.shelves[level]
  if(!base.mode&&Math.abs(q.y-base.y)>.17)return null
  if(base.mode==='greda'&&Math.abs(o.w-parent.w)>.005)return null
  const hw=(Math.abs(Math.cos(rotation))*o.w+Math.abs(Math.sin(rotation))*o.d)*.5
  const hd=(Math.abs(Math.sin(rotation))*o.w+Math.abs(Math.cos(rotation))*o.d)*.5
  const limit=(n,max)=>Math.sign(n)*Math.min(Math.abs(n),Math.max(0,max))
  let x=base.mode?0:limit(q.x,base.w/2-hw-.002),z=base.mode?0:limit(q.z,base.d/2-hd-.002)
  const neighbors=kids(parent).filter(p=>p.level===level).map(footprint)
  if(!fits(o,base,rect(x,z,o.w,o.d,rotation),neighbors,size(o)))return null
  let height=base.y+size(o)
  for(let a=parent;a.parent;a=a.parent){
   if(height>a.parent.shelves[a.level].clear)return null
   height+=a.node.position.y
  }
  return {point:v(x,base.y,z),angle:rotation,level,parent}
 }
 function relocate(){
  let o=moving.o
  const t=-player.yaw-pi/2+travel.bias
  const x=player.x+Math.cos(t)*travel.reach,z=player.z+Math.sin(t)*travel.reach
  let a=footprint(o),others=blocks(o)
  const steps=Math.ceil(Math.max(Math.hypot(x-a.x,z-a.z)/.045,Math.abs(rotation-a.a)/.045,1))
  let ok=true
  for(let i=1;i<=steps;i++){
   let f=i/steps,b=rect(a.x+(x-a.x)*f,a.z+(z-a.z)*f,o.w,o.d,a.a+(rotation-a.a)*f)
   if(!validGround(b,others,player)){ok=false;break}
  }
  if(ok){o.node.position.set(x,0,z);o.node.rotation.y=rotation;o.node.updateMatrixWorld(true)}
  else rotation=a.a
  hint.visible=true;hint.box.setFromObject(o.node);hint.material.color.set(ok?0xf3dea3:0xe3886e)
 }
 function dispatch(h){
  if(moving){
   const door=!travel&&pick().door
   if(door){actuators[door].target=1-actuators[door].target;return}
   return commit()
  }
  if(h?.door){let d=actuators[h.door];d.target=1-d.target}
  else if(h?.o?.kind==='small')begin(h.o)
 }
 function updateDoor(){
  for(let [id,d] of Object.entries(actuators)){
   if(d.t===d.target)continue
   const t=d.t+Math.sign(d.target-d.t)*Math.min(2.1*dt,Math.abs(d.target-d.t))
   const parts=leaves.filter(l=>l.door===id)
   if(parts.some(l=>touches(leafRect(l,t),player.x,player.z,.275)))continue
   d.t=t
   for(let l of parts){l.rect=leafRect(l,t);l.pivot.rotation.y=l.rect.a;l.pivot.updateMatrixWorld(true)}
  }
 }
 function step(){
  updateDoor()
  let b=[...walls,...leaves.map(l=>l.rect),...blocks(moving&&!travel?moving.o:null)]
  const key=k=>Number(heldKeys.has('Key'+k))
  walk(player,key('W')-key('S'),key('D')-key('A'),b,travel?1.57:2.46)
  if(travel)relocate()
 }
 function update(){
  look()
  if(pressed&&performance.now()-pressed.start>=400&&root(pressed.h.o)?.kind==='large'){
   begin(root(pressed.h.o));pressed=null
  }
  if(moving){
   const o=moving.o
   arms.update(o,camera.aspect,inspect,rx,ry,dist,player.bob)
   if(travel){relocate();return}
   hint.visible=false;approved=inspect?null:destination(o)
   preview.visible=!!approved
   if(approved){
    const {point,angle,parent}=approved
    let p=point.clone()
    if(parent)parent.node.localToWorld(p)
    preview.position.copy(p);preview.position.y+=.003
    preview.scale.set(o.w,.005,o.d);preview.rotation.y=angle+(root(parent)?.node.rotation.y||0)
   }
  }else{
   hot=focused()
   hint.visible=!!hot.o&&!hot.o.fixed&&hot.o.kind==='small'
   if(hint.visible){
    const o=hot.o;hint.box.setFromCenterAndSize(o.node.localToWorld(v(0,o.h*.5,0)),v(o.w,o.h,o.d))
    hint.material.color.set(0xffdf9e);hint.material.opacity=.32
   }
  }
 }
 const hold=e=>{
  if(e.code==='Escape'){cancel();return}
  if(e.code==='KeyE'&&!e.repeat&&!pressed){
   look();pressed={start:performance.now(),h:moving?{}:focused()}
  }
  if(moving&&!e.repeat&&(e.code==='KeyQ'||e.code==='KeyR'))rotation+=(e.code==='KeyQ'?1:-1)*(e.shiftKey?pi/2:pi/12)
  heldKeys.add(e.code);clock.key(e.code,e.repeat)
 }
 const release=e=>{
  heldKeys.delete(e.code)
  if(e.code==='KeyE'&&pressed){
   let {h,start}=pressed;pressed=null;look()
   if(!moving&&root(h.o)?.kind==='large'&&performance.now()-start>=400)begin(root(h.o))
   else dispatch(h)
  }
 }
 window.addEventListener('keydown',hold);window.addEventListener('keyup',release)
 canvas.oncontextmenu=e=>e.preventDefault()
 canvas.onmousedown=e=>{
  if(e.button===0){
   drag=true
   if(!locked)try{canvas.requestPointerLock?.()?.catch?.(()=>{})}catch{/* Se puede mirar arrastrando. */}
  }
  if(e.button===2&&moving&&!travel){inspect=true;rx=.11;ry=0}
 }
 window.onmouseup=e=>{if(e.button===0)drag=false;if(e.button===2)inspect=false}
 document.onpointerlockchange=()=>{
  if(locked&&!document.pointerLockElement){drag=false;heldKeys.clear();cancel()}
  locked=!!document.pointerLockElement
 }
 window.onblur=()=>{drag=false;heldKeys.clear();cancel()}
 window.onmousemove=e=>{
  if(inspect){rx+=e.movementY*.01;ry+=e.movementX*.01}
  else if(locked||drag){
   player.yaw-=e.movementX*.00245
   player.pitch=T.MathUtils.clamp(player.pitch-e.movementY*.00245,-1.53,1.53)
  }
 }
 canvas.onwheel=e=>{
  if(travel)travel.reach=T.MathUtils.clamp(travel.reach+Math.sign(e.deltaY)*.09,.63,3.25)
  else dist=T.MathUtils.clamp(dist+Math.sign(e.deltaY)*.039,-.075,.32)
 }
 return {player,step,update,arms,actuators,get moving(){return moving?.o},get hover(){return hot?.o?.id||hot?.door},begin,cancel,commit,destination,focused,look,dispatch,relocate}
}
