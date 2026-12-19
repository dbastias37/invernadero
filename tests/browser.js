import {chromium} from 'playwright'
import {writeFile,mkdir} from 'node:fs/promises'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const browser=await chromium.launch({executablePath:process.env.BROWSER||undefined,args:['--enable-unsafe-swiftshader','--no-sandbox','--disable-dev-shm-usage']})
const bench=process.argv.includes('--bench'),photos=process.argv.includes('--photos')
try{
 const page=await browser.newPage({viewport:bench?{width:1920,height:1080}:photos?{width:1440,height:810}:{width:540,height:320},offline:true})
 const errors=[]
 page.on('pageerror',e=>{errors.push(e.message);console.error(e)})
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text());console.log(m.text().slice(0,260))})
 const open=async name=>page.goto(pathToFileURL(resolve('dist',name+'.html')).href)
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
   ['manos',10.23,5.91,1.52,-.45,12],['vereda',-4.54,6.26,-1.29,.068,22]
  ]){
   const data=await page.evaluate(([name,x,z,yaw,pitch,h])=>{
    const {clock,ctrl,draw,renderer,objects}=lab
    ctrl.cancel();Object.assign(ctrl.player,{x,z,yaw,pitch});clock.preview=h
    if(name==='manos')ctrl.begin(objects.get('vivero-0'))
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
    walk('KeyS',30);tap('KeyR',true);c.update()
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
   return {objetos:objects.size,puertas:c.actuators,regreso:p.x}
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
