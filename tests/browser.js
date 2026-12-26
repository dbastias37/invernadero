import {chromium} from 'playwright'
import {writeFile,mkdir} from 'node:fs/promises'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const browser=await chromium.launch({executablePath:process.env.BROWSER||undefined,args:['--enable-unsafe-swiftshader','--no-sandbox','--disable-dev-shm-usage']})
const bench=process.argv.includes('--bench'),photos=process.argv.includes('--photos')
try{
 const page=await browser.newPage({viewport:bench?{width:1920,height:1080}:photos?{width:1440,height:810}:{width:540,height:320},offline:true})
 page.setDefaultTimeout(180000)
 const errors=[]
 page.on('pageerror',e=>{errors.push(e.message);console.error(e)})
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text());console.log(m.text().slice(0,260))})
 const open=async name=>page.goto(pathToFileURL(resolve('dist',name+'.html')).href+(name==='test'?'#recorrido':''))
 await open('test')
 await page.waitForFunction(()=>window.lab)
 await page.evaluate(()=>{lab.paused=true})
 if(bench){
  console.log(await page.evaluate(async()=>{
   const {clock,renderer,ctrl}=lab
   Object.assign(ctrl.player,{x:8.95,z:8.95,yaw:-.89,pitch:-.11})
   const gl=renderer.getContext(),info=gl.getExtension('WEBGL_debug_renderer_info')
   const frames=[],secs=[]
   clock.natural=8;clock.key('KeyT');clock.key('KeyY')
   const start=performance.now()
   let prev=start
   while(prev-start<60000){
    await new Promise(requestAnimationFrame)
    const now=performance.now()
    clock.step(Math.min(now-start,60000)/1000-(prev-start)/1000)
    lab.draw()
    gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4))
    frames.push(now-prev);prev=now
   }
   const sorted=frames.slice(1).sort((a,b)=>a-b)
   return {gpu:info?gl.getParameter(info.UNMASKED_RENDERER_WEBGL):'?',ancho:gl.drawingBufferWidth,alto:gl.drawingBufferHeight,
    frames:frames.length,real:(performance.now()-start)/1e3,fps:(frames.length-1)*1000/sorted.reduce((a,b)=>a+b,0),p95:sorted[Math.ceil(sorted.length*.95)-1],hour:clock.hour,natural:clock.natural}
  }))
 }else if(photos){
  await mkdir('capturas',{recursive:true})
  for(let [name,x,z,yaw,pitch,h] of [
   ['floreria',-4.53,3.2,-1.886,.038,16],['salon',1.21,4.88,-1.48,-.073,9],
   ['manana',9.57,8.94,-.855,-.138,9],['mediodia',9.57,8.94,-.855,-.138,13.5],
   ['tarde',9.57,8.94,-.855,-.138,18],['noche',9.57,8.94,-.855,-.138,22],
   ['balde',11.8,1.63,0,-.36,11],['aspersor',11.8,1.63,0,-.36,11],
   ['plato',10.48,6.06,1.55,-.47,11],['lavadero',11.53,5.39,3.22,-.47,13],
   ['manos',10.23,5.91,1.52,-.45,12],['vereda',-4.54,6.26,-1.29,.068,22]
  ]){
   const data=await page.evaluate(([name,x,z,yaw,pitch,h])=>{
    const {clock,ctrl,draw,renderer,objects}=lab
    ctrl.cancel();Object.assign(ctrl.player,{x,z,yaw,pitch});clock.preview=h
    const carried={manos:'vivero-0',balde:'balde',aspersor:'spray',plato:'plato'}[name]
    if(name==='plato'){
     ctrl.begin(objects.get('negra'))
     Object.assign(ctrl.player,{x:11.8,z:1.64,yaw:0,pitch:-.35})
     ctrl.update();ctrl.commit()
     if(ctrl.moving)throw new Error('No se pudo separar la maceta del plato')
     Object.assign(ctrl.player,{x,z,yaw,pitch})
    }
    if(carried)ctrl.begin(objects.get(carried))
    draw();return renderer.domElement.toDataURL('image/jpeg',.915).split(',')[1]
   },[name,x,z,yaw,pitch,h])
   await writeFile('capturas/'+name+'.jpg',Buffer.from(data,'base64'))
   console.log(name)
  }
 }else{
  console.log(await page.evaluate(async()=>{
   const {ctrl:c,objects,scene}=lab,p=c.player
   function check(ok,text){if(!ok)throw new Error(text+' @ '+JSON.stringify([p.x,p.z,c.hover,c.moving?.id]))}
   const key=(code,on=true,shiftKey=false)=>window.dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{code,shiftKey}))
   const tap=(code='KeyE',shift=false)=>{key(code,true,shift);key(code,false)}
   const wait=n=>{for(let i=0;i<n;i++)c.step();c.update()}
   const walk=(code,n)=>{key(code);wait(n);key(code,false);wait(30)}
   const aim=(x,y,z)=>{
    p.yaw=Math.atan2(p.x-x,p.z-z)
    p.pitch=Math.atan2(y-1.62,Math.hypot(x-p.x,z-p.z))
    scene.updateMatrixWorld(true);c.update()
   }
   const seek=(x,z)=>{p.x=x;p.z=z}
   const obj=id=>objects.get(id)
   const ids=[...objects.keys()].join()
   const m=(name,x=0,y=0,button=0)=>(name==='mousedown'?lab.renderer.domElement:window).dispatchEvent(
     new MouseEvent(name,{button,movementX:x,movementY:y}))
   const rotate=x=>{m('mousedown');m('mousemove',x,127);m('mouseup');c.update()}
   const {T,building}=lab
   const panes=()=>{
    for(const l of building.leaves){
     const glass=l.pivot.getObjectByName('Vidrio de la hoja')
     check(glass,'vidrio de '+l.door)
     const normal=new T.Vector3(0,0,1).transformDirection(glass.matrixWorld)
     check(Math.abs(normal.x*l.rect.cos-normal.z*l.rect.sin)>.99999,'normal alineada')
    }
   }
   panes()
   const plate=obj('plato')
   const origin=plate.node.localToWorld(new T.Vector3(0,.09,0))
   const solid=new T.Raycaster(origin,new T.Vector3(0,-1,0),0,.089)
   check(solid.intersectObjects(plate.node.children.filter(o=>o.isMesh&&!o.material.transparent)).length>0,'centro cerrado')
   const inclinacion=p.pitch,rumbo=p.yaw
   for(const o of objects.values()){
    if(o.kind!=='small')continue
    // En recorrido libre las bandejas de feria están reservadas hasta el despacho.
    // El agarre con carga se comprueba en tests/feria/navegador.js.
    if(o.type==='cosechera'){
     check(!o.node.visible&&!o.caja&&!o.shade,'bandeja sin entregar '+o.id)
     continue
    }
    // Las macetas de ampliación reservan su lugar hasta recibir el pedido.
    o.materializar?.()
    c.begin(o);c.update();c.arms.scene.updateMatrixWorld(true)
    const active=c.arms.hands.filter(h=>h.root.visible)
    check(active.length===(['martillo','pala','regadera','balde','aspersor'].includes(o.type)?1:2),'agarre '+o.id)
    for(const h of active)check(h.cuff.matrixWorld.elements.every(Number.isFinite),'muñeca '+o.id)
    // Reconstruir la vertical de cada pieza tal como se proyecta en el mundo
    // desde la cámara de manos. Incluye la maceta que viaja sobre el plato.
    const conjunto=o===plate?[o,obj('negra')]:[o]
    let frontal,arriba
    for(const pitch of [0,-.65,-1.15,-1.53,.65,1.53]){
     p.yaw=.79;p.pitch=pitch;c.update()
     const {eye,scene:carga}=c.arms
     carga.updateMatrixWorld(true);eye.updateMatrixWorld(true)
     const global=lab.camera.quaternion.clone().multiply(eye.quaternion.clone().invert())
     for(const pieza of conjunto){
      const normal=new T.Vector3(0,1,0).transformDirection(pieza.node.matrixWorld).applyQuaternion(global)
      if(['martillo','pala'].includes(pieza.type)){
       if(!pitch)arriba=normal
       check(normal.distanceTo(arriba)<1e-6,'ángulo de '+pieza.id)
      }else check(normal.y>.999999,'carga inclinada '+pieza.id+' a '+pitch)
     }
     const centro=new T.Vector3(0,o.h/2,0).applyMatrix4(o.node.matrixWorld).project(eye)
     if(!pitch)frontal=centro.y
     if(pitch===-.65)check(centro.y>frontal+.22&&Math.abs(centro.y)<1,'la vista debe cambiar al bajar la mirada '+o.id)
     for(const h of active){
      const union=new T.Vector3(0,-.5,0).applyMatrix4(h.brazo.matrixWorld)
      check(union.distanceTo(h.codo.getWorldPosition(new T.Vector3()))<.00001,'codo separado '+o.id)
     }
    }
    p.pitch=inclinacion;p.yaw=rumbo
    c.cancel()
   }
   const spray=obj('spray')
   c.begin(spray);c.update()
   check(c.arms.hands[1].root.visible&&!c.arms.hands[0].root.visible,'una mano en el aspersor')
   m('mousedown');wait(10);check(spray.trigger.rotation.z<-.17,'gatillo presionado')
   m('mouseup');wait(10);check(Math.abs(spray.trigger.rotation.z-.31)<1e-6,'retorno del gatillo')
   tap('KeyR');rotate(69);check(c.angle<-.59&&spray.trigger.rotation.z===.31,'girar sin pulverizar')
   tap('Escape');check(!c.moving&&!c.turning,'cancelar giro')
   seek(11.8,1.68);aim(11.8,1.235,.65)
   c.begin(spray);c.update()
   check(c.destination(spray)?.parent===obj('repisa-fondo'),'apoyo en balda')
   tap('KeyR');rotate(67)
   check(!c.inHand&&spray.node.parent===scene&&spray.node.position.y===1.235,'girar sobre apoyo')
   tap('KeyR');c.update()
   check(c.inHand&&spray.node.parent===c.arms.spin,'volver a mano')
   c.cancel()
   const sink=obj('agua')
   c.begin(sink);sink.node.position.z=8.54;c.commit()
   check(c.moving===sink&&!sink.fixed,'rechazar instalación sin acceso')
   c.cancel();check(!sink.fixed,'cancelar conserva instalación')
   seek(.45,4.45);p.yaw=-Math.PI/2;c.dispatch({door:'calle'});wait(12);panes();wait(25);panes()
   check(c.actuators.calle.t===1&&p.x===.45,'hoja no empuja')
   seek(0,4.45);c.dispatch({door:'calle'});wait(40)
   check(c.actuators.calle.t>0&&c.actuators.calle.t<1&&p.x===0,'detener el cierre ante el jugador')
   walk('KeyW',26);check(p.x>.8,'salida del vano')
   check(!c.actuators.calle.t,'cerrar al quedar libre el paso')
   console.log('Vidrios, plato, gatillo, modo de giro y cuerpo OK')
   // La misma cámara y hora permiten comprobar que la sombra acompaña a la maceta.
   const sh=obj('vivero-2')
   const natural=lab.clock.natural
   lab.clock.preview=13.5
   seek(10.47,6.36);aim(9.415,.89,6.31)
   const snap=()=>{lab.draw();return lab.renderer.domElement.toDataURL('image/png')}
   let initial=snap()
   sh.node.position.z-=.064
   check(snap()!==initial,'cambio de imagen con sol detenido')
   sh.node.position.z+=.064
   check(snap()===initial,'retorno sin sombra residual')
   lab.clock.preview=null
   Object.assign(p,{x:-3.12,z:4.8,yaw:-Math.PI/2,pitch:.074})
   c.update();check(c.hover==='calle','entrada')
   tap();wait(40);check(c.actuators.calle.t===1,'doble hoja')
   walk('KeyW',188);check(p.x>4.4,'cruzar salón')
   walk('KeyD',92);check(p.z>8.45,'girar al paso lateral')
   walk('KeyW',60);check(c.hover==='servicio','servicio')
   tap();wait(40);walk('KeyW',80);check(p.x>10,'cruzar invernadero')
   console.log('Recorrido OK')
   // La mira y el agarre deben partir de la misma altura que la cámara.
   const maceta=obj('vivero-3'),borde=maceta.node.localToWorld(new T.Vector3(0,.075,0))
   seek(10.26,borde.z);tap('KeyC');wait(24)
   lab.mundo.ctx.mirar(borde.x,borde.y,borde.z);c.update()
   check(Math.abs(lab.camera.position.y-1.02)<.001&&c.hover===maceta.id,'apuntar agachado')
   tap();check(c.moving===maceta,'tomar maceta agachado')
   tap('KeyC');wait(24)
   check(c.moving===maceta&&Math.abs(lab.camera.position.y-1.62)<.001,'levantarse con la maceta')
   c.cancel()
   for(let i=0;i<4;i++){
    const pot=obj('vivero-'+i)
    const pt=pot.node.getWorldPosition(pot.node.position.clone())
    seek(10.26,pt.z);aim(pt.x,.921,pt.z)
    if(i<2){seek(8.739,pt.z);aim(pt.x,.921,pt.z)}
    check(c.hover===pot.id,'elegir '+pot.id)
    tap();check(c.moving===pot,'levantar')
    if(!i){
     const canvas=lab.renderer.domElement
     canvas.dispatchEvent(new MouseEvent('mousedown',{button:2}))
     window.dispatchEvent(new MouseEvent('mousemove',{movementY:300}))
     c.update()
     check(c.arms.spin.rotation.x>3,'girar al fondo')
     window.dispatchEvent(new MouseEvent('mouseup',{button:2}))
     c.update();check(c.arms.spin.rotation.x===0,'volver a sujeción')
    }
    const x=11.41+i*.269
    seek(x,2.26);aim(x,i===3?1.234:.72,.791)
    check(c.destination(pot)?.level===(i===3?2:1),'apuntar altura '+i)
    tap();check(pot.parent===obj('repisa-fondo'),'soltar')
   }
   console.log('Tres macetas en la balda central y una arriba')
   const shelf=obj('repisa-fondo'),pot=obj('vivero-0'),pos=shelf.node.position.clone()
   const saved=pot.node.position.clone()
   for(let i=0;i<2;i++){
    seek(11.8,2.28);aim(11.8,.7,.932)
    key('KeyE');await new Promise(r=>setTimeout(r,430));c.update();key('KeyE',false)
    check(c.moving===shelf,'mantener E en repisa con carga')
    if(!i){
     tap('KeyR');rotate(360)
     check(c.blocked&&Math.abs(c.angle)<.4,'barrido delante del cristal')
     rotate(-18);check(!c.blocked,'retroceder desde tope')
     tap('Escape');c.begin(shelf)
    }
    walk('KeyS',30);tap('KeyR');c.update()
    const frozen=JSON.stringify([p,shelf.node.position])
    walk('KeyW',13);m('mousemove',124,245)
    check(c.turning&&c.moving===shelf&&c.angle===0&&JSON.stringify([p,shelf.node.position])===frozen,'congelar cámara y posición')
    rotate(180);check(Math.abs(c.angle+Math.PI/2)<1e-6&&JSON.stringify([p,shelf.node.position])===frozen,'rotación con arrastre horizontal')
    tap('KeyE');c.update()
    check(!c.turning&&c.moving===shelf,'E fija el ángulo sin soltar')
    check(shelf.node.position.z>1.27,'arrastrar')
    check(Math.abs(shelf.node.rotation.y)>1.5,'girar')
    tap(i===0?'Escape':'KeyE')
    check(!c.moving,'soltar mueble')
    check(shelf.node.position.equals(pos)===(i===0),'cancelar / confirmar')
    check(pot.node.position.equals(saved)&&pot.parent===shelf,'carga local')
   }
   check(ids===[...objects.keys()].join(),'conservar ID')
   check(obj('negra').parent===obj('plato'),'plato')
   c.begin(obj('plato'));check(obj('negra').node.parent===obj('plato').node,'plato con carga');c.cancel()
   seek(10.18,5.6);aim(9.3,.8,6.1);c.begin(pot)
   seek(10.18,8.6);aim(0,1.62,8.6)
   walk('KeyW',139);walk('KeyD',92);walk('KeyW',171)
   check(p.x<0&&c.moving===pot,'volver con maceta')
   c.cancel()
   const regreso=p.x
   // La carga en curso y la que acaba de soltarse dejan salir al jugador.
   const bed=obj('cajon-01')
   const before=bed.node.position.clone()
   seek(before.x,before.z)
   c.begin(bed);c.cancel();walk('KeyW',42)
   check(p.x<before.x-1.45,'salir sin que el cajón arrastre ni aprisione')
   seek(11.7,5.87);aim(11.7,.8,7.15)
   check(c.hover==='agua','apuntar pileta')
   key('KeyE');await new Promise(r=>setTimeout(r,430));c.update();key('KeyE',false)
   check(c.moving===sink,'mover lavadero')
   walk('KeyA',34);tap('KeyR');rotate(-36);tap('KeyR');tap()
   check(sink.fixed&&!c.moving&&sink.node.position.x>12.4,'instalar una vez')
   c.begin(sink);check(!c.moving,'inmovilizar toma')
   return {objetos:objects.size,puertas:c.actuators,regreso}
  }))
  await page.reload()
  await page.waitForFunction(()=>window.lab)
  assert.equal(await page.evaluate(()=>{
   const o=lab.objects.get('agua')
   return o.fixed&&o.node.position.x>12.4&&Math.abs(o.node.rotation.y-Math.PI*1.1)<1e-6&&
    o.llave.parent===o.node&&o.llave.rotation.y===0&&lab.objects.get('vivero-0').parent.id==='repisa-fondo'
  }),true)
  console.log('Instalación de agua y carga después de reabrir OK')
  console.log(await page.evaluate(()=>{
   localStorage.clear()
   return 'Prueba local terminada'
  }))
  await open('Invernadero')
  await page.waitForFunction(()=>document.querySelector('canvas')?.width===540)
  await page.mouse.click(215,135)
  await page.keyboard.press('e')
  await page.waitForTimeout(450)
  assert.equal(await page.evaluate(()=>!!window.lab),false)
 }
 assert.deepEqual(errors,[])
}finally{await browser.close()}
