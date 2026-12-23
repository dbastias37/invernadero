import * as T from 'three'
import {house,doors} from './level.js'

// Oclusión local, independiente de la vista y de la cantidad de focos.
// Un atlas de máscaras cubre bases redondas, zócalos, apoyos y repisas.
// El negro semitransparente atenúa la luz recibida sin teñirla de marrón.
function atlas(){
 const n=96,lado=n*2,pixeles=new Uint8Array(lado*lado*4)
 const cae=(d,a,b)=>1-T.MathUtils.smoothstep(d,a,b)
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
  const x=Math.abs(2*(i+.5)/n-1),z=Math.abs(2*(j+.5)/n-1)
  const radio=Math.hypot(x,z),rect=(x**6+z**6)**(1/6),p=4*(j*lado+i)+3
  pixeles[p]=255*(.33*cae(radio,.39,.63)+.28*cae(radio,.31,1))
  pixeles[p+4*n]=255*(.21*cae(rect,.69,.84)+.24*cae(rect,.52,1))
  pixeles[p+4*lado*n]=255*(.43*cae(rect,.2,.42)+.29*cae(radio,.16,1))
  pixeles[p+4*(lado*n+n)]=255*.19*cae(rect,.28,1)
 }
 const mapa=new T.DataTexture(pixeles,lado,lado)
 mapa.magFilter=T.LinearFilter;mapa.minFilter=T.LinearMipmapLinearFilter
 mapa.generateMipmaps=true;mapa.needsUpdate=true
 return mapa
}

// La fibra de cada cultivo es una malla propia. Sombrear una sola vez al
// pie del brote y al borde del macetero, sin otro plano que atraviese la tierra.
function sombrearFibra(geo,radio,cuadrada){
 const {position:p,color:c}=geo.attributes
 if(!p||!c||!radio)return
 for(let i=0;i<p.count;i++){
  const x=Math.abs(p.getX(i)/radio),z=Math.abs(p.getZ(i)/radio)
  const r=cuadrada?Math.max(x,z):Math.sqrt(x*x+z*z)
  const a=.74+.26*T.MathUtils.smoothstep(r,0,.46)-.23*T.MathUtils.smoothstep(r,.78,1)
  c.setXYZ(i,c.getX(i)*a,c.getY(i)*a,c.getZ(i)*a)
 }
 c.needsUpdate=true
}

function visibleEn(nodo,escena){
 while(nodo&&nodo.visible){
  if(nodo===escena)return true
  nodo=nodo.parent
 }
 return false
}

