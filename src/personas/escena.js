// El vestidor se dibuja con la misma cámara gráfica y el generador del
// barrio. Se recorta solo su zona y se restituye la vista del local al salir.
import * as T from 'three'
import {cliente} from '../qx/persona.js'
import {perfil} from './apariencia.js'
import {ball,form,cord,pack,group} from '../qx/forma.js'

function pedestal(escena){
 const pie=group(escena,'Tarima')
 form(pie,'#966744',[[-.112,.74],[-.096,.78],[-.034,.77],[-.019,.77]],64)
 form(pie,'#e5cb8c',[[-.039,.772],[-.023,.774],[-.021,.772]],64)
 form(pie,'#eddbb7',[[-.026,.773],[-.01,.778],[0,.767],[0,.001]],64)
 form(pie,'#93aa86',[[.001,.694],[.001,.687]],64)
 for(const s of [-1,1]){
  const g=group(pie,'Hoja',s*1.01,-.13,-.49)
  g.scale.setScalar(s===1?1:.75)
  form(g,s===1?'#af5939':'#dc884b',[[0,.131],[.31,.179],[.329,.19],[.36,.194],[.361,.162],[.35,.16]],32)
  ball(g,'#59372a',0,.343,0,.164,.01,.164)
  for(let i=0;i<10;i++){
   const a=i*2.4, h=.32+(i%5)*.144, d=.14+.08*Math.sin(i)
   const x=d*Math.sin(a),z=d*Math.cos(a)
   cord(g,'#56784a',[[0,.32,0],[x*.57,.33+h*.54,z*.57],[x*.98,.34+h,z]],.005)
   const hoja=ball(g,['#537553','#84a066','#355947'][i%3],x,.41+h,z,.076,.151,.019,14)
   hoja.rotation.set(.6,a,.24,'YXZ')
  }
 }
 pack(pie)
 // Mancha de contacto, más oscura junto a la suela y sin sombras de mapa.
 const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,
  vertexShader:'varying vec2 v;void main(){v=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec2 v;void main(){gl_FragColor=vec4(.21,.16,.07,.39*(1.-smoothstep(.03,.5,length(v))));}'})
 const sombra=new T.Mesh(new T.PlaneGeometry(1.05,.67),mat)
 sombra.position.set(.01,.004,.026)
 sombra.rotation.x=-Math.PI/2
 pie.add(sombra)
 for(const [x,z,diametro] of [[-1.01,-.49,.48],[1.01,-.49,.66],[0,0,2.25]]){
  const contacto=new T.Mesh(new T.PlaneGeometry(diametro,diametro*.82),mat)
  contacto.rotation.x=-Math.PI/2
  contacto.position.set(x,-.131,z)
  pie.add(contacto)
 }
}

export function escenaJardinero(renderer,cuadro){
 const escena=new T.Scene(),cam=new T.PerspectiveCamera(26,1,.01,20)
 const luz=new T.DirectionalLight('#fff3d8',2.3)
 luz.position.set(-2,3.7,3)
 const borde=new T.DirectionalLight('#ffe0a8',2.9)
 borde.position.set(2,2,-2)
 escena.add(new T.HemisphereLight('#fffbec','#f7dbc8',1.94),luz,borde)
 escena.background=new T.Color('#d5e2cf')
 pedestal(escena)
 let modelo,angulo=-.26,zoom=0,pies=0,cerca=false,tiempo=0,accion='saludo',desde=0
 function retirar(){
  if(!modelo)return
  modelo.root.removeFromParent()
  modelo.root.traverse(o=>{if(o.isMesh)o.geometry.dispose()})
  modelo=null
 }
 function vestir(datos){
  retirar()
  modelo=cliente(datos.base,{oficio:'operador',variante:datos.variante,apariencia:perfil(datos)})
  escena.add(modelo.root)
 }
 const viewport=new T.Vector4(),scissor=new T.Vector4(),tamano=new T.Vector2()
 function paso(dt){
  if(!modelo)return
  dt=Math.min(dt,.12)
  tiempo+=dt
  const t=tiempo-desde
  const anima=accion==='caminar'||accion==='hablar'||accion==='quieto'?null:
    {kind:accion,t:t%3,w:Math.min(1,Math.max(0,Math.min(t%3,2.34-t%3)*3.56))}
  const walk=accion==='caminar'?1:0,talk=accion==='hablar'?1:0
  modelo.root.rotation.y=angulo
  modelo.pose({time:tiempo,cycle:tiempo*.96%1,walk,talk,emote:anima,mood:[.45,0,0]})
  const r=cuadro.getBoundingClientRect()
  if(!r.width||!r.height)return
  const ajuste=1-Math.exp(-dt*8)
  zoom+=((cerca?1:0)-zoom)*ajuste
  pies+=((cerca==='pies'?1:0)-pies)*ajuste
  const h=modelo.root.scale.y
  cam.aspect=r.width/r.height
  const alto=T.MathUtils.lerp(Math.max(h*2.77,1.8/cam.aspect),Math.max(h*1.12,1.14/cam.aspect),zoom)
  const foco=T.MathUtils.lerp(h*.91,h*1.514,zoom)-h*1.21*pies
  cam.position.set(0,foco+.46-.43*zoom+.39*pies,alto/(2*Math.tan(cam.fov*Math.PI/360)))
  cam.lookAt(0,foco,0)
  cam.updateProjectionMatrix()
  renderer.getViewport(viewport);renderer.getScissor(scissor);renderer.getSize(tamano)
  const previo=renderer.getScissorTest()
  renderer.setViewport(r.x,tamano.y-r.bottom,r.width,r.height)
  renderer.setScissor(r.x,tamano.y-r.bottom,r.width,r.height)
  renderer.setScissorTest(true)
  try{renderer.render(escena,cam)}
  finally{renderer.setScissorTest(previo);renderer.setViewport(viewport);renderer.setScissor(scissor)}
 }
 return {paso,vestir,retirar,
  acercar(v){cerca=v},girar(dx){angulo+=dx},
  pose(id){accion=id;desde=tiempo},
  frente(){angulo=-.24;zoom=pies=0}
 }
}
