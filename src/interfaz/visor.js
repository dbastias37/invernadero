import * as T from 'three'
import {box,contact,group,wood,cyl} from '../art.js'

// Un contexto para todas las vistas, incluso la foto de uso del catálogo.
export function estudio(arte){
  let renderer,token=0,frame=0,vistas=[]
  function limpiar(){
    token++;cancelAnimationFrame(frame)
    for(const v of vistas)v.destruir()
    vistas=[]
  }
  async function ver(canvas,dato,{foto=false,planta,quieto=false,detalle=false}={}){
    if(!canvas)return
    const actual=token
    const scene=new T.Scene(),camera=new T.PerspectiveCamera(33,1,.005,100)
    const marco=group(scene),g=group(marco),actor=dato.sku==='persona'
    async function poner(d,grupo){
      const v=await arte.instanciar(d)
      if(actual!==token){v.destruir();return}
      vistas.push(v);grupo.add(v.raiz);v.actualizar(d,0)
      return v
    }
    const v=await poner(dato,g)
    if(!v)return
    const limites=()=>new T.Box3().setFromObject(g)
    if(planta){
      const tam=limites().getSize(new T.Vector3())
      const y=limites().max.y*.935
      cyl(g,0x523726,0,y-.007,0,tam.x*.435,.013)
      const arbusto=group(g,0,y-.002,0)
      const vista=await poner({...planta,variante:{...planta.variante,solo:true}},arbusto)
      if(!vista)return
      arbusto.scale.setScalar(tam.x/.22)
    }
    const caja=limites(),size=caja.getSize(new T.Vector3()),centro=caja.getCenter(new T.Vector3())
    g.position.copy(centro).negate()
    const tam=Math.max(size.y,size.x,size.z)
    if(dato.sku==='paquete')g.position.y-=.20*tam
    if(foto){
      scene.background=new T.Color(0xbed1c2)
      const piso=group(marco,0,-size.y/2,0)
      const veta=wood(0xc48a57)
      for(let i=-5;i<=5;i++)box(piso,veta,0,-tam*.04,tam*i*.39,tam*8,tam*.08,tam*.385)
      for(let i=-2;i<=2;i++)box(piso,0xffefdc,i*tam*1.35,tam,-1.93*tam,.09*tam,tam*4,.11*tam)
      box(piso,0xffefdc,0,tam*.95,-1.93*tam,tam*8,.07*tam,.09*tam)
      const adorno=group(piso,-tam*.71,0,-tam*.66)
      adorno.scale.setScalar(tam*2.6)
      if(!await poner({sku:'planta.lavandula_angustifolia',semillaVisual:315},adorno))return
      if(dato.sku==='mesa'||dato.sku==='repisa'){
        const flor=group(g,0,caja.max.y,0)
        flor.scale.setScalar(tam*1.1)
        if(!await poner({sku:'planta.tagetes_patula'},flor))return
      }
    }
    const sol=new T.DirectionalLight(0xffecc8,2.65)
    sol.position.set(-2,4,3)
    const contra=new T.DirectionalLight(0xffefce,1.55)
    contra.position.set(1,1,-2)
    scene.add(sol,contra,new T.HemisphereLight(0xfffcf5,0xdbc1b0,1.85))
    const sombra=contact(scene,0,-size.y/2-.002,0,size.x*1.88,size.z*1.88,.60)
    let yaw=foto?-.58:actor?-.22:dato.sku==='paquete'?-.05:.37,pitch=actor?.01:foto?.28:dato.sku==='paquete'?.55:.29,zoom=1,abajo=false,drag=null
    let ultimo=0,manual=false
    const ctx=canvas.getContext('2d')
    renderer??=new T.WebGLRenderer({alpha:true,antialias:true})
    function dibujar(t=0){
      if(token!==actual)return
      if(!foto&&!quieto&&(!manual||actor)){cancelAnimationFrame(frame);frame=requestAnimationFrame(dibujar)}
      if(ultimo&&t&&t-ultimo<50)return
      const dt=ultimo&&t?Math.min(.12,(t-ultimo)/1000):0
      ultimo=t||1
      if(!manual&&!quieto&&!foto&&!actor&&!detalle&&dato.sku!=='paquete')yaw+=dt*.25
      const {width:w,height:h}=canvas.getBoundingClientRect()
      if(!w||!h)return
      const escala=Math.min(devicePixelRatio,1.5)
      const W=Math.round(w*escala),H=Math.round(h*escala)
      if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H}
      renderer.setSize(W,H,false)
      camera.aspect=w/h
      const altura=Math.max(size.y+size.z*.23,(size.x+size.z*.38)/camera.aspect,tam*.62)
      const distancia=(altura*1.99+size.z*.42)/(zoom*(foto?1.03:dato.sku==='paquete'?1.67:1))
      camera.position.set(0,Math.sin(pitch)*distancia,Math.cos(pitch)*distancia)
      camera.lookAt(0,0,0);camera.updateProjectionMatrix()
      marco.rotation.y=yaw;sombra.visible=!abajo&&pitch>=0
      v.actualizar(dato,quieto?0:dt)
      renderer.render(scene,camera)
      ctx.clearRect(0,0,W,H);ctx.drawImage(renderer.domElement,0,0)
    }
    dibujar()
    if(foto)return
    function girar(dx,dy=0){
      manual=true;yaw+=dx;pitch=T.MathUtils.clamp(pitch+dy,-1.48,1.44);abajo=pitch<0;dibujar()
    }
    canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY]}
    canvas.onpointermove=e=>{
      if(!drag)return
      girar((e.clientX-drag[0])*.014,(e.clientY-drag[1])*.011)
      drag=[e.clientX,e.clientY]
    }
    canvas.onlostpointercapture=()=>{drag=null}
    canvas.onwheel=e=>{e.preventDefault();zoom=T.MathUtils.clamp(zoom-e.deltaY*.001,.65,2.8);girar(0)}
    canvas.onkeydown=e=>{
      if(e.key.startsWith('Arrow')){e.preventDefault();girar(({ArrowRight:.4,ArrowLeft:-.4})[e.key]||0,
        ({ArrowUp:.32,ArrowDown:-.32})[e.key]||0)}
    }
    canvas.accion=op=>{
      if(op==='girar')girar(.7)
      if(op==='base'){pitch=abajo?.32:-1.34;girar(0)}
      if(op==='zoom'){zoom=zoom===1?1.85:1;girar(0)}
      if(op==='organo'){pitch=-.38;zoom=2.2;yaw=-.64;girar(0)}
    }
    if(detalle&&dato.acercar)canvas.accion('organo')
  }
  return {ver,limpiar,destruir(){limpiar();renderer?.dispose()}}
}