// El inventario ya reserva las piezas ampliables. Solo las bases
// materializadas necesitan coordenadas, incluidas las cuatro patas.
export function crearOclusion({scene,objects,vivero,building}){
 const registros=new Map(),fibras=new WeakSet()
 const max=objects.size*9+3+4*doors.length
 const geo=new T.BufferGeometry()
 const posiciones=new T.BufferAttribute(new Float32Array(max*12),3).setUsage(T.DynamicDrawUsage)
 const uv=new T.BufferAttribute(new Float32Array(max*8),2).setUsage(T.DynamicDrawUsage)
 const indices=[]
 for(let i=0;i<max*4;i+=4)indices.push(i,i+1,i+2,i,i+2,i+3)
 geo.setAttribute('position',posiciones);geo.setAttribute('uv',uv);geo.setIndex(indices)
 const m=new T.Mesh(geo,new T.MeshBasicMaterial({map:atlas(),transparent:true,depthWrite:false,
  fog:false,polygonOffset:true,polygonOffsetFactor:-.4,polygonOffsetUnits:-1}))
 m.name='Oclusión ambiental de contacto'
 m.raycast=()=>{};m.frustumCulled=false;m.renderOrder=-3;m.visible=false
 scene.add(m)
 let total=0,fondo
 // Sobre el piso y del lado interior del muro. La textura avanza desde
 // la penumbra del zócalo hasta transparencia, sin cruzar los vanos.
 function franja(x,z,dx,dz){
  const j=total,ancho=.255/Math.hypot(dx,dz)
  posiciones.setXYZ(j,x,.001,z)
  posiciones.setXYZ(j+1,x+dx,.001,z+dz)
  posiciones.setXYZ(j+2,x+dx+dz*ancho,.001,z+dz-dx*ancho)
  posiciones.setXYZ(j+3,x+dz*ancho,.001,z-dx*ancho)
  uv.setXY(j,.75,.75);uv.setXY(j+1,.75,.75)
  uv.setXY(j+2,.75,.504);uv.setXY(j+3,.75,.504)
  total+=4
 }
 function paredes(){
  const d=house.fondoZ
  franja(fondo,0,-fondo,0)
  franja(0,d,fondo,0)
  franja(fondo,d,0,-d)
  for(const {x,zInicio,zFin} of doors){
   franja(x,0,0,zInicio)
   franja(x,zFin,0,d-zFin)
   if(x>0){
    franja(x,zInicio,0,-zInicio)
    franja(x,d,0,zFin-d)
   }
  }
 }
 function apoyo(matriz,perfil,x,y,z,w,d,limX=Infinity,limZ=Infinity){
  const x0=Math.max(-limX,x-w/2),x1=Math.min(limX,x+w/2)
  const z0=Math.max(-limZ,z-d/2),z1=Math.min(limZ,z+d/2)
  if(x0>=x1||z0>=z1)return
  const a=matriz.elements
  for(let i=0;i<4;i++){
   const px=i<2?x0:x1,pz=i===0||i===3?z0:z1
   posiciones.setXYZ(total,a[0]*px+a[4]*y+a[8]*pz+a[12],a[1]*px+a[5]*y+a[9]*pz+a[13],a[2]*px+a[6]*y+a[10]*pz+a[14])
   uv.setXY(total++,((perfil&1)+.5+(px-x)/w)*.5,((perfil>>1)+.5+(pz-z)/d)*.5)
  }
 }
 function colocar(o,patas){
  if(o.type==='cosechera'&&o.parent?.type==='cosechera')return
  const matriz=o.node.matrixWorld
  if(o.kind==='large'){
   const abierto=patas.length||o.type==='pileta'
   const factor=abierto?1.55:1.33
   apoyo(matriz,abierto?3:1,0,.001,0,o.w*factor,o.d*factor)
   for(const p of patas)apoyo(matriz,2,p.x,.001,p.z,.31,.31)
   // La balda inmediatamente superior bloquea parte del cielo.
   if(o.type==='repisa')for(let i=0;i<o.shelves.length-1;i++)
    apoyo(matriz,3,0,o.shelves[i].y+.0008,0,o.w-.018,o.d-.018)
  }else if(o.pot&&o.parent&&o.parent.node===o.node.parent){
   // Centrar en coordenadas de la mesa permite recortar las UV en sus bordes.
   const {x,y,z}=o.node.position,p=o.parent
   const ancho=p.pot?Math.min(o.w*1.42,p.w*.81):o.w*1.76
   apoyo(p.node.matrixWorld,0,x,y+.0008,z,ancho,ancho,p.w/2,p.d/2)
  }else{
   const plano=o.shade.geometry.parameters
   apoyo(matriz,0,0,.001,0,plano.width,plano.height)
  }
 }
 function actualizar(){
  const limite=building?.galeria?.fondo?.position.x
  let cambio=fondo!==limite
  fondo=limite
  for(const o of objects.values()){
   if(!o.shade)continue
   let r=registros.get(o)
   if(!r){
    const patas=[]
    // Conservar el contrato de visible de las manos. Los planos previos
    // siguen disponibles como marcadores pero ya no se dibujan.
    for(const c of o.node.children)if(c===o.shade||c.name==='contact'){
     c.layers.disableAll()
     if(c!==o.shade)patas.push(c.position)
    }
    r={patas,matriz:new T.Matrix4(),activo:false}
    registros.set(o,r)
   }
   const activo=visibleEn(o.shade,scene)
   if(activo!==r.activo){r.activo=activo;cambio=true}
   if(!activo)continue
   o.node.updateWorldMatrix(true,false)
   if(!r.matriz.equals(o.node.matrixWorld)||r.w!==o.w||r.d!==o.d||r.padre!==o.parent||r.fondo!==o.parent?.d){
    r.matriz.copy(o.node.matrixWorld)
    r.w=o.w;r.d=o.d;r.padre=o.parent;r.fondo=o.parent?.d
    cambio=true
   }
  }
  if(cambio){
   total=0
   if(fondo)paredes()
   for(const [o,r] of registros)if(r.activo)colocar(o,r.patas)
   geo.setDrawRange(0,total*1.5);m.visible=total>0
   posiciones.needsUpdate=uv.needsUpdate=true
  }
  for(const [k,ejemplar] of vivero.mundo.vistos){
   const g=ejemplar.tierra?.geometry
   if(!g||fibras.has(g))continue
   const sitio=vivero.lugares.espacios.get(k)
   if(!sitio||sitio.o.aerea)continue
   sombrearFibra(g,sitio.r,k.startsWith('sector-')||k.startsWith('celda-'))
   fibras.add(g)
  }
 }
 return actualizar
}
