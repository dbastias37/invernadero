import * as T from 'three'
import {n,datos} from './piel.js'

export const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
const blanco=0xfff0d5,negro=0x301e26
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
  float cabeza=smoothstep(13.,22.,capa.z)*smoothstep(15.,23.,capa.y);
  vec2 uv=vec2(capa.x+.71*capa.y+.19*capa.z,capa.z-.48*capa.y+.19*capa.x);
  uv.x+=.33*sin(uv.y*.53)+.09*sin(capa.x*1.7);
  uv+=vec2(cabeza*(.37*capa.y-.46*capa.z),.01);
  float trazo=fibra(uv*vec2(9.,2.9))+.5*fibra(uv.yx*vec2(5.,16.));
  diffuseColor.rgb*=1.+trazo*.21*(1.-smoothstep(.08,.32,length(fwidth(uv))));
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
function cara(){
 const grupo=new T.Group(),iris={value:new T.Vector4(0,0,0,0)}
 const ojos=new T.ShaderMaterial({uniforms:{f:iris},vertexShader:`
 varying vec2 p;
 void main(){p=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`
 varying vec2 p; uniform vec4 f;
 void main(){
  vec2 q=p-f.xy;
  float d=length(q),a=atan(q.y,q.x);
  vec3 rim=vec3(.009,.005,.008);
  float k=pow(max(0.,1.-p.x*p.x),.71);
  float u=mix(.94,-.13,f.z)*k+.041;
  float b=mix(-.87,-.13,f.z)*k-.041;
  float gap=min(u-p.y,p.y-b);
  if(gap<0.)discard;
  vec3 col=mix(vec3(.96,.61,.175),vec3(.24,.138,.043),smoothstep(.31,.94,d));
  col*=1.+.093*sin(a*89.+d*9.)+.062*cos(a*35.-d*4.)+.056*cos(a*121.);
  col*=1.-.43*q.y;
  float pup=length(q*vec2(1.89-f.w*.9,1.16-.14*f.w));
  col=mix(vec3(.005,.004,.009)+vec3(.024,.032,.043)*smoothstep(.05,.84,q.y),col,smoothstep(.69,.73,pup));
  col=mix(col,rim,smoothstep(.79,.96,d));
  col*=.42+.58*smoothstep(0.,.41,u-p.y);
  col+=vec3(.97,.94,.87)*(1.-smoothstep(.11,.145,length(q-vec2(-.22,.3))));
  col+=vec3(.6,.71,.77)*(1.-smoothstep(.035,.069,length(q-vec2(.24,.13))));
  col+=vec3(.18,.12,.06)*smoothstep(.49,.76,-q.y)*(1.-smoothstep(.7,.83,d));
  col=mix(rim,col,smoothstep(.04,.1,gap));
  gl_FragColor=vec4(col,1.);
  #include <colorspace_fragment>
 }`})
 const dome=new T.PlaneGeometry(3.78,3.71,28,22),p=dome.attributes.position
 for(let i=0;i<p.count;i++)p.setZ(i,.83-.158*p.getX(i)**2-.121*p.getY(i)**2)
 const detalle=(geometry,mat,x=0,y=0,z=0)=>{
  const o=new T.Mesh(geometry,typeof mat==='number'?new T.MeshStandardMaterial({color:mat,roughness:.71}):mat)
  o.position.set(x,y,z);grupo.add(o);return o
 }
 const arcos=[],bigotes=[]
 function segmento(linea,pts,n){
  const v=new T.CatmullRomCurve3(pts).getPoints(n)
  for(let i=1;i<v.length;i++)linea.push(v[i-1],v[i])
 }
 for(let s of [-1,1]){
  const eye=detalle(dome,ojos,3.53*s,28.7,26.12)
  eye.rotation.set(-.119,.421*s,.095*s,'YXZ')
  if(s===1)segmento(arcos,[V(0,25.68,28.63),V(0,25.1,28.53),V(0,24.61,28.38)],9)
  segmento(arcos,[V(0,24.61,28.38),V(.44*s,24.35,28.23),V(1.03*s,24.25,28.12),V(1.64*s,24.33,28.19)],12)
  for(let j=0;j<5;j++){
   const h=25.77-.26*j,x=s*(1.97+.18*j),z=28.495-.17*j
   segmento(bigotes,[V(x,h,z),V(x+s*2.2,h+.34-j*.13,z+.36),V(x+s*5.6,h+.86-j*.49,z-.56),V(x+s*(9.77-j*.62),h+1.25-j*.94,z-3.26-j*.22)],10)
  }
  segmento(bigotes,[V(3.73*s,31.1,25.51),V(4.92*s,32.89,26.12),V(7*s,34.08,25.81)],7)
 }
 function line(pts,color,opacity){
  let o=new T.LineSegments(new T.BufferGeometry().setFromPoints(pts),new T.LineBasicMaterial({color,transparent:true,opacity}));grupo.add(o);return o
 }
 line(arcos,negro,.71);const whisk=line(bigotes,blanco,.47)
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
  colores.push(...new T.Color(0x512e32).lerp(new T.Color(0xc47d72),T.MathUtils.smoothstep(y,-.53,.48)).toArray())
 }
 trufa.computeVertexNormals()
 trufa.setAttribute('color',new T.Float32BufferAttribute(colores,3))
 const nose=detalle(trufa,new T.MeshStandardMaterial({vertexColors:true,roughness:.56}),0,26.14,28.46)
 for(const s of [-1,1]){
  const ala=new T.Mesh(new T.SphereGeometry(1,16,10),new T.MeshBasicMaterial({color:0x341f25}))
  ala.position.set(s*.54,.027,.402);ala.scale.set(.235,.092,.049);ala.rotation.set(0,s*.17,s*.38,'YXZ')
  nose.add(ala)
 }
 // Hendidura de los labios. El borde superior se mantiene junto al filtro.
 const cavidad=new T.SphereGeometry(1,36,24),a=cavidad.attributes.position
 for(let i=0;i<a.count;i++){
  const x=a.getX(i),y=a.getY(i)
  a.setXYZ(i,x*(.93+.13*y),y+.33*x*x+.19*Math.exp(-17*x*x),a.getZ(i)-.44*x*x)
 }
 const mouth=detalle(cavidad,new T.MeshBasicMaterial({color:0x361923}),0,24.1,27.94)
 const tongue=detalle(lenguaFlexible(),new T.MeshStandardMaterial({color:0xe57984,roughness:.46,side:T.DoubleSide}),0,24.08,28)
 return {grupo,animar(ojosX,ojosY,cierre,pupila,mandibula,lengua,olfato,curvar=0,labio=0){
  iris.value.set(ojosX,ojosY,cierre,pupila)
  nose.scale.set(1+olfato*.094,1+olfato*.067,1);nose.position.y=26.14+olfato*.069
  whisk.position.y=olfato*.12
  mouth.visible=mandibula>.012;mouth.scale.set(1.16+.15*mandibula,.91*mandibula,.48);mouth.position.y=24.31-.87*mandibula
  tongue.visible=lengua>.014
  tongue.scale.set(.57+.49*lengua,.19+.81*lengua,.08+.92*lengua)
  tongue.position.set(0,24.05-.79*mandibula,28.11)
  tongue.morphTargetInfluences[0]=curvar
  tongue.morphTargetInfluences[1]=labio
 }}
}
export function modelo(){
 const gato=new T.Group(),m=piel(),cara3d=cara(),b=m.skeleton.bones
 gato.name='Amiga';gato.add(m,cara3d.grupo);gato.scale.setScalar(.01)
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
 return {gato,m,huesos:b,tramo,giro,rostro,cara:cara3d.grupo}
}
