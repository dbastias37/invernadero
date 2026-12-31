import {traducir} from './idioma/texto.js'
import {esCaja,alturaGrupo} from './feria/pilas.js'
import {T,v,pi} from './art.js'
import {walls,dt,rect,slide,sweep,footprint,conAnexo,huellaMueble,despejarVisita,touches,walk,leafRect,validGround,connected,fits,makePlayer,alturaOjos,avanzarPostura} from './physics.js'
import {handsLayer,triggerAngle,furnitureHands} from './grip.js'
import {installation} from './site.js'
export function controls(canvas,scene,camera,building,objects,clock){
 const note=document.createElement('output')
 note.style.cssText='position:fixed;bottom:4%;left:50%;transform:translateX(-50%);background:#17372fea;color:#fff5dc;padding:.55em 1.1em;border:1px solid #f3d2a360;border-radius:1.4em;text-align:center;pointer-events:none;max-width:90vw;width:max-content;font:500 clamp(13px,1.14vw,19px) DMInvernadero,Arial,sans-serif'
 document.body.append(note)
 function tell(text=''){
  if(note.textContent!==traducir(text))note.textContent=text
  note.hidden=!text
 }
 tell()
 const player=makePlayer(),heldKeys=new Set(),arms=handsLayer(),ray=new T.Raycaster(),center=new T.Vector2()
 const {leaves,g}=building,actuators={}
 for(let l of leaves){actuators[l.door]={t:0,target:0};l.rect=leafRect(l,0);l.pivot.userData.door=l.door}
 const brace=furnitureHands(scene)
 const {sink,save,seleccionar}=installation(objects,scene)
 const ajustes={sensibilidad:1,teclas:{},campana:false}
 const codigo=e=>ajustes.teclas[e.code]||e.code
 const all=[...objects.values()]
 for(let o of all)o.node.userData.part=o.id
 const accesorios=new Map()
 function registrarAccesorio(o){
  accesorios.set(o.id,o);all.push(o);o.node.userData.part=o.id
  return ()=>{
   const i=all.indexOf(o)
   if(i>=0)all.splice(i,1)
   if(accesorios.get(o.id)===o)accesorios.delete(o.id)
  }
 }
 const activo=o=>(!o.mascota||ajustes.amiga?.grupo.visible)&&!o.prologoInactivo&&o.node.visible&&(!o.parent||activo(o.parent))
 const visible=n=>!n||n.visible&&visible(n.parent)
 const primero=hits=>hits.find(h=>visible(h.object))
 const kids=o=>all.filter(p=>p.parent===o&&activo(p))
 const size=o=>Math.max(o.h,o.alturaCarga||0,o.alturaCultivo||0,o.cultivo?.altura||0,...kids(o).map(p=>p.node.position.y+size(p)))
 const root=o=>o?.parent?root(o.parent):o
 const blocks=except=>all.filter(o=>!o.parent&&activo(o)&&o!==except).map(huellaMueble)
 const sinAmiga=b=>!ajustes.amiga?.ocupaMueble?.(b)
 const solidForMove=o=>[...blocks(o),...leaves.map(l=>l.rect)]
 const arch=[g,...leaves.map(l=>l.pivot)]
 let moving=null,inspect=false,rx=0,ry=0,dist=0,rotation=0,pressed=null,hot=null,approved=null
 let turning=false,pivot=null,blocked=false,trigger=0,squeezing=false,drag=false,locked=false,travel=null
 const hint=new T.Box3Helper(new T.Box3(),0xffd599);scene.add(hint);hint.visible=false
 hint.material.transparent=true;hint.material.opacity=.48
 const preview=new T.Mesh(new T.BoxGeometry(1,1,1),new T.MeshBasicMaterial({color:0xd3e9b0,transparent:true,opacity:.29,depthWrite:false}))
 scene.add(preview);preview.visible=false
 const footprintEdge=new T.LineSegments(new T.EdgesGeometry(preview.geometry),new T.LineBasicMaterial({color:0xe6f5cc}))
 preview.add(footprintEdge)
 function alternarPostura(){
  if(enMeson||ajustes.escalando)return
  player.agachado=!player.agachado
  if(ajustes.quieto)player.flexion=Number(player.agachado)
 }
 function look(){
  despejarVisita(player,solidForMove)
  camera.position.set(player.x+Math.cos(player.yaw)*player.side,alturaOjos(player,ajustes.elevacion),player.z-Math.sin(player.yaw)*player.side)
  camera.rotation.set(player.pitch,player.yaw,0,'YXZ');camera.updateMatrixWorld()
  ray.setFromCamera(center,camera);ray.far=3.48
 }
 function pick(rayVista=ray){
  let pool=[...arch,...(ajustes.colgantes?[ajustes.colgantes]:[]),...all.filter(o=>!o.parent&&activo(o)&&o!==moving?.o).map(o=>o.node)]
  const hit=primero(rayVista.intersectObjects(pool,true))
  // Una tolerancia de 9 mm evita perder la mirada en la junta entre batientes.
  for(let l of leaves){
   if(actuators[l.door].t!==0||Math.abs(rayVista.ray.direction.x)<1e-6)continue
   const t=(l.x-camera.position.x)/rayVista.ray.direction.x
   if(t<0||t>Math.min(rayVista.far,hit?.distance??Infinity))continue
   const p=rayVista.ray.at(t,v())
   if(p.y>=0&&p.y<2.4&&Math.abs(p.z-l.z-l.w*l.s/2)<l.w/2+.009)return {door:l.door}
  }
  if(!hit)return {}
  for(let n=hit.object;n;n=n.parent){
   if(n.userData.door)return {door:n.userData.door,hit}
   if(n.userData.part){
    const id=n.userData.part,o=objects.get(id)||accesorios.get(id)
    return {o:o?.parteEn?.(hit)??o,hit}
   }
  }
  return {hit}
 }
 function focused(){
  const h=pick()
  if(h.door)return h
  let best=1.1,found=null
  // Ponderación angular de Q-Express, con segunda prueba de visibilidad hasta el centro.
  if(!h.o||h.o.kind==='large')for(const o of all){
   if(o.enConsulta||!activo(o)||o.kind==='large'||o===moving?.o)continue
   const p=o.node.localToWorld(v(0,o.h*.5,0)),a=p.clone().sub(camera.position),d=a.length(),proj=a.dot(ray.ray.direction)
   if(d>2.7||proj<.45*d)continue
   const off=Math.sqrt(Math.max(0,d*d-proj*proj)),tol=Math.min(o.w,o.d)*.5+.044*d,score=off/tol+d*.052
   if(off>tol||score>=best)continue
   const check=new T.Raycaster(camera.position,a.normalize(),0,d)
   const first=primero(check.intersectObjects([...arch,...all.filter(t=>!t.parent&&activo(t)).map(t=>t.node)],true))
   let n=first?.object
   while(n&&!n.userData.part)n=n.parent
   if(!first||n?.userData.part===o.id){best=score;found=o}
  }
  return found?{o:found}:h
 }
 function clear(){
  if(esCaja(moving?.o))delete moving.o.alturaPila
  if(moving?.o.trigger)moving.o.trigger.rotation.z=triggerAngle(0)
  turning=false;pivot=null;blocked=false;drag=false;trigger=0;squeezing=false
  tell();brace.hide();moving=null;approved=null;preview.visible=false;inspect=false;pressed=null;travel=null;hint.visible=false
 }
 function cancel(){
  if(moving){
   const {o,parent,level,position,angle}=moving
   ;(parent?.node||o.origen||scene).add(o.node);o.parent=parent;o.level=level
   o.node.position.copy(position);o.node.rotation.set(moving.pitch,angle,0);if(o.shade)o.shade.visible=true
   o.node.updateWorldMatrix(true,true)
  }
  clear()
 }
 function begin(o){
  if(!o||o.enConsulta||o.fixed||moving||ajustes.amiga?.despejar(o))return
  arms.reset()
  moving={o,parent:o.parent,position:o.node.position.clone(),angle:o.node.rotation.y,pitch:o.node.rotation.x,level:o.level}
  dist=rx=ry=0;rotation=o.node.rotation.y
  if(esCaja(o)&&ajustes.feria){
   const grupo=ajustes.feria.grupo(o)
   o.alturaPila=grupo.length>1?alturaGrupo(grupo):o.h
   for(let p=o.parent;esCaja(p);p=p.parent)rotation+=p.node.rotation.y
  }
  if(o.kind==='large'){
   const a=footprint(o),f=ray.ray.direction.clone();f.y=0;f.normalize()
   travel={reach:Math.hypot(a.x-player.x,a.z-player.z),bias:Math.atan2(a.z-player.z,a.x-player.x)-Math.atan2(f.z,f.x)}
  }else{
   arms.spin.add(o.node);o.parent=null;o.node.position.set(0,-o.h*.5,0);o.node.rotation.set(0,0,0);if(o.shade)o.shade.visible=false
  }
 }
 function commit(){
  if(!moving||inspect||turning)return
  const o=moving.o
  if(travel){
   const b=huellaMueble(o),water=o.once?b:footprint(sink)
   if(!sinAmiga(b)||!validGround(b,blocks(o),player,water)||!connected(blocks(),player,water)){
    blocked=true;return
   }
   if(o.once)o.fixed=true
  }else{
   const a=destination(o)
   if(!a)return
   if(ajustes.amiga){
    const world=a.point.clone()
    if(a.parent)a.parent.node.localToWorld(world)
    if(ajustes.amiga.reservado(world,Math.hypot(o.w,o.d)/2))return
   }
   if(!a.parent&&!a.exterior&&!connected([...blocks(o),rect(a.point.x,a.point.z,o.w,o.d,a.angle)],player,footprint(sink)))return
   if(ajustes.feria&&!ajustes.feria.confirmar(o,moving,a))return
   ;(a.parent?.node||o.origen||scene).add(o.node);o.parent=a.parent;o.level=a.level
   o.node.position.copy(a.point);o.node.rotation.set(a.pitch||0,a.angle,0);if(o.shade)o.shade.visible=true
  }
  o.node.updateWorldMatrix(true,true);clear();save();o.colocado?.()
 }
 function destination(o){
  const h=pick()
  if(h.o&&o.admiteApoyo&&!o.admiteApoyo(h.o))return null
  const especial=o.mascota?undefined:ajustes.feria?.especial(o,h,ray.ray)
  if(especial!==undefined)return especial
  if(h.door||!h.hit)return null
  let parent=h.o
  if(!parent){
   if(h.hit.point.y>.035)return null
   const punto=o.id==='balde'&&ajustes.centrarBalde?ajustes.centrarBalde(h.hit.point):h.hit.point
   let b=rect(punto.x,punto.z,o.w,o.d,rotation)
   if(!validGround(b,blocks(o),player,footprint(sink)))return null
   return {point:v(b.x,0,b.z),angle:rotation,level:0,parent:null}
  }
  if(o.mascota&&(parent.kind!=='large'||parent.puesto))return null
  if(!parent.shelves.length||parent.sembrado||(o.sembrado||o.cultivo)&&parent.pot==='greda')return null
  let q=parent.node.worldToLocal(h.hit.point.clone())
  const level=parent.shelves.reduce((j,s,i)=>Math.abs(s.y-q.y)<Math.abs(parent.shelves[j].y-q.y)?i:j,0)
  const base=parent.shelves[level]
  if(o.mascota&&(base.mode||base.clear<.4))return null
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
 function canTurnAt(o,a){
  if(!pivot)return true
  if(pivot.parent?.puesto||esCaja(pivot.parent))return false
  const {point:p,parent,level}=pivot
  const b=rect(p.x,p.z,o.w,o.d,a)
  if(pivot.exterior)return ajustes.feria.libreEnVereda(o,b)
  if(!parent)return validGround(b,blocks(o),player,footprint(sink))
  return fits(o,parent.shelves[level],b,kids(parent).filter(k=>k.level===level).map(footprint),size(o))
 }
 function toggleRotation(){
  turning=!turning
  heldKeys.clear();pressed=null;drag=false;inspect=false;squeezing=false;trigger=0;blocked=false
  if(moving.o.trigger)moving.o.trigger.rotation.z=triggerAngle(0)
  const o=moving.o
  if(!turning&&pivot){
   arms.spin.add(o.node);o.node.position.set(0,-o.h*.5,0);o.node.rotation.set(0,0,0)
   if(o.shade)o.shade.visible=false
  }
  if(!turning&&travel){
   // Al destrabar un giro junto al muro, volver a sujetar donde quedó la pieza.
   const a=footprint(o)
   travel.reach=Math.hypot(a.x-player.x,a.z-player.z)
   travel.bias=Math.atan2(a.z-player.z,a.x-player.x)+player.yaw+pi/2
  }
  pivot=turning&&!travel?destination(o):null
  // Una pila encajada toma el giro de la base. No desplazarla al girar en la mano.
  if(pivot?.apiladas)pivot=null
  if(pivot){
   // Mostrar la misma pieza en su apoyo real mientras gira, sin duplicarla.
   scene.add(o.node);if(o.shade)o.shade.visible=true
   o.node.position.copy(pivot.point)
   if(pivot.parent)pivot.parent.node.localToWorld(o.node.position)
   o.node.rotation.set(pivot.pitch||0,worldAngle(pivot),0,'YXZ')
  }
 }
 function worldAngle(a){
  let value=a.angle
  for(let p=a.parent;p;p=p.parent)value+=p.node.rotation.y
  return value
 }
 function rotate(dx){
  if(!dx)return
  const o=moving.o,others=solidForMove(o),pos=o.node.position
  const delta=-T.MathUtils.clamp(dx,-1440,1440)*pi/360
  const alcance=o.d/2+(o.moduloLavado?.visible ? .58 : 0)
  const next=sweep(rotation,delta,Math.hypot(o.w/2,alcance),a=>{
   if(!travel)return canTurnAt(o,a)
   const b=conAnexo(o,rect(pos.x,pos.z,o.w,o.d,a))
   return sinAmiga(b)&&validGround(b,others,player,null,true)
  })
  blocked=Math.abs(rotation+delta-next)>1e-7
  rotation=next
  if(travel){o.node.rotation.y=rotation;o.node.updateMatrixWorld(true)}
  if(pivot){pivot.angle=rotation;o.node.rotation.y=worldAngle(pivot)}
 }
 function relocate(){
  if(turning)return
  const o=moving.o,t=-player.yaw-pi/2+travel.bias
  const x=player.x+Math.cos(t)*travel.reach,z=player.z+Math.sin(t)*travel.reach
  const a=footprint(o),others=solidForMove(o)
  if(Math.hypot(a.x-x,a.z-z)<1e-7)return
  const result=slide(a,x,z,b=>{
   const huella=conAnexo(o,b)
   return sinAmiga(huella)&&validGround(huella,others,player,null,true)
  })
  o.node.position.set(result.x,0,result.z);o.node.updateMatrixWorld(true)
  blocked=false
 }
 function drawPlacement(o){
  const b=huellaMueble(o)
  const valid=sinAmiga(b)&&validGround(b,blocks(o),player,o.once?b:footprint(sink))
  preview.visible=true;preview.position.set(b.x,.006,b.z)
  preview.scale.set(b.w,.009,b.d);preview.rotation.set(0,b.a,0)
  tint(blocked||!valid)
  if(!turning){
   if(!valid||blocked)tell(o.once?'Deja libre el frente del lavadero y los accesos del invernadero':'Deja espacio para pasar y acceder a la toma de agua')
   else if(o.once)tell('E   Instalar aquí de forma permanente     ·     R   Girar     ·     Esc   Cancelar')
   else tell()
  }
 }
 function tint(error){
  preview.material.opacity=.29
  footprintEdge.material.color.set(error?0xff744b:turning?0xffda80:0xe6f5cc)
  preview.material.color.set(error?0xf05a38:turning?0xffbb53:0xd3e9b0)
 }
 function dispatch(h){
  if(turning)return
  if(moving){
   const door=!travel&&pick().door
   if(door){toggleDoor(door);return}
   return commit()
  }
  if(h?.door){toggleDoor(h.door)}
  else if(h?.o?.kind==='small')begin(h.o)
 }
 function cerrarEntrada(){
  const d=actuators.calle
  d.target=d.t=0;d.direction=1
  for(const l of leaves)if(l.door==='calle'){
   l.rect=leafRect(l,0);l.pivot.rotation.y=0;l.pivot.updateMatrixWorld(true)
  }
 }
 function toggleDoor(id){
  const d=actuators[id]
  if(d.t===0&&d.target===0){
   const l=leaves.find(l=>l.door===id)
   d.direction=player.x<=l.x||id==='calle'&&ajustes.esperaAmiga?1:-1
  }
  d.target=1-d.target
 }
 function doorShape(l,t,direction){
  const base=leafRect(l,t),a=base.a*(direction||1)
  return rect(l.x+Math.sin(a)*l.s*l.w/2,l.z+Math.cos(a)*l.s*l.w/2,.26,l.w,a)
 }
 function updateDoor(){
  for(const [id,d] of Object.entries(actuators)){
   if(d.t===d.target)continue
   const parts=leaves.filter(l=>l.door===id)
   const next=d.t+Math.sign(d.target-d.t)*Math.min(2.1*dt,Math.abs(d.target-d.t))
   const n=Math.max(1,Math.ceil(Math.abs(next-d.t)*2.36*Math.max(...parts.map(l=>l.w))/.005))
   const initial=d.t
   for(let i=1;i<=n;i++){
    const t=initial+(next-initial)*i/n
    const shapes=parts.map(l=>doorShape(l,t,d.direction))
    if(shapes.some(b=>touches(b,player.x,player.z,.252)))break
    d.t=t
    for(let j=0;j<parts.length;j++){
     const l=parts[j];l.rect=shapes[j];l.pivot.rotation.y=l.rect.a;l.pivot.updateMatrixWorld(true)
    }
   }
  }
 }
 function step(){
  if(!ajustes.escalando)avanzarPostura(player)
  if(turning)return
  updateDoor()
  if(ajustes.escalando)return
  trigger=T.MathUtils.clamp(trigger+(squeezing?10:-8)*dt,0,1)
  // Las hojas son sólidas incluso durante la apertura y el cierre.
  const doorBlocks=leaves.map(l=>doorShape(l,actuators[l.door].t,actuators[l.door].direction))
  let b=[...walls,...doorBlocks,...[...(ajustes.reparto?.()||[]),...blocks(moving?.o)].filter(a=>!touches(a,player.x,player.z))]
  const key=k=>Number(heldKeys.has('Key'+k))
  const antes=player.x
  walk(player,key('W')-key('S'),key('D')-key('A'),b,travel?1.57:(heldKeys.has('ShiftLeft')||heldKeys.has('ShiftRight'))?(moving?3.52:4.62):2.46)
  if(antes<0&&player.x>=0&&ajustes.feria&&!ajustes.feria.permitirEntrada())player.x=antes
  if(travel)relocate()
 }
 const muebleAlMantener=h=>(ajustes.tactil?h.o:root(h.o))?.kind==='large'
 function update(){
  look()
  if(pressed&&performance.now()-pressed.start>=400&&muebleAlMantener(pressed.h)){
   begin(root(pressed.h.o));pressed=null
  }
  if(moving){
   const o=moving.o
   hint.visible=false
   if(turning&&!ajustes.tactil&&!ajustes.giroGuiado)tell((blocked?'Sin espacio en esa dirección     ·     ':'')+'Arrastra para girar     ·     E   Fijar ángulo')
   else tell()
   if(travel){
    relocate();drawPlacement(o)
    if(turning)brace.hide()
    else brace.update(o,camera)
    return
   }
   if(!pivot)arms.update(o,camera.aspect,inspect,rx,ry,dist,player.bob,trigger,turning,rotation,camera.rotation.x)
   approved=inspect?null:turning?pivot:destination(o)
   tint(blocked)
   preview.visible=!!approved
   if(approved){
    const {point,parent}=approved
    let p=point.clone()
    if(parent)parent.node.localToWorld(p)
    const volumen=!turning&&(approved.apiladas||o.alturaPila>o.h)
    const alto=volumen?o.alturaPila:.005
    preview.position.copy(p);preview.position.y+=alto/2+.0005
    preview.scale.set(o.w,alto,o.d);preview.rotation.set(approved.pitch||0,worldAngle(approved),0,'YXZ')
    if(volumen){
     preview.material.opacity=.14
     preview.material.color.set(0x83edba)
     footprintEdge.material.color.set(0xa4ffce)
    }
   }
  }else{
   if(ajustes.foto){hot=null;hint.visible=false;return}
   hot=focused()
   hint.visible=!!hot.o&&!hot.o.fixed&&hot.o.kind==='small'
   if(hint.visible){
    const o=hot.o,alto=esCaja(o)&&ajustes.feria?o.h*ajustes.feria.grupo(o).length:o.h
    hint.box.setFromCenterAndSize(o.node.localToWorld(v(0,alto*.5,0)),v(o.w,alto,o.d))
    if(esCaja(o))o.node.getWorldQuaternion(hint.quaternion)
    else hint.quaternion.identity()
    hint.material.color.set(0xffdf9e);hint.material.opacity=.32
   }
  }
 }
 let enMeson=false,devuelto=false
 function suspender(valor){
  enMeson=valor
  if(valor)hint.visible=false
  heldKeys.clear();drag=false;inspect=false;pressed=null;squeezing=false;trigger=0
  if(moving?.o.trigger)moving.o.trigger.rotation.z=triggerAngle(0)
  tell()
 }
 const hold=e=>{
  if(enMeson)return
  if(codigo(e)==='Escape')return
  if(codigo(e)==='KeyC'){
   if(e.ctrlKey||e.metaKey||e.altKey||e.isComposing||e.target?.closest?.('input,textarea,select,[contenteditable]'))return
   e.preventDefault()
   if(!e.repeat)alternarPostura()
   return
  }
  if(turning&&codigo(e)==='KeyE'){
   // El mando y el panel táctil envían E directamente a window. Evitar
   // que la misma pulsación también confirme el apoyo al terminar el giro.
   e.preventDefault();e.stopImmediatePropagation()
   if(!e.repeat)toggleRotation()
   return
  }
  if(moving&&codigo(e)==='KeyR'){if(!e.repeat&&(!turning||!ajustes.campana))toggleRotation();return}
  if(turning)return
  if(codigo(e)==='KeyE'&&!e.repeat&&!pressed){
   look();pressed={start:performance.now(),h:moving?{}:focused()}
  }
  heldKeys.add(codigo(e));if(!ajustes.campana)clock.key(codigo(e),e.repeat)
 }
 const release=e=>{
  if(enMeson)return
  heldKeys.delete(codigo(e))
  if(codigo(e)==='KeyE'&&pressed){
   let {h,start}=pressed;pressed=null;look()
   if(!moving&&muebleAlMantener(h)&&performance.now()-start>=400)begin(root(h.o))
   else dispatch(h)
  }
 }
 window.addEventListener('keydown',hold);window.addEventListener('keyup',release)
 canvas.oncontextmenu=e=>e.preventDefault()
 canvas.onmousedown=e=>{if(enMeson)return;
  if(turning){if(e.button===0)drag=true;return}
  if(e.button===0&&moving?.o.trigger&&!inspect){squeezing=true;drag=!locked;return}
  if(e.button===0)drag=true
  if(e.button===2&&moving&&!travel){inspect=true;squeezing=false;rx=.11;ry=0}
 }
 window.onmouseup=e=>{if(enMeson)return;if(e.button===0){drag=false;squeezing=false}if(e.button===2)inspect=false}
 document.onpointerlockchange=()=>{
  devuelto=!!moving
  if(!enMeson&&locked&&!document.pointerLockElement){drag=false;heldKeys.clear();cancel()}
  locked=!!document.pointerLockElement
 }
 window.onblur=()=>{if(enMeson)return;drag=false;heldKeys.clear();cancel()}
 window.onmousemove=e=>{if(enMeson||ajustes.gestoFijo||ajustes.sellando)return;
  if(turning){if(drag)rotate(e.movementX);return}
  if(inspect){rx+=e.movementY*.01;ry+=e.movementX*.01}
  else if(locked||drag){
   player.yaw-=e.movementX*.00245*ajustes.sensibilidad
   player.pitch=T.MathUtils.clamp(player.pitch-e.movementY*.00245*ajustes.sensibilidad,-1.53,1.53)
  }
 }
 canvas.onwheel=e=>ajustarDistancia(e.deltaY)
 function ajustarDistancia(delta){
  if(turning||enMeson)return
  if(travel)travel.reach=T.MathUtils.clamp(travel.reach+Math.sign(delta)*.09,.63,3.25)
  else dist=T.MathUtils.clamp(dist+Math.sign(delta)*.039,-.075,.32)
 }
 return {cerrarEntrada,alternarPostura,ajustarDistancia,obstaculos:blocks,registrarAccesorio,get devuelto(){return devuelto},get corriendo(){return !travel&&(heldKeys.has('ShiftLeft')||heldKeys.has('ShiftRight'))},pick,consumirE(){pressed=null},guardarDistribucion:()=>moving?false:save(),suspender,seleccionar,ajustes,player,step,update,arms,actuators,get examinando(){return inspect},get inHand(){return moving?.o.kind==='small'&&!pivot},get turning(){return turning},get angle(){return rotation},get blocked(){return blocked},get moving(){return moving?.o},get hover(){return hot?.o?.id||hot?.door},begin,cancel,commit,destination,focused,look,dispatch,relocate}
}
