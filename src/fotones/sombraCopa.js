import {Color,Matrix4,Vector3,Vector4,MathUtils} from 'three'
import {solar} from '../time.js'
import {proyectarCopa,texturaCopa,reservaCopa} from './proyeccion.js'

// Los canales de la textura separan el follaje por altura. Para cada
// fragmento solo cuentan las capas por encima de él. Una muestra vertical
// da el contacto difuso y las cuatro inclinadas siguen la fuente dominante.
const filtro=`
 vec2 uvCopa=pCopa.xz;
 vec4 distanciaCopa=vec4(.125,.375,.625,.875)-pCopa.y;
 vec4 superior=smoothstep(vec4(.00),vec4(.19),distanciaCopa);
 vec2 pendiente=hazCopa.xy-(uvCopa-.5)*hazCopa.z;
 vec4 desplazamiento=max(distanciaCopa,vec4(0.));
 vec4 difusaCopa=textureLod(mapaCopa,uvCopa,1.95);
 float cercaCopa=1.-smoothstep(9.,25.,dot(vViewPosition,vViewPosition));
 vec4 directaCopa=difusaCopa;
 if(cercaCopa>0.)directaCopa=mix(difusaCopa,vec4(
  textureLod(mapaCopa,uvCopa+pendiente*desplazamiento.r,hazCopa.w).r,
  textureLod(mapaCopa,uvCopa+pendiente*desplazamiento.g,hazCopa.w+.24).g,
  textureLod(mapaCopa,uvCopa+pendiente*desplazamiento.b,hazCopa.w+.48).b,
  textureLod(mapaCopa,uvCopa+pendiente*desplazamiento.a,hazCopa.w+.72).a),cercaCopa);
 float contacto=dot(superior,difusaCopa);
 float directa=dot(superior,directaCopa);
 vec3 bloqueo=vec3(.50*contacto)+colorCopa*directa;
 outgoingLight*=mix(vec3(1.),exp(-bloqueo),.78*presenciaCopa);
`
function receptor(m,local,uniformes){
 const material=m.material,previo=material.onBeforeCompile
 material.onBeforeCompile=(s,renderer)=>{
  previo.call(material,s,renderer)
  Object.assign(s.uniforms,uniformes,{aMaceta:{value:local}})
  s.vertexShader='uniform mat4 aMaceta; uniform vec3 escalaCopa; varying vec3 pCopa;\n'+s.vertexShader.replace('#include <project_vertex>',`
   #include <project_vertex>
   vec3 sobreTierra=(aMaceta*vec4(transformed,1.)).xyz;
   pCopa=vec3(.5+sobreTierra.x*escalaCopa.x,(sobreTierra.y-escalaCopa.z)*escalaCopa.y,.5+sobreTierra.z*escalaCopa.x);
  `)
  s.fragmentShader='uniform float presenciaCopa; uniform sampler2D mapaCopa; uniform vec4 hazCopa; uniform vec3 colorCopa; varying vec3 pCopa;\n'+
   s.fragmentShader.replace('#include <opaque_fragment>',filtro+'\n#include <opaque_fragment>')
 }
 material.customProgramCacheKey=()=>m.geometry.attributes.flexibilidad?'sombra-copa-brisa':m.humedad?'sombra-copa-arcilla':'sombra-copa-1'
 material.needsUpdate=true
}
function transformar(m,grupo,local){
 local.identity()
 for(let nodo=m;nodo&&nodo!==grupo;nodo=nodo.parent){
  if(nodo.matrixAutoUpdate)nodo.updateMatrix()
  local.premultiply(nodo.matrix)
 }
}
function incorporar(v,anterior){
 const mapa=anterior?.mapa||texturaCopa()
 const {ancho,alto,minimo}=v.copa
 const uniformes={
  presenciaCopa:{value:anterior?.uniformes.presenciaCopa.value??0},
  mapaCopa:{value:mapa},escalaCopa:{value:anterior?.uniformes.escalaCopa.value.clone()||new Vector3(1/ancho,1/alto,minimo)},
  hazCopa:{value:new Vector4(0,0,0,1)},colorCopa:{value:new Color()}
 }
 const mallas=[]
 function agregar(objeto,raiz){
  if(!objeto?.isMesh||objeto.isInstancedMesh||!objeto.material?.isMeshStandardMaterial||objeto.userData.compartido)return
  if(raiz&&(!objeto.geometry.attributes.color||objeto.userData.retirar))return
  const local=new Matrix4()
  transformar(objeto,v.g,local)
  receptor(objeto,local,uniformes)
  mallas.push({objeto,local,raiz,escala:raiz?.scale.y})
 }
 agregar(v.g.children[0]);agregar(v.tierra)
 for(const raiz of v.ejemplares.values())raiz.traverse(m=>agregar(m,raiz))
 return {v,mapa,uniformes,mallas,ancho,alto,minimo,sucio:true,ultimo:-Infinity,
  destino:new Vector4(),tinte:new Color(),listo:anterior?.listo??false,inicial:true}
}
const direccion=new Vector3(),pos=new Vector3(),blanco=new Color()
const suave=MathUtils.smoothstep
// El cielo permanece aun con los interruptores apagados. El haz de un
// reflector bajo abre la sombra hacia afuera. Un panel alto suaviza el borde.
function origen(r,sol,claridad,filas,f,cam){
 const {g}=r.v
 g.updateWorldMatrix(true,false)
 const a=g.matrixWorld.elements
 pos.setFromMatrixPosition(g.matrixWorld)
 const fila=pos.x<8.4?filas.tienda:filas.invernadero
 const cuarto=(fila[0].nivel+fila[1].nivel)*.5*(1-claridad)
 const potencia=f?f.fuerza*Math.min(1.4,(f.l.equipo==='pinza'?.44:.9)/f.l.altura):0
 const dia=claridad*(pos.x<8.4?.45:1)
 const luz=dia+potencia+cuarto*.32+.28
 const lateral=f?.l.equipo==='hps'?1:.6
 const optica=f?potencia*lateral/Math.max(.22,f.p.y-pos.y):0
 const sx=sol[0]*dia*.78+(f?f.p.x-pos.x:0)*optica
 const sz=sol[2]*dia*.78+(f?f.p.z-pos.z:0)*optica+(fila[1].nivel-fila[0].nivel)*cuarto*.18
 direccion.set(sx*a[0]+sz*a[2],0,sx*a[8]+sz*a[10])
 direccion.multiplyScalar(r.alto/(luz*r.ancho)).clampLength(0,.54)
 const apertura=Math.min(.40,r.alto*optica/luz)
 const desenfoque=Math.max(.28,1.32-.72*dia+(f?Math.min(1.6,f.l.altura)*.61-1.02:0))
 r.destino.set(direccion.x,direccion.z,apertura,desenfoque)
 r.tinte.set(f?.tono??0xffffff).lerp(blanco,1-.38*potencia/luz)
 r.tinte.multiplyScalar(.4+.58*dia+.36*cuarto+.78*potencia)
 if(r.inicial){
  r.uniformes.hazCopa.value.copy(r.destino)
  r.uniformes.colorCopa.value.copy(r.tinte)
  r.inicial=false
 }
 return pos.distanceToSquared(cam.position)
}
function visibilidad(v){
 let mascara=0
 for(const raiz of v.ejemplares.values())mascara=mascara*2+Number(raiz.visible)
 return mascara
}
export function sombrasCultivo(vistos,emisores,filas){
 const registros=new Map()
 const fuentes=new Map(),buffer=reservaCopa()
 let pendiente,t=0,proxima=0,sol,claridad
 return function actualizar(cam,hora,dt=0,clima){
  t+=dt
  const cambio=t>=proxima
  if(cambio){
   proxima=t+.2
   sol=solar(hora)
   claridad=suave(sol[1],0,.5)*(clima?.sol??1)
   fuentes.clear()
   for(const f of emisores)for(const k of f.l.celdas)fuentes.set(k,f)
  }
  for(const [k,r] of registros)if(!vistos.has(k)){
   r.mapa.dispose();registros.delete(k)
   if(pendiente===r)pendiente=null
  }
  let siguiente,prioridad=-Infinity
  const paso=1-Math.exp(-dt*13)
  for(const [k,v] of vistos){
   let r=registros.get(k)
   if(r?.v!==v){
    if(pendiente===r)pendiente=null
    if(r&&r.v.identidad!==v.identidad){r.mapa.dispose();r=null}
    registros.set(k,r=incorporar(v,r))
   }
   const mascara=visibilidad(v)
   if(mascara!==r.mascara){
    if(r.mascara!==undefined){
     // No dejar la silueta de la planta retirada al tomarla o trasplantarla.
     r.listo=false;r.uniformes.presenciaCopa.value=0
     if(pendiente===r)pendiente=null
    }
    r.mascara=mascara;r.sucio=!!mascara
   }
   if(!mascara)continue
   if(cambio||r.inicial){
    const distancia=origen(r,sol,claridad,filas,fuentes.get(k),cam)
    for(const m of r.mallas)if(m.raiz&&m.escala!==m.raiz.scale.y){
     transformar(m.objeto,v.g,m.local);m.escala=m.raiz.scale.y;r.sucio=true
    }
    const animando=!!v.animaciones.length
    if((animando&&t-r.ultimo>.42&&distancia<25)||(!animando&&r.animando))r.sucio=true
    r.animando=animando
   }
   if(r.listo)r.uniformes.presenciaCopa.value=Math.min(1,r.uniformes.presenciaCopa.value+dt*6)
   r.uniformes.hazCopa.value.lerp(r.destino,paso)
   r.uniformes.colorCopa.value.lerp(r.tinte,paso)
   if(!pendiente&&r.sucio){
    const distancia=pos.setFromMatrixPosition(v.g.matrixWorld).distanceToSquared(cam.position)
    const peso=(r.ultimo===-Infinity?100:Math.min(30,t-r.ultimo))-Math.min(60,distancia)
    if(peso>prioridad){siguiente=r;prioridad=peso}
   }
  }
  // Un solo trabajo en curso. El material conserva el mapa completo anterior
  // hasta que acaba la última tanda, sin mostrar líneas incompletas.
  if(!pendiente&&siguiente){
   const r=pendiente=siguiente
   r.avanzar=proyectarCopa(r.mallas,r.ancho,r.alto,r.minimo,buffer)
   r.sucio=false;r.ultimo=t
  }
  if(!pendiente)return
  // Presupuesto suave de 0,65 ms, con un máximo absoluto de 8192 triángulos.
  const fin=performance.now()+.65
  for(let i=0;i<16;i++){
   if(pendiente.avanzar(512)){
    pendiente.uniformes.escalaCopa.value.set(1/pendiente.ancho,1/pendiente.alto,pendiente.minimo)
    pendiente.mapa.image.data.set(buffer)
    pendiente.mapa.needsUpdate=true;pendiente.listo=true
    pendiente.avanzar=null;pendiente=null
    break
   }
   if(performance.now()>=fin)break
  }
 }
}
