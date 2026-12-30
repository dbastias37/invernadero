import {pelaje} from './pelaje.js'
import * as T from 'three'
import {ojo,morro} from './rostro.js'
import {n,datos} from './piel.js'

export const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
function piel(){
 const raw=Uint8Array.from(atob(datos),s=>s.charCodeAt(0)),g=new T.BufferGeometry()
 const v=Float32Array.from(new Int16Array(raw.buffer,0,3*n),k=>k/500)
 const indices=new Uint16Array(raw.buffer,17*n)
 for(let i=0;i<indices.length;i+=3){let a=indices[i];indices[i]=indices[i+1];indices[i+1]=a}
 g.setIndex(new T.BufferAttribute(indices,1))
 g.setAttribute('position',new T.BufferAttribute(v,3))
 const colors=new Float32Array(3*n),lut=Array.from({length:256},(_,i)=>T.ColorManagement.toWorkingColorSpace(new T.Color().setRGB(i/255,0,0),T.SRGBColorSpace).r)
 const jaw=new Float32Array(n*3)
 for(let i=0;i<3*n;i++)colors[i]=lut[raw[6*n+i]]
 for(let i=0;i<v.length;i+=3){
  const k=T.MathUtils.smoothstep(v[i+2],22.1,26.3)*(1-T.MathUtils.smoothstep(v[i+1],23.0,24.19))
  jaw[i+1]=-1.89*k;jaw[i+2]=-.42*k
 }
 g.morphTargetsRelative=true;g.morphAttributes.position=[new T.BufferAttribute(jaw,3)]
 g.setAttribute('color',new T.BufferAttribute(colors,3))
 g.setAttribute('skinIndex',new T.BufferAttribute(raw.slice(9*n,13*n),4))
 g.setAttribute('skinWeight',new T.BufferAttribute(Float32Array.from(raw.slice(13*n,17*n),k=>k/255),4))
 g.computeVertexNormals()
 const m=new T.SkinnedMesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.91,flatShading:false}))
 terciopelo(m.material)
 const bones=Array.from({length:34},()=>new T.Bone())
 m.add(...bones);m.normalizeSkinWeights();m.bind(new T.Skeleton(bones))
 m.boundingSphere=new T.Sphere(V(0,24,0),68);m.castShadow=m.receiveShadow=true;m.name='Amiga · calicó'
 return m
}
// Microvariación orientada según la piel en la pose de enlace. El patrón
// permanece adherido al cuerpo al girar la cabeza y se atenúa con distancia.
function terciopelo(material){
 material.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec3 capa;\n'+shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n capa=position;')
  shader.fragmentShader=`varying vec3 capa;
  float fibra(vec2 uv){
   vec2 i=floor(uv),t=fract(uv);
   t=t*t*(3.-2.*t);
   vec4 h=fract(vec4(0.,.1031,.11369,.21679)+dot(i,vec2(.1031,.11369)));
   h*=h+33.33;h=fract(h*h);
   return mix(mix(h.x,h.y,t.x),mix(h.z,h.w,t.x),t.y)-.5;
  }
  `+shader.fragmentShader.replace('#include <color_fragment>',`
  #include <color_fragment>
  float cabeza=smoothstep(15.,21.,capa.z)*smoothstep(21.,24.,capa.y);
  vec2 radial=vec2(capa.x,capa.y-27.64);
  float dist=length(radial);
  vec2 uv=vec2(capa.x+.71*capa.y+.19*capa.z,capa.z-.48*capa.y+.19*capa.x);
  uv.x+=.33*sin(uv.y*.53)+.09*sin(capa.x*1.7);
  vec2 frente=vec2(atan(radial.y,abs(radial.x)+.34)*7.+.08*capa.z,dist-capa.z*.57);
  frente.x+=.04*sin(2.*frente.y)+.13*sin(.48*frente.y+frente.x);
  vec2 base=mix(uv,frente,cabeza);
  float detalle=(1.-smoothstep(.09,.3,length(fwidth(capa))))*(1.-smoothstep(.18,.62,length(fwidth(base))))*(.55+.45*cabeza);
  float grano=fibra(base*vec2(16.,2.3))+.59*fibra(base*vec2(33.,7.1))+.31*fibra(base.yx*vec2(8.,18.));
  float manchas=fibra(base*vec2(2.4,1.2))+.46*fibra(base*vec2(6.,1.9));
  diffuseColor.rgb*=1.+(grano*.43+manchas*.24)*detalle;
  diffuseColor.rgb+=vec3(.026,.02,.014)*detalle*max(0.,grano+manchas);
    `).replace('#include <opaque_fragment>',`
  float borde=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);
  outgoingLight+=borde*(vec3(.024,.018,.015)+.135*diffuseColor.rgb);
  #include <opaque_fragment>
  `)
 }
}
// Banda con sección elíptica, surco central y punta redondeada. Los dos
// objetivos cambian la curvatura distal al recoger agua y al pasar por el labio.
function lenguaFlexible(){
 const g=new T.BufferGeometry(),pos=[],cazo=[],arriba=[],idx=[],w=16,h=18
 for(let j=0;j<=h;j++)for(let i=0;i<w;i++){
  const t=j/h,a=i*2*Math.PI/w,r=Math.sqrt(Math.max(0,1-Math.max(0,(t-.69)/.31)**2))
  const x=Math.cos(a)*(.57+.23*t)*r
  const y=.216*Math.sin(a)*r-.084*Math.exp(-28*x*x)*r-.22*t-.95*t*t
  pos.push(x,y,2.66*t-.16*t**5)
  cazo.push(0,-.6*t*t+.44*t**9,-.56*t**4)
  arriba.push(.22*t,3.27*t*t,-1.29*t**3)
  const a0=j*w+i,b=j*w+(i+1)%w
  if(j<h)idx.push(a0,b,a0+w,b,b+w,a0+w)
 }
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx)
 g.morphTargetsRelative=true;g.morphAttributes.position=[cazo,arriba].map(v=>new T.Float32BufferAttribute(v,3))
 g.computeVertexNormals()
 return g
}
function cara(geo){
 const grupo=new T.Group(),iris={value:new T.Vector4(0,0,0,0)}
 const detalle=(geometry,mat,x=0,y=0,z=0)=>{
  const o=new T.Mesh(geometry,typeof mat==='number'?new T.MeshStandardMaterial({color:mat,roughness:.71}):mat)
  o.position.set(x,y,z);grupo.add(o);return o
 }
 const {labios,bigotes:whisk}=morro(geo)
 grupo.add(ojo(-1,iris),ojo(1,iris),labios,whisk)
 const form=new T.Shape()
 // Trufa con alas laterales, puente suave y centro convexo.
 form.moveTo(0,.36)
 for(const s of [1,-1]){
  if(s===1){
   form.bezierCurveTo(.35,.35,.91,.56,.97,.19)
   form.bezierCurveTo(.98,-.14,.49,-.21,.21,-.56)
   form.quadraticCurveTo(0,-.77,-.21,-.56)
  }else{
   form.bezierCurveTo(-.49,-.21,-.98,-.14,-.97,.19)
   form.bezierCurveTo(-.91,.56,-.35,.35,0,.36)
  }
 }
 const trufa=new T.ExtrudeGeometry(form,{depth:.19,bevelSize:.067,bevelThickness:.1,bevelSegments:5})
 const vertices=trufa.attributes.position,colores=[]
 for(let i=0;i<vertices.count;i++){
  const x=vertices.getX(i),y=vertices.getY(i)
  vertices.setZ(i,vertices.getZ(i)+.17*(1-x*x)-.053*Math.exp(-67*x*x))
  colores.push(...new T.Color(0x88443e).lerp(new T.Color(0xd18b82),T.MathUtils.smoothstep(y,-.53,.48)).toArray())
 }
 trufa.computeVertexNormals()
 trufa.setAttribute('color',new T.Float32BufferAttribute(colores,3))
 const nose=detalle(trufa,new T.MeshStandardMaterial({vertexColors:true,roughness:.56}),0,26.26,28.104)
 for(const s of [-1,1]){
  const ala=new T.Mesh(new T.SphereGeometry(1,16,10),new T.MeshBasicMaterial({color:0x472227}))
  ala.position.set(s*.538,.038,.374);ala.scale.set(.217,.103,.045);ala.rotation.set(0,s*.17,s*.51,'YXZ')
  nose.add(ala)
 }
 // Hendidura de los labios. El borde superior se mantiene junto al filtro.
 const cavidad=new T.SphereGeometry(1,36,24),a=cavidad.attributes.position
 for(let i=0;i<a.count;i++){
  const x=a.getX(i),y=a.getY(i)
  a.setXYZ(i,x*(.93+.13*y),y+.33*x*x+.19*Math.exp(-17*x*x),a.getZ(i)-.44*x*x)
 }
 const mouth=detalle(cavidad,new T.MeshBasicMaterial({color:0x361923}),0,24.1,27.70)
 const tongue=detalle(lenguaFlexible(),new T.MeshStandardMaterial({color:0xe57984,roughness:.46,side:T.DoubleSide}),0,24.08,28)
 return {grupo,animar(ojosX,ojosY,cierre,pupila,mandibula,lengua,olfato,curvar=0,labio=0){
  iris.value.set(ojosX,ojosY,cierre,pupila)
  nose.scale.set(.833+olfato*.061,.823+olfato*.047,.94);nose.position.y=26.26+olfato*.069
  whisk.morphTargetInfluences[0]=Math.min(1,olfato*.72+pupila*.32)
  whisk.morphTargetInfluences[1]=cierre*.79
  mouth.visible=mandibula>.012;mouth.scale.set(1.043+.15*mandibula,.91*mandibula,.48);mouth.position.y=24.46-.87*mandibula
  tongue.visible=lengua>.014
  tongue.scale.set(.57+.49*lengua,.19+.81*lengua,.08+.92*lengua)
  tongue.position.set(0,24.05-.79*mandibula,28.11)
  tongue.morphTargetInfluences[0]=curvar
  tongue.morphTargetInfluences[1]=labio
 }}
}
export function modelo(conPelaje=true){
 const gato=new T.Group(),m=piel(),cara3d=cara(m.geometry),b=m.skeleton.bones
 const pelo=conPelaje?pelaje(m):null
 gato.name='Amiga';gato.add(m,cara3d.grupo);if(pelo)gato.add(pelo)
 gato.scale.setScalar(.01)
 const uno=V(1,1,1),q=new T.Quaternion(),aux=V(),v1=V(),v2=V(),euler=new T.Euler()
 function alinear(i,origen,destino,rot){
  const bone=b[i];bone.matrixAutoUpdate=false
  bone.matrix.compose(aux.copy(origen).applyQuaternion(rot).negate().add(destino),rot,uno)
  bone.matrixWorldNeedsUpdate=true
 }
 const rigBones=b
 function tramo(i,a,b,c,d){
  v1.subVectors(b,a);v2.subVectors(d,c)
  const dif=v2.length()/v1.length()-1
  alinear(i,a,c,q.setFromUnitVectors(v1.normalize(),v2.normalize()))
  // Escala axial en la dirección del hueso. Mantiene el grosor transversal.
  const mat=rigBones[i].matrix.elements
  for(let k=0;k<3;k++){
   const delta=dif*v2.getComponent(k)
   mat[k]+=delta*v1.x;mat[4+k]+=delta*v1.y;mat[8+k]+=delta*v1.z;mat[12+k]-=delta*v1.dot(a)
  }
 }
 function giro(i,a,c,rx,ry=0,rz=0){
  alinear(i,a,c,q.setFromEuler(euler.set(rx,ry,rz,'YXZ')))
 }
 function rostro(orejas,...args){
  cara3d.grupo.matrixAutoUpdate=false;cara3d.grupo.matrix.copy(b[4].matrix);cara3d.grupo.matrixWorldNeedsUpdate=true
  for(let i=0;i<2;i++){
   const s=i*2-1,a=V(5*s,32,19)
   giro(5+i,a,a,orejas[i],s*orejas[i]*1.32,-s*orejas[i]*.56)
   b[5+i].matrix.premultiply(b[4].matrix)
  }
  m.morphTargetInfluences[0]=args[4]
  cara3d.animar(...args)
 }
 return {gato,m,pelo,huesos:b,tramo,giro,rostro,cara:cara3d.grupo}
}
